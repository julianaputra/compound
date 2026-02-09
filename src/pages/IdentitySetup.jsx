import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, User, Target } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/context/AuthContext';

const IDENTITY_EXAMPLES = [
    'I am someone who exercises daily',
    'I am a reader',
    'I am someone who writes every day',
    'I am a healthy eater',
    'I am an early riser',
    'I am someone who meditates',
];

export default function IdentitySetup() {
    const [identity, setIdentity] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { updateProfile } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!identity.trim()) return;

        setIsLoading(true);
        const { error } = await updateProfile({ identity_name: identity.trim() });

        if (!error) {
            navigate('/');
        }
        setIsLoading(false);
    };

    return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
            {/* Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-background to-purple-500/10 pointer-events-none" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative z-10 w-full max-w-md"
            >
                {/* Icon */}
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', bounce: 0.5 }}
                    className="flex justify-center mb-6"
                >
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                        <Target className="h-10 w-10 text-white" />
                    </div>
                </motion.div>

                <Card>
                    <CardHeader className="text-center">
                        <CardTitle className="text-2xl">Who do you want to become?</CardTitle>
                        <CardDescription className="text-base">
                            The goal is not to read a book, it's to become a reader.
                            <br />
                            Define your identity-based goals.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="identity">Your New Identity</Label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        id="identity"
                                        value={identity}
                                        onChange={(e) => setIdentity(e.target.value)}
                                        placeholder="I am someone who..."
                                        className="pl-10"
                                        autoFocus
                                    />
                                </div>
                            </div>

                            {/* Examples */}
                            <div className="space-y-2">
                                <p className="text-xs text-muted-foreground">Need inspiration?</p>
                                <div className="flex flex-wrap gap-2">
                                    {IDENTITY_EXAMPLES.slice(0, 4).map((example) => (
                                        <button
                                            key={example}
                                            type="button"
                                            onClick={() => setIdentity(example)}
                                            className="text-xs px-3 py-1.5 rounded-full bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-colors"
                                        >
                                            {example}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <Button
                                type="submit"
                                className="w-full gradient-primary"
                                disabled={!identity.trim() || isLoading}
                            >
                                {isLoading ? (
                                    <motion.div
                                        animate={{ rotate: 360 }}
                                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                        className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                                    />
                                ) : (
                                    <>
                                        Start Building Habits
                                        <ArrowRight className="ml-2 h-4 w-4" />
                                    </>
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Quote */}
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="text-center text-sm text-muted-foreground mt-6 italic"
                >
                    "Every action you take is a vote for the type of person you wish to become."
                </motion.p>
            </motion.div>
        </div>
    );
}
