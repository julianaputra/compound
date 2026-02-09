import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Clock, Flame, AlertTriangle, Zap, ChevronDown, ChevronUp } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { cn, calculateStreak, shouldShowNeverMissTwice, getTodayStatus, formatTime } from '@/lib/utils';
import CompletionCelebration from '@/components/animations/CompletionCelebration';

export default function HabitCard({ habit, logs, onLog, onDelete }) {
    const [isTwoMinuteMode, setIsTwoMinuteMode] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const [showCelebration, setShowCelebration] = useState(false);
    const [isLogging, setIsLogging] = useState(false);

    // Filter logs for this habit
    const habitLogs = logs.filter(log => log.habit_id === habit.id);

    // Calculate streak
    const streak = calculateStreak(habitLogs);

    // Check if "Never Miss Twice" warning should be shown
    const showNeverMissTwice = shouldShowNeverMissTwice(logs, habit.id);

    // Get today's status
    const todayStatus = getTodayStatus(logs, habit.id);

    const handleLog = async (status) => {
        if (isLogging) return;
        setIsLogging(true);

        const result = await onLog(habit.id, status);

        if (!result.error && (status === 'completed' || status === 'easy_mode')) {
            setShowCelebration(true);
            setTimeout(() => setShowCelebration(false), 2000);
        }

        setIsLogging(false);
    };

    // Build the atomic habit sentence
    const fullBehavior = isTwoMinuteMode ? habit.easy_version : habit.behavior;
    const habitSentence = `After I ${habit.anchor}, I will ${fullBehavior}.`;

    return (
        <>
            <AnimatePresence>
                {showCelebration && <CompletionCelebration />}
            </AnimatePresence>

            <motion.div
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
            >
                <Card
                    className={cn(
                        "relative overflow-hidden transition-all duration-300 habit-highlight",
                        showNeverMissTwice && "warning-glow border-orange-500",
                        todayStatus === 'completed' && "border-emerald-500/50",
                        todayStatus === 'easy_mode' && "border-primary/50"
                    )}
                >
                    {/* Warning Banner */}
                    {showNeverMissTwice && (
                        <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: 'auto' }}
                            className="bg-orange-500/20 border-b border-orange-500/30 px-4 py-2"
                        >
                            <div className="flex items-center gap-2 text-orange-600 text-sm">
                                <AlertTriangle className="h-4 w-4" />
                                <span className="font-medium">Don't break the chain! You missed yesterday.</span>
                            </div>
                        </motion.div>
                    )}

                    <CardHeader className="pb-2">
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                {/* Time Cue Badge */}
                                {habit.time_cue && (
                                    <Badge variant="outline" className="mb-2 text-xs">
                                        <Clock className="h-3 w-3 mr-1" />
                                        {formatTime(habit.time_cue)}
                                    </Badge>
                                )}

                                {/* Habit Sentence */}
                                <p className="text-foreground leading-relaxed">
                                    <span className="text-muted-foreground">After I </span>
                                    <span className="font-medium text-primary">{habit.anchor}</span>
                                    <span className="text-muted-foreground">, I will </span>
                                    <motion.span
                                        key={isTwoMinuteMode ? 'easy' : 'full'}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className={cn(
                                            "font-medium",
                                            isTwoMinuteMode ? "text-amber-600" : "text-emerald-600"
                                        )}
                                    >
                                        {fullBehavior}
                                    </motion.span>
                                    <span className="text-muted-foreground">.</span>
                                </p>
                            </div>

                            {/* Streak Badge */}
                            {streak > 0 && (
                                <Badge variant="streak" className="ml-2 flex items-center gap-1">
                                    <Flame className="h-3 w-3" />
                                    {streak}
                                </Badge>
                            )}
                        </div>
                    </CardHeader>

                    <CardContent className="pt-0">
                        {/* 2-Minute Rule Toggle */}
                        <div className="flex items-center justify-between mb-4 p-3 bg-muted/50 rounded-lg">
                            <div className="flex items-center gap-2">
                                <Zap className={cn(
                                    "h-4 w-4 transition-colors",
                                    isTwoMinuteMode ? "text-amber-500" : "text-muted-foreground"
                                )} />
                                <Label htmlFor={`2min-${habit.id}`} className="text-sm cursor-pointer">
                                    2-Minute Mode
                                </Label>
                            </div>
                            <Switch
                                id={`2min-${habit.id}`}
                                checked={isTwoMinuteMode}
                                onCheckedChange={setIsTwoMinuteMode}
                            />
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-2">
                            <Button
                                variant={todayStatus === 'completed' ? 'success' : 'default'}
                                className="flex-1"
                                onClick={() => handleLog(isTwoMinuteMode ? 'easy_mode' : 'completed')}
                                disabled={isLogging}
                            >
                                <Check className="h-4 w-4 mr-1" />
                                {todayStatus === 'completed' || todayStatus === 'easy_mode'
                                    ? 'Done!'
                                    : isTwoMinuteMode ? 'Did Easy Version' : 'Completed'}
                            </Button>

                            {!todayStatus && (
                                <Button
                                    variant="outline"
                                    onClick={() => handleLog('missed')}
                                    disabled={isLogging}
                                    className="text-muted-foreground"
                                >
                                    Skip Today
                                </Button>
                            )}
                        </div>

                        {/* Expand/Collapse */}
                        <button
                            onClick={() => setIsExpanded(!isExpanded)}
                            className="w-full mt-3 pt-3 border-t border-border flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                        >
                            {isExpanded ? (
                                <ChevronUp className="h-4 w-4" />
                            ) : (
                                <ChevronDown className="h-4 w-4" />
                            )}
                        </button>

                        {/* Expanded Details */}
                        <AnimatePresence>
                            {isExpanded && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="overflow-hidden"
                                >
                                    <div className="pt-3 space-y-2 text-sm text-muted-foreground">
                                        <p><span className="font-medium">Easy version:</span> {habit.easy_version}</p>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="text-destructive hover:text-destructive hover:bg-destructive/10"
                                            onClick={() => onDelete && onDelete(habit.id)}
                                        >
                                            Delete Habit
                                        </Button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </CardContent>
                </Card>
            </motion.div>
        </>
    );
}
