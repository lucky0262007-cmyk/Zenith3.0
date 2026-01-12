
import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Trash2, BarChart2, Calendar, Settings, Check, Sun, Moon, Lock, X, ChevronRight, Smile, RotateCcw, Quote, AlertCircle, RefreshCw, CalendarDays, ShieldCheck, ArrowRight, Info, Coffee, Bed, GripVertical, Clock, LogOut } from 'lucide-react';
import { AppState, Habit, DayData } from './types';
import { INITIAL_HABITS, MAX_HABITS } from './constants';
import HabitGrid from './components/HabitGrid';
import StatsSection from './components/StatsSection';
import Login from './components/Login';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { collection, doc, setDoc, getDocs, query, limit } from 'firebase/firestore';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const getTodayStr = () => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const getYesterdayStr = () => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${dd}`;
  };

  const todayStr = getTodayStr();
  const yesterdayStr = getYesterdayStr();

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return localStorage.getItem('zenith_theme') === 'dark' ? 'dark' : 'light';
  });

  const [state, setState] = useState<AppState>({
    habitsStartDate: todayStr,
    habits: INITIAL_HABITS,
    data: {},
    isLocked: false,
    sleepGoal: 7
  });

  // Fetch Firestore data on login
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        // Load user data from Firestore
        const habitDataRef = collection(db, 'users', currentUser.uid, 'habitdata');
        const q = query(habitDataRef);
        const querySnapshot = await getDocs(q);
        
        const fetchedData: AppState['data'] = {};
        querySnapshot.forEach((doc) => {
          const d = doc.data();
          const habitIds: string[] = [];
          if (d.gym_status) habitIds.push('gym');
          if (d.study_status) habitIds.push('study');
          if (d.dsa_status) habitIds.push('dsa');
          if (d.newskill_status) habitIds.push('newskill');
          
          fetchedData[doc.id] = {
            habitIds,
            sleepHours: d.sleep_hours || 0
          };
        });

        setState(prev => ({
          ...prev,
          data: fetchedData,
          habitsStartDate: prev.habitsStartDate // Could also fetch cycle start date from a user doc if needed
        }));
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const syncToFirestore = async (dateKey: string, dayData: DayData) => {
    if (!user) return;
    try {
      const docRef = doc(db, 'users', user.uid, 'habitdata', dateKey);
      await setDoc(docRef, {
        date: dateKey,
        gym_status: dayData.habitIds.includes('gym'),
        study_status: dayData.habitIds.includes('study'),
        dsa_status: dayData.habitIds.includes('dsa'),
        newskill_status: dayData.habitIds.includes('newskill'),
        sleep_hours: dayData.sleepHours || 0
      }, { merge: true });
    } catch (error) {
      console.error("Error syncing to Firestore:", error);
    }
  };

  const toggleHabit = (dateKey: string, habitId: string) => {
    if (dateKey !== todayStr && dateKey !== yesterdayStr) return;

    const habit = state.habits.find(h => h.id === habitId);
    if (!habit) return;

    setState(prev => {
      const data = { ...prev.data };
      const dayData = { ...(data[dateKey] || { habitIds: [] }) };
      
      if (dayData.habitIds.includes(habitId)) {
        dayData.habitIds = dayData.habitIds.filter(id => id !== habitId);
      } else {
        dayData.habitIds = [...dayData.habitIds, habitId];
      }
      
      data[dateKey] = dayData;
      syncToFirestore(dateKey, dayData);
      return { ...prev, data };
    });
  };

  const updateSleep = (dateKey: string, hours: number) => {
    if (dateKey !== todayStr && dateKey !== yesterdayStr) return;
    
    setState(prev => {
      const data = { ...prev.data };
      const dayData = { ...(data[dateKey] || { habitIds: [] }) };
      dayData.sleepHours = hours;
      data[dateKey] = dayData;
      syncToFirestore(dateKey, dayData);
      return { ...prev, data };
    });
  };

  // Rest of the App logic (Themes, UI, etc.)
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('zenith_theme', theme);
  }, [theme]);

  const [activeTab, setActiveTab] = useState<'tracker' | 'stats'>('tracker');
  const [isEditMode, setIsEditMode] = useState(false);

  const habitsDates = useMemo(() => {
    const parts = state.habitsStartDate.split('-');
    if (parts.length !== 3) return [];
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);

    return Array.from({ length: 30 }, (_, i) => {
      const d = new Date(year, month, day + i);
      const dy = d.getFullYear();
      const dm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      return `${dy}-${dm}-${dd}`;
    });
  }, [state.habitsStartDate]);

  const handleLogout = async () => {
    if (window.confirm('Terminate session?')) {
      await signOut(auth);
      setState(prev => ({ ...prev, data: {} })); // Clear data from memory on logout
      setIsEditMode(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-zinc-950">
        <div className="w-8 h-8 border-4 border-zinc-200 dark:border-zinc-800 border-t-black dark:border-t-white rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className="flex flex-col min-h-screen transition-colors duration-300 pb-24">
      <header className="sticky top-0 z-40 bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 px-4 py-4 flex items-center justify-between">
        <div className="flex flex-col">
          <h1 className="text-xl font-bold tracking-tighter uppercase dark:text-white">Zenith</h1>
          <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-[0.3em]">Protocol Active: {user.email?.split('@')[0]}</p>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} className="text-white" />}
          </button>
          <button 
            onClick={() => setIsEditMode(true)}
            className="p-2 rounded-xl transition-all hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-600 dark:text-zinc-400"
          >
            <Settings size={20} />
          </button>
        </div>
      </header>

      <main className="flex-1">
        {activeTab === 'tracker' ? (
          <div className="p-4 space-y-8 animate-in fade-in duration-500">
            <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl rounded-2xl overflow-hidden">
              <HabitGrid 
                habits={state.habits}
                data={state.data}
                onToggleHabit={toggleHabit}
                onUpdateSleep={updateSleep}
                habitsDates={habitsDates}
              />
            </div>
            
            <div className="bg-zinc-100 dark:bg-zinc-900/50 p-6 rounded-3xl border border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-3 mb-2">
                <ShieldCheck size={16} className="text-zinc-500" />
                <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Database Synchronized</span>
              </div>
              <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-tight">Records stored at: /users/{user.uid.slice(0,6)}.../habitdata</p>
            </div>
          </div>
        ) : (
          <StatsSection state={state} />
        )}

        {isEditMode && (
          <div className="fixed inset-0 z-[60] bg-white dark:bg-zinc-950 flex flex-col animate-in fade-in slide-in-from-bottom-8 duration-300">
            <div className="flex items-center justify-between px-6 py-6 border-b border-zinc-100 dark:border-zinc-800">
              <h2 className="text-lg font-black uppercase tracking-[0.2em] dark:text-white">Settings</h2>
              <button onClick={() => setIsEditMode(false)} className="p-3 bg-zinc-100 dark:bg-zinc-900 rounded-2xl">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-8">
               <button 
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-red-500 bg-red-50 dark:bg-red-500/5 rounded-2xl border border-red-100 dark:border-red-500/10 transition-all"
                >
                  <LogOut size={14} /> Terminate Protocol Session
                </button>
            </div>
          </div>
        )}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl border-t border-zinc-200 dark:border-zinc-800 h-24 flex px-8 pb-4">
        <button 
          onClick={() => setActiveTab('tracker')}
          className={`flex-1 flex flex-col items-center justify-center gap-2 transition-all ${activeTab === 'tracker' ? 'text-black dark:text-white' : 'text-zinc-400 dark:text-zinc-600'}`}
        >
          <Calendar size={20} strokeWidth={activeTab === 'tracker' ? 2.5 : 2} />
          <span className="text-[9px] font-black uppercase tracking-[0.2em]">Tracker</span>
        </button>
        <button 
          onClick={() => setActiveTab('stats')}
          className={`flex-1 flex flex-col items-center justify-center gap-2 transition-all ${activeTab === 'stats' ? 'text-black dark:text-white' : 'text-zinc-400 dark:text-zinc-600'}`}
        >
          <BarChart2 size={20} strokeWidth={activeTab === 'stats' ? 2.5 : 2} />
          <span className="text-[9px] font-black uppercase tracking-[0.2em]">Insights</span>
        </button>
      </nav>
    </div>
  );
};

export default App;
