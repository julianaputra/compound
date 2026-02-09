import { useState, useEffect, useCallback } from 'react';

/**
 * Hook to monitor network connectivity status
 * Returns current online status and triggers on status changes
 */
export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [wasOffline, setWasOffline] = useState(false);

  const handleOnline = useCallback(() => {
    setIsOnline(true);
    // If we were previously offline, mark it
    setWasOffline(prev => {
      // Only set wasOffline true if we were actually offline before
      if (!prev) return true;
      return prev;
    });
    // Reset wasOffline after a delay to allow sync to trigger
    setTimeout(() => setWasOffline(false), 5000);
  }, []);

  const handleOffline = useCallback(() => {
    setIsOnline(false);
  }, []);

  useEffect(() => {
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [handleOnline, handleOffline]);

  return { isOnline, wasOffline };
}
