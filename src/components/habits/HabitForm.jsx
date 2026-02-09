import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Sparkles, Clock, Check } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

const STEPS = [
    {
        id: 'anchor',
        title: 'The Anchor',
        description: 'What existing habit will trigger your new behavior?',
        placeholder: 'brush my teeth, finish lunch, put on my shoes...',
        prefix: 'After I',
        field: 'anchor',
    },
    {
        id: 'behavior',
        title: 'The Behavior',
        description: 'What small action will you take?',
        placeholder: 'do 10 pushups, read for 5 minutes, write one sentence...',
        prefix: 'I will',
        field: 'behavior',
    },
    {
        id: 'easy',
        title: 'The 2-Minute Version',
        description: 'What\'s the easiest possible version? (Under 2 minutes)',
        placeholder: 'do 2 pushups, read one page, write one word...',
        prefix: 'If lazy, I\'ll just',
        field: 'easy_version',
    },
    {
        id: 'time',
        title: 'Time Reminder (Optional)',
        description: 'When should we remind you?',
        placeholder: '',
        prefix: 'Remind me at',
        field: 'time_cue',
        optional: true,
    },
];

export default function HabitForm({ open, onOpenChange, onSubmit }) {
    const [step, setStep] = useState(0);
    const [formData, setFormData] = useState({
        anchor: '',
        behavior: '',
        easy_version: '',
        time_cue: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const currentStep = STEPS[step];
    const isLastStep = step === STEPS.length - 1;
    const isPreview = step === STEPS.length;

    const canProceed = () => {
        if (isPreview) return true;
        if (currentStep.optional) return true;
        return formData[currentStep.field]?.trim().length > 0;
    };

    const handleNext = () => {
        if (!canProceed()) return;
        if (isLastStep) {
            setStep(STEPS.length); // Go to preview
        } else {
            setStep(step + 1);
        }
    };

    const handleBack = () => {
        if (step > 0) {
            setStep(step - 1);
        }
    };

    const handleSubmit = async () => {
        if (isSubmitting) return;
        setIsSubmitting(true);

        const result = await onSubmit({
            anchor: formData.anchor.trim(),
            behavior: formData.behavior.trim(),
            easy_version: formData.easy_version.trim(),
            time_cue: formData.time_cue || null,
        });

        setIsSubmitting(false);

        if (!result.error) {
            // Reset form
            setFormData({
                anchor: '',
                behavior: '',
                easy_version: '',
                time_cue: '',
            });
            setStep(0);
            onOpenChange(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (isPreview) {
                handleSubmit();
            } else {
                handleNext();
            }
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-indigo-400" />
                        {isPreview ? 'Your Atomic Habit' : currentStep?.title}
                    </DialogTitle>
                    <DialogDescription>
                        {isPreview
                            ? 'Review your habit stack before saving'
                            : currentStep?.description
                        }
                    </DialogDescription>
                </DialogHeader>

                {/* Progress Dots */}
                <div className="flex justify-center gap-2 py-2">
                    {STEPS.map((_, i) => (
                        <motion.div
                            key={i}
                            className={`h-2 rounded-full transition-all ${i < step
                                    ? 'w-2 bg-indigo-500'
                                    : i === step
                                        ? 'w-6 bg-indigo-500'
                                        : 'w-2 bg-muted'
                                }`}
                            layoutId={`dot-${i}`}
                        />
                    ))}
                </div>

                {/* Step Content */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={step}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.2 }}
                        className="py-4"
                    >
                        {isPreview ? (
                            // Preview Step
                            <div className="space-y-4">
                                <div className="p-4 bg-muted rounded-lg">
                                    <p className="text-lg leading-relaxed">
                                        <span className="text-muted-foreground">After I </span>
                                        <span className="font-medium text-indigo-400">{formData.anchor}</span>
                                        <span className="text-muted-foreground">, I will </span>
                                        <span className="font-medium text-green-400">{formData.behavior}</span>
                                        <span className="text-muted-foreground">.</span>
                                    </p>
                                </div>
                                <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                                    <p className="text-sm">
                                        <span className="text-yellow-500 font-medium">2-Minute Version: </span>
                                        <span className="text-muted-foreground">{formData.easy_version}</span>
                                    </p>
                                </div>
                                {formData.time_cue && (
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <Clock className="h-4 w-4" />
                                        <span>Reminder at {formData.time_cue}</span>
                                    </div>
                                )}
                            </div>
                        ) : (
                            // Input Steps
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <span className="font-medium">{currentStep.prefix}</span>
                                </div>

                                {currentStep.field === 'time_cue' ? (
                                    <Input
                                        type="time"
                                        value={formData.time_cue}
                                        onChange={(e) => setFormData(prev => ({ ...prev, time_cue: e.target.value }))}
                                        onKeyDown={handleKeyDown}
                                        className="text-lg"
                                    />
                                ) : (
                                    <Textarea
                                        autoFocus
                                        value={formData[currentStep.field]}
                                        onChange={(e) => setFormData(prev => ({
                                            ...prev,
                                            [currentStep.field]: e.target.value
                                        }))}
                                        onKeyDown={handleKeyDown}
                                        placeholder={currentStep.placeholder}
                                        className="min-h-[100px] text-lg resize-none"
                                    />
                                )}

                                {currentStep.optional && (
                                    <p className="text-xs text-muted-foreground">
                                        Press Enter to skip this step
                                    </p>
                                )}
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>

                {/* Navigation Buttons */}
                <div className="flex justify-between pt-4 border-t">
                    <Button
                        variant="ghost"
                        onClick={handleBack}
                        disabled={step === 0}
                    >
                        <ChevronLeft className="h-4 w-4 mr-1" />
                        Back
                    </Button>

                    {isPreview ? (
                        <Button
                            onClick={handleSubmit}
                            disabled={isSubmitting}
                            className="gradient-primary"
                        >
                            <Check className="h-4 w-4 mr-1" />
                            {isSubmitting ? 'Creating...' : 'Create Habit'}
                        </Button>
                    ) : (
                        <Button
                            onClick={handleNext}
                            disabled={!canProceed()}
                        >
                            {isLastStep ? 'Preview' : 'Next'}
                            <ChevronRight className="h-4 w-4 ml-1" />
                        </Button>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
