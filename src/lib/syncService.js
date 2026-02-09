/**
 * Sync Service
 * Handles background synchronization of offline data with Supabase
 */

import { supabase } from '@/lib/supabase';
import {
  getSyncQueue,
  removeFromSyncQueue,
  updateSyncQueueRetry,
  setLastSyncTime,
  saveLocalHabit,
  saveLocalLog,
  deleteLocalHabit,
  isTempId,
  getLocalHabits,
  getLocalLogs,
  saveLocalHabits,
  saveLocalLogs,
  SYNC_OPERATIONS
} from '@/lib/offlineDb';

const MAX_RETRIES = 3;

// Track sync state
let isSyncing = false;
let syncListeners = [];

/**
 * Subscribe to sync status changes
 */
export function onSyncStatusChange(callback) {
  syncListeners.push(callback);
  return () => {
    syncListeners = syncListeners.filter(cb => cb !== callback);
  };
}

/**
 * Notify all listeners of sync status change
 */
function notifySyncStatus(status) {
  syncListeners.forEach(cb => cb(status));
}

/**
 * Main sync function - processes all pending operations
 */
export async function syncPendingOperations(userId) {
  if (isSyncing) {
    console.log('[Sync] Already syncing, skipping...');
    return { success: false, reason: 'already_syncing' };
  }

  if (!navigator.onLine) {
    console.log('[Sync] Offline, skipping sync...');
    return { success: false, reason: 'offline' };
  }

  isSyncing = true;
  notifySyncStatus({ syncing: true, progress: 0 });

  try {
    const queue = await getSyncQueue();
    
    if (queue.length === 0) {
      console.log('[Sync] No pending operations');
      isSyncing = false;
      notifySyncStatus({ syncing: false, progress: 100 });
      return { success: true, synced: 0 };
    }

    console.log(`[Sync] Processing ${queue.length} pending operations...`);

    const successfulIds = [];
    const tempIdMapping = {}; // Map temp IDs to real IDs

    for (let i = 0; i < queue.length; i++) {
      const item = queue[i];
      const progress = Math.round(((i + 1) / queue.length) * 100);
      notifySyncStatus({ syncing: true, progress, current: i + 1, total: queue.length });

      try {
        const result = await processQueueItem(item, userId, tempIdMapping);
        
        if (result.success) {
          successfulIds.push(item.id);
          
          // Store temp ID mapping for subsequent operations
          if (result.tempId && result.realId) {
            tempIdMapping[result.tempId] = result.realId;
          }
        } else if (item.retryCount >= MAX_RETRIES) {
          // Max retries exceeded, remove from queue
          console.warn(`[Sync] Max retries exceeded for operation:`, item);
          successfulIds.push(item.id);
        } else {
          // Increment retry count
          await updateSyncQueueRetry(item.id, item.retryCount + 1);
        }
      } catch (error) {
        console.error(`[Sync] Error processing queue item:`, error);
        
        if (item.retryCount >= MAX_RETRIES) {
          successfulIds.push(item.id);
        } else {
          await updateSyncQueueRetry(item.id, item.retryCount + 1);
        }
      }
    }

    // Remove successful items from queue
    if (successfulIds.length > 0) {
      await removeFromSyncQueue(successfulIds);
    }

    // Update last sync time
    await setLastSyncTime();

    console.log(`[Sync] Completed: ${successfulIds.length}/${queue.length} operations synced`);
    
    isSyncing = false;
    notifySyncStatus({ syncing: false, progress: 100, synced: successfulIds.length });
    
    return { success: true, synced: successfulIds.length };
  } catch (error) {
    console.error('[Sync] Sync failed:', error);
    isSyncing = false;
    notifySyncStatus({ syncing: false, error: error.message });
    return { success: false, error: error.message };
  }
}

/**
 * Process a single queue item
 */
async function processQueueItem(item, userId, tempIdMapping) {
  const { operation, data, tempId } = item;

  // Replace any temp IDs in data with real IDs
  const resolvedData = resolveTemporaryIds(data, tempIdMapping);

  switch (operation) {
    case SYNC_OPERATIONS.CREATE_HABIT:
      return await syncCreateHabit(resolvedData, userId, tempId);

    case SYNC_OPERATIONS.UPDATE_HABIT:
      return await syncUpdateHabit(resolvedData);

    case SYNC_OPERATIONS.DELETE_HABIT:
      return await syncDeleteHabit(resolvedData);

    case SYNC_OPERATIONS.LOG_HABIT:
      return await syncLogHabit(resolvedData, userId, tempId);

    case SYNC_OPERATIONS.UPDATE_LOG:
      return await syncUpdateLog(resolvedData);

    default:
      console.warn(`[Sync] Unknown operation: ${operation}`);
      return { success: false };
  }
}

/**
 * Replace temporary IDs with real IDs in data object
 */
