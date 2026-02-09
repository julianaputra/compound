import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Flame, Target, TrendingUp, Calendar, Award } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useHabits } from '@/lib/hooks/useHabits';
import { useAuth } from '@/context/AuthContext';
import { calculateStreak, calculateLevel, XP_PER_LEVEL } from '@/lib/utils';

export default function Stats() {
    const { habits, logs, loading } = useHabits();
    const { profile } = useAuth();

    const stats = useMemo(() => {
        if (!habits.length || !logs.length) {
            return {
                totalCompleted: 0,
                totalEasyMode: 0,
                totalMissed: 0,
                longestStreak: 0,
                currentStreaks: [],
                completionRate: 0,
            };
        }

        const totalCompleted = logs.filter(l => l.status === 'completed').length;
        const totalEasyMode = logs.filter(l => l.status === 'easy_mode').length;
        const totalMissed = logs.filter(l => l.status === 'missed').length;
        const total = totalCompleted + totalEasyMode + totalMissed;
        const completionRate = total > 0
            ? Math.round(((totalCompleted + totalEasyMode) / total) * 100)
            : 0;

        // Calculate streaks per habit
        const currentStreaks = habits.map(habit => {
            const habitLogs = logs.filter(l => l.habit_id === habit.id);
            return {
                habit: habit.behavior.substring(0, 30) + (habit.behavior.length > 30 ? '...' : ''),
                streak: calculateStreak(habitLogs),
            };
        }).filter(s => s.streak > 0).sort((a, b) => b.streak - a.streak);

        const longestStreak = currentStreaks.length > 0 ? currentStreaks[0].streak : 0;

        return {
            totalCompleted,
            totalEasyMode,
            totalMissed,
            longestStreak,
            currentStreaks,
            completionRate,
        };
    }, [habits, logs]);

    const level = calculateLevel(profile?.xp || 0);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                    className="w-10 h-10 border-3 border-muted border-t-primary rounded-full"
                />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold">Your Progress</h2>
                <p className="text-muted-foreground text-sm">Track your habit-building journey</p>
            </div>

            {/* Level Card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <Card className="bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border-indigo-500/30">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Current Level</p>
                                <p className="text-4xl font-bold text-indigo-400">{level}</p>
                            </div>
                            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                                <Award className="h-10 w-10 text-white" />
                            </div>
                        </div>
                        <div className="mt-4">
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-muted-foreground">XP Progress</span>
                                <span>{profile?.xp || 0} / {level * XP_PER_LEVEL} XP</span>
                            </div>
                            <div className="h-2 bg-muted rounded-full overflow-hidden">
                                <motion.div
                                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${((profile?.xp || 0) % XP_PER_LEVEL) / XP_PER_LEVEL * 100}%` }}
                                    transition={{ duration: 1, ease: 'easeOut' }}
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                                    <Target className="h-5 w-5 text-green-500" />
                                </div>
                                <div>
                                    <p className="text-2xl font-bold">{stats.totalCompleted}</p>
                                    <p className="text-xs text-muted-foreground">Completed</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-orange-500/20 flex items-center justify-center">
                                    <Flame className="h-5 w-5 text-orange-500" />
                                </div>
                                <div>
                                    <p className="text-2xl font-bold">{stats.longestStreak}</p>
                                    <p className="text-xs text-muted-foreground">Best Streak</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                >
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-indigo-500/20 flex items-center justify-center">
                                    <TrendingUp className="h-5 w-5 text-indigo-500" />
                                </div>
                                <div>
                                    <p className="text-2xl font-bold">{stats.completionRate}%</p>
                                    <p className="text-xs text-muted-foreground">Success Rate</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                >
                    <Card>
                        <CardContent className="pt-6">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                                    <Calendar className="h-5 w-5 text-yellow-500" />
                                </div>
                                <div>
                                    <p className="text-2xl font-bold">{stats.totalEasyMode}</p>
                                    <p className="text-xs text-muted-foreground">Easy Mode</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>

            {/* Current Streaks */}
            {stats.currentStreaks.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                >
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Flame className="h-5 w-5 text-orange-500" />
                                Active Streaks
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {stats.currentStreaks.map((item, i) => (
                                <div key={i} className="flex items-center justify-between">
                                    <span className="text-sm text-muted-foreground truncate flex-1 mr-2">
                                        {item.habit}
                                    </span>
                                    <Badge variant="streak">
                                        <Flame className="h-3 w-3 mr-1" />
                                        {item.streak} days
                                    </Badge>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </motion.div>
            )}
        </div>
    );
}
