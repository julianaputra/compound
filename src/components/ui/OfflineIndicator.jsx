import { motion, AnimatePresence } from 'framer-motion';
import { WifiOff, RefreshCw, Check, AlertCircle } from 'lucide-react';

/**
 * Offline status indicator component
 * Shows current network status and sync progress
 */
export function OfflineIndicator({ isOnline, syncStatus, hasPending }) {
    const showIndicator = !isOnline || syncStatus.syncing || hasPending;

    if (!showIndicator) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="fixed top-0 left-0 right-0 z-50"
            >
                {!isOnline ? (
                    // Offline banner
                    <div className="bg-amber-500/90 backdrop-blur-sm text-amber-950 px-4 py-2 flex items-center justify-center gap-2 text-sm font-medium">
                        <WifiOff className="h-4 w-4" />
                        <span>You're offline. Changes will sync when back online.</span>
                    </div>
                ) : syncStatus.syncing ? (
                    // Syncing banner
                    <div className="bg-primary/90 backdrop-blur-sm text-primary-foreground px-4 py-2 flex items-center justify-center gap-2 text-sm font-medium">
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        >
                            <RefreshCw className="h-4 w-4" />
                        </motion.div>
                        <span>
                            Syncing... {syncStatus.current && syncStatus.total
                                ? `${syncStatus.current}/${syncStatus.total}`
                                : ''}
                        </span>
                        {syncStatus.progress > 0 && (
                            <div className="w-24 h-1.5 bg-primary-foreground/30 rounded-full overflow-hidden">
                                <motion.div
                                    className="h-full bg-primary-foreground rounded-full"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${syncStatus.progress}%` }}
                                />
                            </div>
                        )}
                    </div>
                ) : hasPending ? (
                    // Pending sync banner
                    <div className="bg-muted/90 backdrop-blur-sm text-muted-foreground px-4 py-2 flex items-center justify-center gap-2 text-sm">
                        <AlertCircle className="h-4 w-4" />
                        <span>Changes pending sync</span>
                    </div>
                ) : syncStatus.synced ? (
                    // Sync complete banner (auto-dismiss)
                    <motion.div
                        initial={{ opacity: 1 }}
                        animate={{ opacity: 0 }}
                        transition={{ delay: 2, duration: 0.5 }}
                        className="bg-green-500/90 backdrop-blur-sm text-green-950 px-4 py-2 flex items-center justify-center gap-2 text-sm font-medium"
                    >
                        <Check className="h-4 w-4" />
                        <span>All changes synced!</span>
                    </motion.div>
                ) : null}
            </motion.div>
        </AnimatePresence>
    );
}

/**
 * Compact sync status indicator for header/nav
 */
export function SyncStatusIcon({ isOnline, syncStatus, hasPending }) {
    if (!isOnline) {
        return (
            <div className="relative">
                <WifiOff className="h-5 w-5 text-amber-500" />
            </div>
        );
    }

    if (syncStatus.syncing) {
        return (
            <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            >
                <RefreshCw className="h-5 w-5 text-primary" />
            </motion.div>
        );
    }

    if (hasPending) {
        return (
            <div className="relative">
                <RefreshCw className="h-5 w-5 text-muted-foreground" />
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-amber-500 rounded-full" />
            </div>
        );
    }

    return null;
}
