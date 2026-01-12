
import { Habit } from './types';

const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

export const INITIAL_HABITS: Habit[] = [
  { id: 'gym', name: 'Gym', emoji: '💪', cadence: ALL_DAYS },
  { id: 'study', name: 'Study', emoji: '📚', cadence: ALL_DAYS },
  { id: 'dsa', name: 'DSA', emoji: '💻', cadence: ALL_DAYS },
  { id: 'newskill', name: 'New Skill', emoji: '✨', cadence: ALL_DAYS }
];

export const MAX_HABITS = 15;

export const DAYS_IN_TRACKER = 31;
