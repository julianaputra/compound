import { useState, useEffect, useCallback, useRef } from 'react';
import { useNetworkStatus } from './useNetworkStatus';
import { useAuth } from '@/context/AuthContext';
import {
  initDB,
  getLocalHabits,
  getLocalLogs,
  saveLocalHabit,
  saveLocalLog,
  deleteLocalHabit,
  addToSyncQueue,
  hasPendingSyncs,
  generateTempId,
  SYNC_OPERATIONS
} from '@/lib/offlineDb';
import { syncPendingOperations, fullSync, onSyncStatusChange } from '@/lib/syncService';

/**
 * Hook for offline-capable sync functionality
 * Wraps data operations with offline support and automatic sync
 */
export function useOfflineSync() {
  const { user } = useAuth();
  const { isOnline, wasOffline } = useNetworkStatus();
  const [syncStatus, setSyncStatus] = useState({ syncing: false });
  const [hasPending, setHasPending] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const syncTimeoutRef = useRef(null);

  // Initialize IndexedDB
  useEffect(() => {
    initDB()
      .then(() => {
        setIsInitialized(true);
        console.log('[OfflineSync] IndexedDB initialized');
      })
      .catch(err => {
        console.error('[OfflineSync] Failed to initialize IndexedDB:', err);
      });
  }, []);

  // Subscribe to sync status changes
  useEffect(() => {
    const unsubscribe = onSyncStatusChange(setSyncStatus);
    return unsubscribe;
  }, []);

  // Check for pending syncs
  const checkPendingSyncs = useCallback(async () => {
    const pending = await hasPendingSyncs();
    setHasPending(pending);
    return pending;
  }, []);

  // Trigger sync when coming online
  useEffect(() => {
    if (isOnline && wasOffline && user && isInitialized) {
      console.log('[OfflineSync] Back online, triggering sync...');
      
      // Debounce sync trigger
      if (syncTimeoutRef.current) {
        clearTimeout(syncTimeoutRef.current);
      }
      
      syncTimeoutRef.current = setTimeout(async () => {
        await syncPendingOperations(user.id);
        await checkPendingSyncs();
      }, 1000);
    }

    return () => {
      if (syncTimeoutRef.current) {
        clearTimeout(syncTimeoutRef.current);
      }
    };
  }, [isOnline, wasOffline, user, isInitialized, checkPendingSyncs]);

  // Manual sync trigger
  const triggerSync = useCallback(async () => {
    if (!user || !isOnline) return { success: false };
    
    const result = await syncPendingOperations(user.id);
    await checkPendingSyncs();
    return result;
  }, [user, isOnline, checkPendingSyncs]);

  // Full refresh from server
  const refreshFromServer = useCallback(async () => {
    if (!user || !isOnline) return { success: false };
    
    return await fullSync(user.id);
  }, [user, isOnline]);

  // Get cached habits (for offline use)
  const getCachedHabits = useCallback(async () => {
    if (!user) return [];
    return await getLocalHabits(user.id);
  }, [user]);

  // Get cached logs (for offline use)
  const getCachedLogs = useCallback(async () => {
    if (!user) return [];
    return await getLocalLogs(user.id);
  }, [user]);

  // Queue a create habit operation
  const queueCreateHabit = useCallback(async (habitData) => {
    if (!user) return { error: 'No user' };

    const tempId = generateTempId();
    const habit = {
      ...habitData,
      id: tempId,
      user_id: user.id,
      created_at: new Date().toISOString()
    };

    // Save locally first (optimistic update)
    await saveLocalHabit(habit);

    // Add to sync queue
    await addToSyncQueue(SYNC_OPERATIONS.CREATE_HABIT, habit, tempId);
    await checkPendingSyncs();

    // If online, trigger immediate sync
    if (isOnline) {
      syncPendingOperations(user.id);
    }

    return { data: habit, tempId };
  }, [user, isOnline, checkPendingSyncs]);

  // Queue a delete habit operation
  const queueDeleteHabit = useCallback(async (habitId) => {
    // Delete locally first
    await deleteLocalHabit(habitId);

    // Add to sync queue
    await addToSyncQueue(SYNC_OPERATIONS.DELETE_HABIT, { id: habitId });
    await checkPendingSyncs();

    // If online, trigger immediate sync
    if (isOnline && user) {
      syncPendingOperations(user.id);
    }

    return { success: true };
  }, [user, isOnline, checkPendingSyncs]);

  // Queue a log habit operation
  const queueLogHabit = useCallback(async (habitId, status, existingLogId = null) => {
    if (!user) return { error: 'No user' };

    const today = new Date().toISOString().split('T')[0];

    if (existingLogId) {
      // Update existing log
      const logUpdate = { id: existingLogId, status };
      await saveLocalLog({ ...logUpdate, habit_id: habitId, logged_date: today, user_id: user.id });
      await addToSyncQueue(SYNC_OPERATIONS.UPDATE_LOG, logUpdate);
    } else {
      // Create new log
      const tempId = generateTempId();
      const log = {
        id: tempId,
        habit_id: habitId,
        user_id: user.id,
        status,
        logged_date: today,
        created_at: new Date().toISOString()
      };

      await saveLocalLog(log);
      await addToSyncQueue(SYNC_OPERATIONS.LOG_HABIT, log, tempId);
    }

    await checkPendingSyncs();

    // If online, trigger immediate sync
    if (isOnline) {
      syncPendingOperations(user.id);
    }

    return { success: true };
  }, [user, isOnline, checkPendingSyncs]);

  return {
    isOnline,
    isInitialized,
    syncStatus,
    hasPending,
    triggerSync,
    refreshFromServer,
    getCachedHabits,
    getCachedLogs,
    queueCreateHabit,
    queueDeleteHabit,
    queueLogHabit,
    checkPendingSyncs
  };
}
