/**
 * IndexedDB Offline Storage Layer
 * Provides local data persistence for habits, logs, and sync queue
 */

const DB_NAME = 'compound-offline-db';
const DB_VERSION = 1;

// Store names
const STORES = {
  HABITS: 'habits',
  LOGS: 'habit_logs',
  SYNC_QUEUE: 'sync_queue',
  METADATA: 'metadata'
};

// Sync operation types
export const SYNC_OPERATIONS = {
  CREATE_HABIT: 'CREATE_HABIT',
  UPDATE_HABIT: 'UPDATE_HABIT',
  DELETE_HABIT: 'DELETE_HABIT',
  LOG_HABIT: 'LOG_HABIT',
  UPDATE_LOG: 'UPDATE_LOG'
};

let dbInstance = null;

/**
 * Initialize the IndexedDB database
 */
export function initDB() {
  return new Promise((resolve, reject) => {
    if (dbInstance) {
      resolve(dbInstance);
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      console.error('Failed to open IndexedDB:', request.error);
      reject(request.error);
    };

    request.onsuccess = () => {
      dbInstance = request.result;
      resolve(dbInstance);
    };

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      // Habits store - keyed by habit id
      if (!db.objectStoreNames.contains(STORES.HABITS)) {
        const habitsStore = db.createObjectStore(STORES.HABITS, { keyPath: 'id' });
        habitsStore.createIndex('user_id', 'user_id', { unique: false });
      }

      // Habit logs store - keyed by log id
      if (!db.objectStoreNames.contains(STORES.LOGS)) {
        const logsStore = db.createObjectStore(STORES.LOGS, { keyPath: 'id' });
        logsStore.createIndex('user_id', 'user_id', { unique: false });
        logsStore.createIndex('habit_id', 'habit_id', { unique: false });
        logsStore.createIndex('logged_date', 'logged_date', { unique: false });
      }

      // Sync queue store - keyed by auto-increment
      if (!db.objectStoreNames.contains(STORES.SYNC_QUEUE)) {
        const syncStore = db.createObjectStore(STORES.SYNC_QUEUE, { 
          keyPath: 'id', 
          autoIncrement: true 
        });
        syncStore.createIndex('timestamp', 'timestamp', { unique: false });
        syncStore.createIndex('operation', 'operation', { unique: false });
      }

      // Metadata store - for sync timestamps, etc.
      if (!db.objectStoreNames.contains(STORES.METADATA)) {
        db.createObjectStore(STORES.METADATA, { keyPath: 'key' });
      }
    };
  });
}

/**
 * Get the database instance
 */
async function getDB() {
  if (!dbInstance) {
    await initDB();
  }
  return dbInstance;
}

// ============================================
// HABITS OPERATIONS
// ============================================

/**
 * Get all habits for a user from local storage
 */
export async function getLocalHabits(userId) {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.HABITS, 'readonly');
    const store = transaction.objectStore(STORES.HABITS);
    const index = store.index('user_id');
    const request = index.getAll(userId);

    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
}

/**
 * Save habits to local storage (replaces all habits for user)
 */
export async function saveLocalHabits(habits, userId) {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.HABITS, 'readwrite');
    const store = transaction.objectStore(STORES.HABITS);

    // Clear existing habits for this user first
    const index = store.index('user_id');
    const cursorRequest = index.openCursor(userId);

    cursorRequest.onsuccess = (event) => {
      const cursor = event.target.result;
      if (cursor) {
        store.delete(cursor.primaryKey);
        cursor.continue();
      } else {
        // All old habits cleared, now add new ones
        habits.forEach(habit => store.put(habit));
      }
    };

    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}

/**
 * Add or update a single habit locally
 */
export async function saveLocalHabit(habit) {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.HABITS, 'readwrite');
    const store = transaction.objectStore(STORES.HABITS);
    const request = store.put(habit);

    request.onsuccess = () => resolve(habit);
    request.onerror = () => reject(request.error);
  });
}

/**
 * Delete a habit from local storage
 */
export async function deleteLocalHabit(habitId) {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.HABITS, 'readwrite');
    const store = transaction.objectStore(STORES.HABITS);
    const request = store.delete(habitId);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

// ============================================
// LOGS OPERATIONS
// ============================================

/**
 * Get all logs for a user from local storage
 */
