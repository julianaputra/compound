import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { XP_PER_COMPLETION, XP_PER_EASY_MODE } from '@/lib/utils';

export function useHabits() {
  const { user, updateProfile, profile } = useAuth();
  const [habits, setHabits] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchHabits = useCallback(async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('habits')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true });

      if (error) throw error;
      setHabits(data || []);
    } catch (err) {
      console.error('Error fetching habits:', err);
      setError(err.message);
    }
  }, [user]);

  const fetchLogs = useCallback(async () => {
    if (!user) return;

    try {
      // Fetch logs for the last 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const { data, error } = await supabase
        .from('habit_logs')
        .select('*')
        .eq('user_id', user.id)
        .gte('logged_date', thirtyDaysAgo.toISOString().split('T')[0])
        .order('logged_date', { ascending: false });

      if (error) throw error;
      setLogs(data || []);
    } catch (err) {
      console.error('Error fetching logs:', err);
      setError(err.message);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      setLoading(true);
      Promise.all([fetchHabits(), fetchLogs()]).finally(() => {
        setLoading(false);
      });
    }
  }, [user, fetchHabits, fetchLogs]);

  const createHabit = async (habitData) => {
    if (!user) return { error: 'No user logged in' };

    try {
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
      return { data };
    } catch (err) {
      console.error('Error creating habit:', err);
      return { error: err.message };
    }
  };

  const updateHabit = async (id, updates) => {
    try {
      const { data, error } = await supabase
        .from('habits')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      setHabits(prev => prev.map(h => h.id === id ? data : h));
      return { data };
    } catch (err) {
      console.error('Error updating habit:', err);
      return { error: err.message };
    }
  };

  const deleteHabit = async (id) => {
    try {
      const { error } = await supabase
        .from('habits')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setHabits(prev => prev.filter(h => h.id !== id));
      return { success: true };
    } catch (err) {
      console.error('Error deleting habit:', err);
      return { error: err.message };
    }
  };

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
        const { data, error } = await supabase
          .from('habit_logs')
          .update({ status })
          .eq('id', existingLog.id)
          .select()
          .single();

        if (error) throw error;
        result = data;
        setLogs(prev => prev.map(l => l.id === existingLog.id ? data : l));
      } else {
        // Create new log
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

        // Award XP for new completion (not updates)
        if (status === 'completed' || status === 'easy_mode') {
          const xpGain = status === 'completed' ? XP_PER_COMPLETION : XP_PER_EASY_MODE;
          await updateProfile({ xp: (profile?.xp || 0) + xpGain });
        }
      }

      return { data: result };
    } catch (err) {
      console.error('Error logging habit:', err);
      return { error: err.message };
    }
  };

  return {
    habits,
    logs,
    loading,
    error,
    createHabit,
    updateHabit,
    deleteHabit,
    logHabit,
    refreshHabits: fetchHabits,
    refreshLogs: fetchLogs,
  };
}
