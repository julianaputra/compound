import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, LogOut, Trash2, Info, ExternalLink } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/context/AuthContext';

export default function Settings() {
    const { user, profile, signOut, updateProfile } = useAuth();
    const [identityName, setIdentityName] = useState(profile?.identity_name || '');
    const [isSaving, setIsSaving] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const handleSaveIdentity = async () => {
        if (!identityName.trim()) return;
        setIsSaving(true);
        await updateProfile({ identity_name: identityName.trim() });
        setIsSaving(false);
    };

    const handleSignOut = async () => {
        setIsLoggingOut(true);
        await signOut();
    };

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold">Settings</h2>
                <p className="text-muted-foreground text-sm">Manage your account and preferences</p>
            </div>

            {/* Profile Section */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <User className="h-5 w-5" />
                            Profile
                        </CardTitle>
                        <CardDescription>
                            Update your identity and account details
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label>Email</Label>
                            <Input value={user?.email || ''} disabled className="bg-muted" />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="identity">Your Identity</Label>
                            <div className="flex gap-2">
                                <Input
                                    id="identity"
                                    value={identityName}
                                    onChange={(e) => setIdentityName(e.target.value)}
                                    placeholder="I am someone who..."
                                />
                                <Button
                                    onClick={handleSaveIdentity}
                                    disabled={isSaving || identityName === profile?.identity_name}
                                >
                                    {isSaving ? 'Saving...' : 'Save'}
                                </Button>
                            </div>
                            <p className="text-xs text-muted-foreground">
                                This is your identity-based goal that drives your habits
                            </p>
                        </div>

                        <div className="pt-4 flex gap-4 text-sm text-muted-foreground">
                            <div>
                                <span className="font-medium text-foreground">{profile?.level || 1}</span> Level
                            </div>
                            <div>
                                <span className="font-medium text-foreground">{profile?.xp || 0}</span> XP
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>

            {/* About Section */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
            >
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Info className="h-5 w-5" />
                            About Compound
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <p className="text-sm text-muted-foreground">
                            Compound is a habit tracker inspired by James Clear's "Atomic Habits".
                            Build small habits that compound into remarkable results.
                        </p>

                        <div className="space-y-2">
                            <h4 className="font-medium text-sm">Key Principles:</h4>
                            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                                <li>Make it obvious (habit stacking)</li>
                                <li>Make it easy (2-minute rule)</li>
                                <li>Never miss twice</li>
                                <li>Identity-based habits</li>
                            </ul>
                        </div>

                        <a
                            href="https://jamesclear.com/atomic-habits"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
                        >
                            Learn more about Atomic Habits
                            <ExternalLink className="h-3 w-3" />
                        </a>
                    </CardContent>
                </Card>
            </motion.div>

            {/* Danger Zone */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
            >
                <Card className="border-destructive/30">
                    <CardHeader>
                        <CardTitle className="text-destructive flex items-center gap-2">
                            <Trash2 className="h-5 w-5" />
                            Danger Zone
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Button
                            variant="destructive"
                            onClick={handleSignOut}
                            disabled={isLoggingOut}
                            className="w-full"
                        >
                            <LogOut className="h-4 w-4 mr-2" />
                            {isLoggingOut ? 'Signing out...' : 'Sign Out'}
                        </Button>
                    </CardContent>
                </Card>
            </motion.div>

            {/* Version */}
            <p className="text-center text-xs text-muted-foreground">
                Compound v1.0.0
            </p>
        </div>
    );
}
