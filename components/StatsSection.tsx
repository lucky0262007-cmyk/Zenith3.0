
import React, { useMemo } from 'react';
import { AppState } from '../types';
import { Target, Zap, Star, Flame, Trophy, Calendar, Moon, TrendingUp } from 'lucide-react';

interface StatsSectionProps {
  state: AppState;
}

const StatsSection: React.FC<StatsSectionProps> = ({ state }) => {
  const SLEEP_GOAL = state.sleepGoal || 7;
  
  const getTodayStr = () => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const todayStr = getTodayStr();

  const habitsDates = useMemo(() => {
    const startParts = state.habitsStartDate.split('-');
    if (startParts.length !== 3) return [];
    const startY = parseInt(startParts[0], 10);
    const startM = parseInt(startParts[1], 10) - 1;
    const startD = parseInt(startParts[2], 10);

    return Array.from({ length: 30 }, (_, i) => {
      const d = new Date(startY, startM, startD + i);
      const dy = d.getFullYear();
      const dm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const dayOfWeek = d.getDay();
      return { key: `${dy}-${dm}-${dd}`, dayOfWeek };
    });
  }, [state.habitsStartDate]);

  const habitMetrics = useMemo(() => {
    return state.habits.map(habit => {
      let currentStreak = 0;
      let maxStreak = 0;
      let tempStreak = 0;

      habitsDates.forEach(date => {
        const isActiveOnThisDay = habit.cadence.includes(date.dayOfWeek);
        if (!isActiveOnThisDay) return; // Skip non-active days for streaks

        const isDone = state.data[date.key]?.habitIds.includes(habit.id);
        if (isDone) {
          tempStreak++;
          if (tempStreak > maxStreak) maxStreak = tempStreak;
        } else {
          tempStreak = 0;
        }
      });

      habitsDates.forEach(date => {
        if (date.key > todayStr) return;
        const isActiveOnThisDay = habit.cadence.includes(date.dayOfWeek);
        if (!isActiveOnThisDay) return;

        const isDone = state.data[date.key]?.habitIds.includes(habit.id);
        
        if (isDone) {
          currentStreak++;
        } else {
          if (date.key < todayStr) {
            currentStreak = 0;
          }
        }
      });

      return {
        id: habit.id,
        name: habit.name,
        emoji: habit.emoji,
        currentStreak,
        maxStreak
      };
    });
  }, [state.habits, state.data, habitsDates, todayStr]);

  const globalStats = useMemo(() => {
    let totalPoints = 0;
    let streak = 0;
    let currentStreakCount = 0;
    let completedDays = 0;
    let totalSleep = 0;
    let sleepCount = 0;
    
    habitsDates.forEach(date => {
      const dayData = state.data[date.key];
      
      if (dayData) {
        // Point is awarded if habit is active today AND completed
        // Habit Grid already prevents checking habits on inactive days, so we just count completed.
        const habitPoints = dayData.habitIds.length;
        const sleepPoint = (dayData.sleepHours && dayData.sleepHours >= SLEEP_GOAL) ? 1 : 0;
        const dayPoints = habitPoints + sleepPoint;
        
        totalPoints += dayPoints;
        if (dayPoints > 0) completedDays++;
        
        if (dayData.sleepHours !== undefined && dayData.sleepHours > 0) {
          totalSleep += dayData.sleepHours;
          sleepCount++;
        }

        if (dayPoints > 0) {
          currentStreakCount++;
          if (currentStreakCount > streak) streak = currentStreakCount;
        } else {
          if (date.key < todayStr) {
            currentStreakCount = 0;
          }
        }
      } else if (date.key < todayStr) {
        currentStreakCount = 0;
      }
    });

    const avgSleep = sleepCount > 0 ? (totalSleep / sleepCount).toFixed(1) : 0;

    return { totalPoints, streak, completedDays, avgSleep };
  }, [state.data, state.habits.length, habitsDates, todayStr, SLEEP_GOAL]);

  // Sleep Graph Data Generation
  const sleepGraphData = useMemo(() => {
    const maxHours = 12;
    const points = habitsDates.map((date, index) => {
      const hours = state.data[date.key]?.sleepHours || 0;
      const x = (index / (habitsDates.length - 1)) * 100; // Percentage based
      const y = 100 - (Math.min(hours, maxHours) / maxHours) * 100;
      return { x, y, hours, dateKey: date.key };
    });

    const pathData = points
      .map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`))
      .join(' ');

    return { points, pathData };
  }, [habitsDates, state.data]);

  return (
    <div className="p-6 space-y-6 animate-in fade-in duration-500 pb-20">
      {/* High Level Metrics Grid */}
      <div className="grid grid-cols-2 gap-4">
        {[
          { label: 'Total Points', value: globalStats.totalPoints, icon: Star, suffix: '' },
          { label: 'Max Streak', value: globalStats.streak, icon: Zap, suffix: 'DAYS' },
          { label: 'Active Days', value: globalStats.completedDays, icon: Calendar, suffix: '/30' },
          { label: 'Avg Sleep', value: globalStats.avgSleep, icon: Moon, suffix: 'HRS' },
        ].map((stat, idx) => (
          <div key={idx} className="bg-white dark:bg-zinc-900 p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm transition-all hover:shadow-md">
            <div className="flex items-center gap-2 mb-3 text-zinc-400 dark:text-zinc-600">
              <stat.icon size={14} strokeWidth={3} />
              <span className="text-[9px] font-black uppercase tracking-widest">{stat.label}</span>
            </div>
            <div className="text-2xl font-black mono dark:text-white leading-none">
              {stat.value}
              {stat.suffix && <span className="ml-1.5 text-[10px] font-bold text-zinc-400 uppercase tracking-tighter">{stat.suffix}</span>}
            </div>
          </div>
        ))}
      </div>

      {/* Sleep Performance Chart */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-[10px] font-black text-zinc-400 dark:text-zinc-600 uppercase tracking-[0.3em] flex items-center gap-2">
            <TrendingUp size={14} /> Sleep Trends <span className="text-[8px] opacity-40 font-bold ml-1 tracking-widest">({SLEEP_GOAL}HR GOAL)</span>
          </h3>
          <div className="flex gap-4">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
              <span className="text-[8px] font-black text-zinc-400 uppercase">Goal Met</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-zinc-300 dark:bg-zinc-700"></div>
              <span className="text-[8px] font-black text-zinc-400 uppercase">Below Goal</span>
            </div>
          </div>
        </div>

        <div className="relative h-40 w-full mt-4">
          {/* Y-Axis Labels */}
          <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-[8px] font-black text-zinc-300 dark:text-zinc-700 pointer-events-none z-10">
            <span>12H</span>
            <span>8H</span>
            <span>4H</span>
            <span>0H</span>
          </div>

          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full pl-6 overflow-visible">
            {/* Horizontal Goal Line */}
            <line x1="0" y1={100 - (SLEEP_GOAL / 12) * 100} x2="100" y2={100 - (SLEEP_GOAL / 12) * 100} stroke="currentColor" className="text-zinc-200 dark:text-zinc-800" strokeWidth="0.5" strokeDasharray="2,2" />

            {/* Segmented Area Fill */}
            {sleepGraphData.points.map((p, i) => {
              if (i === sleepGraphData.points.length - 1) return null;
              const nextP = sleepGraphData.points[i + 1];
              // Color based on whether the current day met the goal
              const metGoal = p.hours >= SLEEP_GOAL;
              const color = metGoal ? 'rgb(16 185 129)' : 'rgb(113 113 122)'; // emerald-500 vs zinc-500
              
              const pointsStr = `${p.x},${p.y} ${nextP.x},${nextP.y} ${nextP.x},100 ${p.x},100`;
              
              return (
                <polygon 
                  key={`fill-${i}`}
                  points={pointsStr}
                  fill={color}
                  className="opacity-10 dark:opacity-20 transition-all duration-500"
                />
              );
            })}

            {/* The main trend line */}
            <path 
              d={sleepGraphData.pathData} 
              fill="none" 
              stroke="currentColor" 
              className="text-black dark:text-white" 
              strokeWidth="1.5" 
              strokeLinejoin="round" 
              strokeLinecap="round"
            />

            {/* Data Points */}
            {sleepGraphData.points.map((p, i) => (
              p.hours > 0 && (
                <circle 
                  key={`point-${i}`} 
                  cx={p.x} 
                  cy={p.y} 
                  r="1.2" 
                  fill="currentColor" 
                  className={p.hours >= SLEEP_GOAL ? 'text-emerald-500' : 'text-zinc-400 dark:text-zinc-600'} 
                />
              )
            ))}
          </svg>
        </div>
        
        {/* X-Axis labels (every 5 days) */}
        <div className="flex justify-between pl-10 pr-2 mt-4 text-[8px] font-black text-zinc-400 dark:text-zinc-600 uppercase tracking-widest">
          <span>Day 1</span>
          <span>Day 10</span>
          <span>Day 20</span>
          <span>Day 30</span>
        </div>
      </div>

      {/* Habits Breakdown */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm">
        <h3 className="text-[10px] font-black text-zinc-400 dark:text-zinc-600 uppercase tracking-[0.3em] mb-6 flex items-center gap-2">
          <Trophy size={14} /> Habits Breakdown
        </h3>
        <div className="space-y-3">
          {habitMetrics.map(habit => (
            <div key={habit.id} className="flex items-center justify-between p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl border border-zinc-100 dark:border-zinc-800 transition-all hover:border-zinc-200">
              <div className="flex items-center gap-3">
                <span className="text-lg shrink-0">{habit.emoji || '✨'}</span>
                <div className="flex flex-col">
                  <span className="text-xs font-black uppercase tracking-tight dark:text-zinc-200">{habit.name}</span>
                  <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Best Streak: {habit.maxStreak}</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 bg-black dark:bg-white px-3 py-1.5 rounded-lg shadow-sm">
                <Flame size={12} className="text-white dark:text-black fill-current" />
                <span className="text-xs font-black text-white dark:text-black mono">{habit.currentStreak}</span>
              </div>
            </div>
          ))}
          {habitMetrics.length === 0 && (
            <p className="text-[10px] font-bold text-zinc-400 uppercase text-center py-4 tracking-widest italic">No habits in stack.</p>
          )}
        </div>
      </div>

      {/* Philosophy Card */}
      <div className="bg-black dark:bg-white text-white dark:text-black p-8 rounded-3xl shadow-xl relative overflow-hidden group">
        <div className="absolute -bottom-4 -right-4 opacity-5 group-hover:scale-110 transition-transform duration-700 pointer-events-none">
          <Moon size={120} strokeWidth={1} />
        </div>
        <div className="relative z-10">
          <h3 className="text-[10px] font-black uppercase tracking-[0.4em] mb-4 opacity-50">Core Philosophy</h3>
          <p className="text-base font-medium leading-relaxed italic tracking-tight">
            "Sleep is the foundation. Discipline is the bridge. This grid does not lie. Your streaks are your integrity."
          </p>
        </div>
      </div>

      <div className="py-12 text-center opacity-30">
        <span className="text-[10px] font-bold uppercase tracking-[0.5em] text-zinc-400 dark:text-zinc-500">
          made by lucky
        </span>
      </div>
    </div>
  );
};

export default StatsSection;