export async function getLocalLogs(userId) {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.LOGS, 'readonly');
    const store = transaction.objectStore(STORES.LOGS);
    const index = store.index('user_id');
    const request = index.getAll(userId);

    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
}

/**
 * Save logs to local storage
 */
export async function saveLocalLogs(logs, userId) {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.LOGS, 'readwrite');
    const store = transaction.objectStore(STORES.LOGS);

    // Clear existing logs for this user first
    const index = store.index('user_id');
    const cursorRequest = index.openCursor(userId);

    cursorRequest.onsuccess = (event) => {
      const cursor = event.target.result;
      if (cursor) {
        store.delete(cursor.primaryKey);
        cursor.continue();
      } else {
        // All old logs cleared, now add new ones
        logs.forEach(log => store.put(log));
      }
    };

    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}

/**
 * Add or update a single log locally
 */
export async function saveLocalLog(log) {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.LOGS, 'readwrite');
    const store = transaction.objectStore(STORES.LOGS);
    const request = store.put(log);

    request.onsuccess = () => resolve(log);
    request.onerror = () => reject(request.error);
  });
}

// ============================================
// SYNC QUEUE OPERATIONS
// ============================================

/**
 * Add an operation to the sync queue
 */
export async function addToSyncQueue(operation, data, tempId = null) {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.SYNC_QUEUE, 'readwrite');
    const store = transaction.objectStore(STORES.SYNC_QUEUE);
    
    const queueItem = {
      operation,
      data,
      tempId, // For mapping temp IDs to real IDs after sync
      timestamp: Date.now(),
      retryCount: 0
    };

    const request = store.add(queueItem);

    request.onsuccess = () => {
      queueItem.id = request.result;
      resolve(queueItem);
    };
    request.onerror = () => reject(request.error);
  });
}

/**
 * Get all pending sync operations
 */
export async function getSyncQueue() {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.SYNC_QUEUE, 'readonly');
    const store = transaction.objectStore(STORES.SYNC_QUEUE);
    const index = store.index('timestamp');
    const request = index.getAll();

    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
}

/**
 * Remove items from sync queue after successful sync
 */
export async function removeFromSyncQueue(ids) {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.SYNC_QUEUE, 'readwrite');
    const store = transaction.objectStore(STORES.SYNC_QUEUE);

    ids.forEach(id => store.delete(id));

    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}

/**
 * Update retry count for a sync queue item
 */
export async function updateSyncQueueRetry(id, retryCount) {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.SYNC_QUEUE, 'readwrite');
    const store = transaction.objectStore(STORES.SYNC_QUEUE);
    const getRequest = store.get(id);

    getRequest.onsuccess = () => {
      const item = getRequest.result;
      if (item) {
        item.retryCount = retryCount;
        store.put(item);
      }
    };

    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}

/**
 * Clear the entire sync queue
 */
export async function clearSyncQueue() {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.SYNC_QUEUE, 'readwrite');
    const store = transaction.objectStore(STORES.SYNC_QUEUE);
    const request = store.clear();

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

// ============================================
// METADATA OPERATIONS
// ============================================

/**
 * Get metadata value
 */
export async function getMetadata(key) {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.METADATA, 'readonly');
    const store = transaction.objectStore(STORES.METADATA);
    const request = store.get(key);

    request.onsuccess = () => resolve(request.result?.value ?? null);
    request.onerror = () => reject(request.error);
  });
}

/**
 * Set metadata value
 */
export async function setMetadata(key, value) {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORES.METADATA, 'readwrite');
    const store = transaction.objectStore(STORES.METADATA);
    const request = store.put({ key, value });

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

/**
 * Get last sync timestamp
 */
export async function getLastSyncTime() {
  return getMetadata('lastSyncTime');
}

/**
 * Set last sync timestamp
 */
export async function setLastSyncTime(timestamp = Date.now()) {
  return setMetadata('lastSyncTime', timestamp);
}

/**
 * Check if there are pending sync operations
 */
export async function hasPendingSyncs() {
  const queue = await getSyncQueue();
  return queue.length > 0;
}

/**
 * Generate a temporary ID for offline-created items
 */
export function generateTempId() {
  return `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Check if an ID is a temporary ID
 */
export function isTempId(id) {
  return typeof id === 'string' && id.startsWith('temp_');
}
