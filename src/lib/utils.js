import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Calculate streak count from habit logs
 * Streak counts consecutive days with 'completed' or 'easy_mode' status
 */
export function calculateStreak(logs) {
  if (!logs || logs.length === 0) return 0;

  // Sort logs by date descending (most recent first)
  const sortedLogs = [...logs].sort((a, b) => 
    new Date(b.logged_date) - new Date(a.logged_date)
  );

  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let checkDate = new Date(today);

  for (const log of sortedLogs) {
    const logDate = new Date(log.logged_date);
    logDate.setHours(0, 0, 0, 0);

    // Check if this log is for the expected date
    const expectedDate = new Date(checkDate);
    
    // If we're checking today and there's no log yet, check yesterday
    if (streak === 0 && logDate < today) {
      checkDate.setDate(checkDate.getDate() - 1);
    }

    const diffDays = Math.floor((checkDate - logDate) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      // This log is for the expected date
      if (log.status === 'completed' || log.status === 'easy_mode') {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        // Missed - streak breaks
        break;
      }
    } else if (diffDays > 0) {
      // Gap in dates - streak breaks
      break;
    }
  }

  return streak;
}

/**
 * Check if "Never Miss Twice" warning should be shown
 * Returns true if yesterday's log was 'missed'
 */
export function shouldShowNeverMissTwice(logs, habitId) {
  if (!logs || logs.length === 0) return false;

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  yesterday.setHours(0, 0, 0, 0);

  const yesterdayLog = logs.find(log => {
    if (log.habit_id !== habitId) return false;
    const logDate = new Date(log.logged_date);
    logDate.setHours(0, 0, 0, 0);
    return logDate.getTime() === yesterday.getTime();
  });

  return yesterdayLog?.status === 'missed';
}

/**
 * Check if a habit has been logged today
 */
export function hasLoggedToday(logs, habitId) {
  if (!logs || logs.length === 0) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return logs.some(log => {
    if (log.habit_id !== habitId) return false;
    const logDate = new Date(log.logged_date);
    logDate.setHours(0, 0, 0, 0);
    return logDate.getTime() === today.getTime();
  });
}

/**
 * Get today's log status for a habit
 */
export function getTodayStatus(logs, habitId) {
  if (!logs || logs.length === 0) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todayLog = logs.find(log => {
    if (log.habit_id !== habitId) return false;
    const logDate = new Date(log.logged_date);
    logDate.setHours(0, 0, 0, 0);
    return logDate.getTime() === today.getTime();
  });

  return todayLog?.status || null;
}

/**
 * XP and Level calculation
 */
export const XP_PER_COMPLETION = 10;
export const XP_PER_EASY_MODE = 5;
export const XP_PER_LEVEL = 100;

export function calculateLevel(xp) {
  return Math.floor(xp / XP_PER_LEVEL) + 1;
}

export function calculateXpProgress(xp) {
  return xp % XP_PER_LEVEL;
}

/**
 * Format time for display
 */
export function formatTime(timeString) {
  if (!timeString) return null;
  const [hours, minutes] = timeString.split(':');
  const hour = parseInt(hours, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 || 12;
  return `${hour12}:${minutes} ${ampm}`;
}
