import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Sparkles, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import HabitCard from '@/components/habits/HabitCard';
import HabitForm from '@/components/habits/HabitForm';
import { useHabits } from '@/lib/hooks/useHabits';
import { useAuth } from '@/context/AuthContext';

export default function Dashboard() {
    const [showHabitForm, setShowHabitForm] = useState(false);
    const { habits, logs, loading, createHabit, logHabit, deleteHabit } = useHabits();
    const { profile } = useAuth();

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                    className="w-10 h-10 border-3 border-muted border-t-primary rounded-full"
                />
                <p className="text-muted-foreground mt-4">Loading your habits...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header Section */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold">The System</h2>
                    <p className="text-muted-foreground text-sm">
                        {habits.length === 0
                            ? 'Build your first atomic habit'
                            : `${habits.length} habit${habits.length !== 1 ? 's' : ''} in progress`}
                    </p>
                </div>
                <Button onClick={() => setShowHabitForm(true)} size="sm">
                    <Plus className="h-4 w-4 mr-1" />
                    Add Habit
                </Button>
            </div>

            {/* Empty State */}
            {habits.length === 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col items-center justify-center py-16 text-center"
                >
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', bounce: 0.5, delay: 0.2 }}
                        className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-6"
                    >
                        <Target className="h-10 w-10 text-muted-foreground" />
                    </motion.div>
                    <h3 className="text-xl font-semibold mb-2">No habits yet</h3>
                    <p className="text-muted-foreground max-w-sm mb-6">
                        Start by creating a tiny habit. Remember: make it obvious, attractive, easy, and satisfying.
                    </p>
                    <Button onClick={() => setShowHabitForm(true)} className="gradient-primary">
                        <Sparkles className="h-4 w-4 mr-2" />
                        Create Your First Habit
                    </Button>
                </motion.div>
            )}

            {/* Habits List */}
            <div className="space-y-4">
                <AnimatePresence>
                    {habits.map((habit) => (
                        <HabitCard
                            key={habit.id}
                            habit={habit}
                            logs={logs}
                            onLog={logHabit}
                            onDelete={deleteHabit}
                        />
                    ))}
                </AnimatePresence>
            </div>

            {/* Habit Form Dialog */}
            <HabitForm
                open={showHabitForm}
                onOpenChange={setShowHabitForm}
                onSubmit={createHabit}
            />

            {/* Motivation Quote */}
            {habits.length > 0 && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="text-center py-8"
                >
                    <p className="text-sm text-muted-foreground italic">
                        "Success is the product of daily habits—not once-in-a-lifetime transformations."
                    </p>
                </motion.div>
            )}
        </div>
    );
}
