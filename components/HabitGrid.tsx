
import React, { useRef, useEffect } from 'react';
import { Check, Minus } from 'lucide-react';
import { Habit, AppState } from '../types';

interface HabitGridProps {
  habits: Habit[];
  data: AppState['data'];
  onToggleHabit: (dateKey: string, habitId: string) => void;
  onUpdateSleep: (dateKey: string, hours: number) => void;
  habitsDates: string[];
}

const HabitGrid: React.FC<HabitGridProps> = ({ 
  habits, 
  data, 
  onToggleHabit, 
  onUpdateSleep,
  habitsDates,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const SLEEP_OPTIONS = [9, 8, 7, 6, 5];
  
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

  useEffect(() => {
    if (scrollContainerRef.current) {
      const todayIndex = habitsDates.indexOf(todayStr);
      if (todayIndex !== -1) {
        const colWidth = 60; // Adjusted for the screenshot style
        const scrollPos = (todayIndex * colWidth) - (colWidth * 0.5);
        scrollContainerRef.current.scrollTo({
          left: Math.max(0, scrollPos),
          behavior: 'auto'
        });
      }
    }
  }, [habitsDates, todayStr]);

  const getDayLabel = (dateKey: string) => {
    const parts = dateKey.split('-');
    const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    return {
      name: new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(d).toUpperCase(),
      num: d.getDate(),
      dayOfWeek: d.getDay()
    };
  };

  const getDayTotal = (dateKey: string) => {
    const dayData = data[dateKey];
    if (!dayData) return 0;
    return dayData.habitIds.length;
  };

  return (
    <div className="relative flex bg-white dark:bg-zinc-950 select-none overflow-hidden border-b border-zinc-200 dark:border-zinc-800 rounded-2xl">
      {/* Sticky Labels Column */}
      <div className="sticky left-0 z-30 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md border-r border-zinc-200 dark:border-zinc-800 min-w-[140px] shadow-[4px_0_10px_-2px_rgba(0,0,0,0.05)]">
        <div className="h-20 border-b border-zinc-100 dark:border-zinc-900" /> {/* Header spacer */}
        
        <div className="h-10 bg-zinc-50 dark:bg-zinc-900/50 flex items-center px-4 border-b border-zinc-100 dark:border-zinc-900">
          <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Habits</span>
        </div>
        
        {habits.map((habit) => (
          <div key={habit.id} className="h-12 flex items-center px-4 border-b border-zinc-100 dark:border-zinc-900 gap-3">
            <span className="text-base shrink-0">{habit.emoji}</span>
            <span className="text-[11px] font-black uppercase truncate dark:text-zinc-300 tracking-tight">
              {habit.name}
            </span>
          </div>
        ))}

        <div className="h-14 bg-zinc-50/30 dark:bg-zinc-900/20 flex items-center px-4 border-b border-zinc-200 dark:border-zinc-800">
          <span className="text-[11px] font-black uppercase tracking-widest text-zinc-400">Total</span>
        </div>

        <div className="h-10 bg-zinc-50 dark:bg-zinc-900/50 flex items-center px-4 border-b border-zinc-100 dark:border-zinc-900">
          <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Sleep</span>
        </div>

        {SLEEP_OPTIONS.map((hrs) => (
          <div key={hrs} className="h-12 flex items-center px-4 border-b border-zinc-100 dark:border-zinc-900">
            <span className="text-[11px] font-black uppercase dark:text-zinc-300 tracking-tight">{hrs} Hrs</span>
          </div>
        ))}
      </div>

      {/* Main Grid Body */}
      <div 
        ref={scrollContainerRef}
        className="flex-1 overflow-x-auto hide-scrollbar touch-pan-x snap-x snap-mandatory overscroll-x-contain"
      >
        <div className="flex">
          {habitsDates.map((dateKey) => {
            const label = getDayLabel(dateKey);
            const isToday = todayStr === dateKey;
            const isYesterday = yesterdayStr === dateKey;
            const isGracePeriod = isToday || isYesterday;
            const dayData = data[dateKey];
            const currentSleep = dayData?.sleepHours;

            return (
              <div 
                key={dateKey} 
                className={`w-[60px] flex-shrink-0 border-r border-zinc-100 dark:border-zinc-900 snap-start 
                  ${isToday ? 'bg-zinc-50/30 dark:bg-white/5' : ''} 
                  ${isYesterday ? 'bg-zinc-50/10 dark:bg-white/2' : ''}`}
              >
                {/* Day Header */}
                <div className={`h-20 border-b border-zinc-100 dark:border-zinc-900 flex flex-col items-center justify-center relative 
                  ${isToday ? 'text-black dark:text-white' : isYesterday ? 'text-zinc-700 dark:text-zinc-300' : 'text-zinc-400 dark:text-zinc-600'}`}>
                  {isToday && <div className="absolute top-2 w-1 h-1 bg-black dark:bg-white rounded-full" />}
                  {isYesterday && <div className="absolute top-2 w-1 h-1 bg-zinc-300 dark:bg-zinc-700 rounded-full" />}
                  <span className="text-[9px] font-bold uppercase mb-1">{label.name}</span>
                  <span className={`text-lg font-black mono leading-none ${isToday ? 'border-b-2 border-black dark:border-white pb-0.5' : ''}`}>{label.num}</span>
                </div>

                {/* Habits Section Space */}
                <div className="h-10 border-b border-zinc-100 dark:border-zinc-900 bg-zinc-50/10 dark:bg-white/5" />

                {/* Habit Cells */}
                {habits.map((habit) => {
                  const isChecked = dayData?.habitIds.includes(habit.id);
                  const isActiveOnThisDay = habit.cadence.includes(label.dayOfWeek);
                  
                  return (
                    <button
                      key={habit.id}
                      disabled={!isGracePeriod || !isActiveOnThisDay}
                      onClick={() => onToggleHabit(dateKey, habit.id)}
                      className={`h-12 w-full border-b border-zinc-100 dark:border-zinc-900 flex items-center justify-center transition-colors 
                        ${isGracePeriod && isActiveOnThisDay ? 'active:bg-zinc-100 dark:active:bg-zinc-800' : 'cursor-not-allowed'}
                        ${isYesterday ? 'bg-zinc-50/5 dark:bg-white/[0.01]' : ''} group`}
                    >
                      {!isActiveOnThisDay ? (
                        <span className="text-zinc-200 dark:text-zinc-800">-</span>
                      ) : isChecked ? (
                        <Check 
                          size={18} 
                          strokeWidth={3} 
                          className={`animate-check-bounce 
                            ${isToday ? 'text-zinc-900 dark:text-zinc-100' : 'text-zinc-500 dark:text-zinc-400 opacity-80'}`} 
                        />
                      ) : (dateKey < todayStr) ? (
                        <span className="text-zinc-300 dark:text-zinc-700 font-black text-xs mono">O</span>
                      ) : null}
                    </button>
                  );
                })}

                {/* Total Row */}
                <div className="h-14 flex items-center justify-center font-black mono text-base text-zinc-400 dark:text-zinc-500 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/10 dark:bg-white/5">
                  {getDayTotal(dateKey)}
                </div>

                {/* Sleep Section Space */}
                <div className="h-10 border-b border-zinc-100 dark:border-zinc-900 bg-zinc-50/10 dark:bg-white/5" />

                {/* Sleep Duration Cells */}
                {SLEEP_OPTIONS.map((hrs) => {
                  const isActive = currentSleep === hrs;
                  return (
                    <button
                      key={hrs}
                      disabled={!isGracePeriod}
                      onClick={() => onUpdateSleep(dateKey, isActive ? 0 : hrs)}
                      className={`h-12 w-full border-b border-zinc-100 dark:border-zinc-900 flex items-center justify-center transition-colors 
                        ${isGracePeriod ? 'active:bg-zinc-100 dark:active:bg-zinc-800' : 'cursor-not-allowed'}
                        ${isYesterday ? 'bg-zinc-50/5 dark:bg-white/[0.01]' : ''}`}
                    >
                      {isActive && (
                        <Check 
                          size={18} 
                          strokeWidth={3} 
                          className={`animate-check-bounce 
                            ${isToday ? 'text-zinc-900 dark:text-zinc-100' : 'text-zinc-500 dark:text-zinc-400 opacity-80'}`} 
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default HabitGrid;
