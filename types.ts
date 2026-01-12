
export interface Habit {
  id: string;
  name: string;
  emoji?: string;
  cadence: number[]; // Array of days of week (0=Sunday, 1=Monday, etc.)
}

export interface DayData {
  habitIds: string[];
  sleepHours?: number;
}

export interface AppState {
  habitsStartDate: string; // ISO date string YYYY-MM-DD
  habits: Habit[];
  data: {
    [dateKey: string]: DayData; // dateKey: "YYYY-MM-DD"
  };
  isLocked: boolean; // Whether the 30-day cycle has been committed to
  sleepGoal: number; // Daily target sleep hours
}
