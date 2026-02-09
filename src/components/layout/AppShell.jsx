import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import BottomNav from './BottomNav';
import { useAuth } from '@/context/AuthContext';
import { calculateLevel, calculateXpProgress, XP_PER_LEVEL } from '@/lib/utils';
import { OfflineIndicator, SyncStatusIcon } from '@/components/ui/OfflineIndicator';
import { InstallPrompt, IOSInstallInstructions } from '@/components/ui/InstallPrompt';
import { useHabits } from '@/lib/hooks/useHabits';

export default function AppShell() {
    const { profile } = useAuth();
    const { isOnline, syncStatus, hasPending } = useHabits();

    const level = calculateLevel(profile?.xp || 0);
    const xpProgress = calculateXpProgress(profile?.xp || 0);
    const progressPercent = (xpProgress / XP_PER_LEVEL) * 100;

    return (
        <div className="min-h-screen bg-background">
            {/* Offline/Sync Status Banner */}
            <OfflineIndicator
                isOnline={isOnline}
                syncStatus={syncStatus}
                hasPending={hasPending}
            />

            {/* Header */}
            <header className="fixed top-0 left-0 right-0 z-40 glass">
                <div className="max-w-lg mx-auto px-4 py-3">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div>
                                <h1 className="text-lg font-bold tracking-tight">Compound</h1>
                                {profile?.identity_name && (
                                    <p className="text-xs text-muted-foreground">
                                        {profile.identity_name}
                                    </p>
                                )}
                            </div>
                            {/* Compact sync status icon */}
                            <SyncStatusIcon
                                isOnline={isOnline}
                                syncStatus={syncStatus}
                                hasPending={hasPending}
                            />
                        </div>

                        {/* Level & XP */}
                        <div className="flex items-center gap-3">
                            <div className="text-right">
                                <div className="text-xs text-muted-foreground">Level</div>
                                <div className="text-lg font-bold text-primary">{level}</div>
                            </div>
                            <div className="w-16">
                                <div className="text-xs text-muted-foreground mb-1">
                                    {xpProgress}/{XP_PER_LEVEL} XP
                                </div>
                                <div className="h-2 bg-muted rounded-full overflow-hidden">
                                    <motion.div
                                        className="h-full bg-gradient-to-r from-primary to-orange-400"
                                        initial={{ width: 0 }}
                                        animate={{ width: `${progressPercent}%` }}
                                        transition={{ duration: 0.5, ease: 'easeOut' }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="pt-20 pb-24 px-4 max-w-lg mx-auto">
                <Outlet />
            </main>

            {/* Bottom Navigation */}
            <BottomNav />

            {/* PWA Install Prompts */}
            <InstallPrompt />
            <IOSInstallInstructions />
        </div>
    );
}
