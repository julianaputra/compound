import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useOfflineSync } from './useOfflineSync';
import { XP_PER_COMPLETION, XP_PER_EASY_MODE } from '@/lib/utils';
import {
  saveLocalHabits,
  saveLocalLogs,
  saveLocalHabit,
  saveLocalLog,
  isTempId
} from '@/lib/offlineDb';

export function useHabits() {
  const { user, updateProfile, profile } = useAuth();
  const [habits, setHabits] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const {
    isOnline,
    isInitialized,
    syncStatus,
    hasPending,
    getCachedHabits,
    getCachedLogs,
    queueCreateHabit,
    queueDeleteHabit,
    queueLogHabit,
    refreshFromServer,
    triggerSync
  } = useOfflineSync();

  // Fetch habits from server or cache
  const fetchHabits = useCallback(async () => {
    if (!user) return;

    try {
      if (isOnline) {
        // Online: fetch from server
        const { data, error } = await supabase
          .from('habits')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: true });

        if (error) throw error;
        
        const habitsData = data || [];
        setHabits(habitsData);
        
        // Cache in IndexedDB
        if (isInitialized) {
          await saveLocalHabits(habitsData, user.id);
        }
      } else if (isInitialized) {
        // Offline: use cached data
        const cachedHabits = await getCachedHabits();
        setHabits(cachedHabits);
      }
    } catch (err) {
      console.error('Error fetching habits:', err);
      setError(err.message);
      
      // Fallback to cache on error
      if (isInitialized) {
        const cachedHabits = await getCachedHabits();
        setHabits(cachedHabits);
      }
    }
  }, [user, isOnline, isInitialized, getCachedHabits]);

  // Fetch logs from server or cache
  const fetchLogs = useCallback(async () => {
    if (!user) return;

    try {
      if (isOnline) {
        // Online: fetch from server
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const { data, error } = await supabase
          .from('habit_logs')
          .select('*')
          .eq('user_id', user.id)
          .gte('logged_date', thirtyDaysAgo.toISOString().split('T')[0])
          .order('logged_date', { ascending: false });

        if (error) throw error;
        
        const logsData = data || [];
        setLogs(logsData);
        
        // Cache in IndexedDB
        if (isInitialized) {
          await saveLocalLogs(logsData, user.id);
        }
      } else if (isInitialized) {
        // Offline: use cached data
        const cachedLogs = await getCachedLogs();
        setLogs(cachedLogs);
      }
    } catch (err) {
      console.error('Error fetching logs:', err);
      setError(err.message);
      
      // Fallback to cache on error
      if (isInitialized) {
        const cachedLogs = await getCachedLogs();
        setLogs(cachedLogs);
      }
    }
  }, [user, isOnline, isInitialized, getCachedLogs]);

  // Initial data load
  useEffect(() => {
    if (user && isInitialized) {
      setLoading(true);
      Promise.all([fetchHabits(), fetchLogs()]).finally(() => {
        setLoading(false);
      });
    }
  }, [user, isInitialized, fetchHabits, fetchLogs]);

  // Refetch when coming back online
  useEffect(() => {
    if (isOnline && user && isInitialized && !loading) {
      // Sync pending operations first, then refresh
      triggerSync().then(() => {
        fetchHabits();
        fetchLogs();
      });
    }
  }, [isOnline]);

  // Create habit with offline support
  const createHabit = async (habitData) => {
    if (!user) return { error: 'No user logged in' };

    try {
      if (isOnline) {
        // Online: create directly on server
        const { data, error } = await supabase
          .from('habits')
          .insert({
            ...habitData,
            user_id: user.id,
          })
          .select()
          .single();

        if (error) throw error;
        
        setHabits(prev => [...prev, data]);
        
        // Cache in IndexedDB
        if (isInitialized) {
          await saveLocalHabit(data);
        }
        
        return { data };
      } else {
        // Offline: queue for later sync
        const result = await queueCreateHabit(habitData);
        if (result.data) {
          setHabits(prev => [...prev, result.data]);
        }
        return result;
      }
    } catch (err) {
      console.error('Error creating habit:', err);
      
      // Fallback to offline queue on network error
      if (!isOnline || err.message?.includes('network')) {
        const result = await queueCreateHabit(habitData);
        if (result.data) {
          setHabits(prev => [...prev, result.data]);
        }
        return result;
      }
      
      return { error: err.message };
    }
  };

  // Update habit
  const updateHabit = async (id, updates) => {
    try {
      // Skip updates on temp IDs when offline
      if (isTempId(id) && !isOnline) {
        // Update local state only
        setHabits(prev => prev.map(h => h.id === id ? { ...h, ...updates } : h));
        return { data: { id, ...updates } };
      }

      const { data, error } = await supabase
        .from('habits')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      
      setHabits(prev => prev.map(h => h.id === id ? data : h));
      
      if (isInitialized) {
        await saveLocalHabit(data);
      }
      
      return { data };
    } catch (err) {
      console.error('Error updating habit:', err);
      return { error: err.message };
    }
  };

  // Delete habit with offline support
  const deleteHabit = async (id) => {
    try {
      // Optimistic update
      setHabits(prev => prev.filter(h => h.id !== id));

      if (isOnline && !isTempId(id)) {
        const { error } = await supabase
          .from('habits')
          .delete()
          .eq('id', id);

        if (error) throw error;
      }
      
      // Queue for sync (handles both online and offline)
      await queueDeleteHabit(id);
      
      return { success: true };
    } catch (err) {
      console.error('Error deleting habit:', err);
      // Revert optimistic update on error
      await fetchHabits();
      return { error: err.message };
    }
  };

  // Log habit with offline support
  const logHabit = async (habitId, status) => {
    if (!user) return { error: 'No user logged in' };

    const today = new Date().toISOString().split('T')[0];

    try {
      // Check if there's already a log for today
      const existingLog = logs.find(log =>
        log.habit_id === habitId && log.logged_date === today
      );

      let result;
      
      if (existingLog) {
        // Update existing log
        if (isOnline && !isTempId(existingLog.id)) {
          const { data, error } = await supabase
            .from('habit_logs')
            .update({ status })
            .eq('id', existingLog.id)
            .select()
            .single();

          if (error) throw error;
          result = data;
          setLogs(prev => prev.map(l => l.id === existingLog.id ? data : l));
          
          if (isInitialized) {
            await saveLocalLog(data);
          }
        } else {
          // Offline update
          const updatedLog = { ...existingLog, status };
          setLogs(prev => prev.map(l => l.id === existingLog.id ? updatedLog : l));
          await queueLogHabit(habitId, status, existingLog.id);
          result = updatedLog;
        }
      } else {
        // Create new log
        if (isOnline) {
          const { data, error } = await supabase
            .from('habit_logs')
            .insert({
              habit_id: habitId,
              user_id: user.id,
              status,
              logged_date: today,
            })
            .select()
            .single();

          if (error) throw error;
          result = data;
          setLogs(prev => [data, ...prev]);
          
          if (isInitialized) {
            await saveLocalLog(data);
          }

          // Award XP for new completion
          if (status === 'completed' || status === 'easy_mode') {
            const xpGain = status === 'completed' ? XP_PER_COMPLETION : XP_PER_EASY_MODE;
            await updateProfile({ xp: (profile?.xp || 0) + xpGain });
          }
        } else {
          // Offline: create with temp ID
          const tempLog = {
            id: `temp_${Date.now()}`,
            habit_id: habitId,
            user_id: user.id,
            status,
            logged_date: today,
            created_at: new Date().toISOString()
          };
          
          setLogs(prev => [tempLog, ...prev]);
          await queueLogHabit(habitId, status, null);
          result = tempLog;
        }
      }

      return { data: result };
    } catch (err) {
      console.error('Error logging habit:', err);
      
      // Fallback to offline queue on network error
      if (!isOnline || err.message?.includes('network')) {
        await queueLogHabit(habitId, status, null);
        return { data: { status, habit_id: habitId, logged_date: today } };
      }
      
      return { error: err.message };
    }
  };

  return {
    habits,
    logs,
    loading,
    error,
    isOnline,
    syncStatus,
    hasPending,
    createHabit,
    updateHabit,
    deleteHabit,
    logHabit,
    refreshHabits: fetchHabits,
    refreshLogs: fetchLogs,
    triggerSync
  };
}