function resolveTemporaryIds(data, tempIdMapping) {
  const resolved = { ...data };

  // Check habit_id field
  if (resolved.habit_id && isTempId(resolved.habit_id)) {
    const realId = tempIdMapping[resolved.habit_id];
    if (realId) {
      resolved.habit_id = realId;
    }
  }

  // Check id field
  if (resolved.id && isTempId(resolved.id)) {
    const realId = tempIdMapping[resolved.id];
    if (realId) {
      resolved.id = realId;
    }
  }

  return resolved;
}

/**
 * Sync create habit operation
 */
async function syncCreateHabit(data, userId, tempId) {
  // Remove temp ID before sending to server
  const { id: _, ...habitData } = data;

  const { data: newHabit, error } = await supabase
    .from('habits')
    .insert({ ...habitData, user_id: userId })
    .select()
    .single();

  if (error) {
    console.error('[Sync] Create habit error:', error);
    return { success: false, error };
  }

  // Update local storage with real ID
  await saveLocalHabit(newHabit);
  
  // If there was a temp ID, we need to update any local references
  if (tempId) {
    await updateLocalHabitReferences(tempId, newHabit.id);
  }

  return { success: true, tempId, realId: newHabit.id };
}

/**
 * Sync update habit operation
 */
async function syncUpdateHabit(data) {
  const { id, ...updates } = data;

  // Skip if ID is still a temp ID (shouldn't happen, but safety check)
  if (isTempId(id)) {
    console.warn('[Sync] Attempting to update with temp ID, skipping:', id);
    return { success: false };
  }

  const { data: updatedHabit, error } = await supabase
    .from('habits')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('[Sync] Update habit error:', error);
    return { success: false, error };
  }

  await saveLocalHabit(updatedHabit);
  return { success: true };
}

/**
 * Sync delete habit operation
 */
async function syncDeleteHabit(data) {
  const { id } = data;

  // If it's a temp ID, just remove locally (never made it to server)
  if (isTempId(id)) {
    await deleteLocalHabit(id);
    return { success: true };
  }

  const { error } = await supabase
    .from('habits')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('[Sync] Delete habit error:', error);
    return { success: false, error };
  }

  await deleteLocalHabit(id);
  return { success: true };
}

/**
 * Sync log habit operation
 */
async function syncLogHabit(data, userId, tempId) {
  const { id: _, ...logData } = data;

  const { data: newLog, error } = await supabase
    .from('habit_logs')
    .insert({ ...logData, user_id: userId })
    .select()
    .single();

  if (error) {
    console.error('[Sync] Log habit error:', error);
    return { success: false, error };
  }

  await saveLocalLog(newLog);
  return { success: true, tempId, realId: newLog.id };
}

/**
 * Sync update log operation
 */
async function syncUpdateLog(data) {
  const { id, ...updates } = data;

  if (isTempId(id)) {
    console.warn('[Sync] Attempting to update log with temp ID, skipping:', id);
    return { success: false };
  }

  const { data: updatedLog, error } = await supabase
    .from('habit_logs')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('[Sync] Update log error:', error);
    return { success: false, error };
  }

  await saveLocalLog(updatedLog);
  return { success: true };
}

/**
 * Update local habit references when temp ID is replaced with real ID
 */
async function updateLocalHabitReferences(tempId, realId) {
  // This would update any logs that reference the temp habit ID
  // In practice, this is handled by the queue processing order
  console.log(`[Sync] Mapped temp ID ${tempId} to real ID ${realId}`);
}

/**
 * Full sync - fetch all data from server and update local cache
 */
export async function fullSync(userId) {
  if (!navigator.onLine) {
    return { success: false, reason: 'offline' };
  }

  try {
    notifySyncStatus({ syncing: true, progress: 0, type: 'full' });

    // Fetch habits
    const { data: habits, error: habitsError } = await supabase
      .from('habits')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    if (habitsError) throw habitsError;

    notifySyncStatus({ syncing: true, progress: 50, type: 'full' });

    // Fetch logs (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const { data: logs, error: logsError } = await supabase
      .from('habit_logs')
      .select('*')
      .eq('user_id', userId)
      .gte('logged_date', thirtyDaysAgo.toISOString().split('T')[0])
      .order('logged_date', { ascending: false });

    if (logsError) throw logsError;

    // Save to local storage
    await saveLocalHabits(habits || [], userId);
    await saveLocalLogs(logs || [], userId);
    await setLastSyncTime();

    notifySyncStatus({ syncing: false, progress: 100, type: 'full' });

    return { 
      success: true, 
      habits: habits || [], 
      logs: logs || [] 
    };
  } catch (error) {
    console.error('[Sync] Full sync failed:', error);
    notifySyncStatus({ syncing: false, error: error.message });
    return { success: false, error: error.message };
  }
}

/**
 * Check if currently syncing
 */
export function isSyncInProgress() {
  return isSyncing;
}
