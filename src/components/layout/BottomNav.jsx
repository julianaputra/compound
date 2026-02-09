import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, BarChart3, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
    { to: '/', icon: Home, label: 'Home' },
    { to: '/stats', icon: BarChart3, label: 'Stats' },
    { to: '/settings', icon: Settings, label: 'Settings' },
];

export default function BottomNav() {
    const location = useLocation();

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-40 glass bottom-nav-shadow safe-bottom">
            <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-4">
                {navItems.map((item) => {
                    const isActive = location.pathname === item.to;
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            className="relative flex flex-col items-center justify-center w-16 h-full"
                        >
                            <motion.div
                                whileTap={{ scale: 0.9 }}
                                className={cn(
                                    "flex flex-col items-center gap-1 transition-colors",
                                    isActive ? "text-primary" : "text-muted-foreground"
                                )}
                            >
                                <div className="relative">
                                    <Icon className="h-5 w-5" />
                                    {isActive && (
                                        <motion.div
                                            layoutId="nav-indicator"
                                            className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary"
                                            transition={{ type: 'spring', bounce: 0.3, duration: 0.4 }}
                                        />
                                    )}
                                </div>
                                <span className="text-xs font-medium">{item.label}</span>
                            </motion.div>
                        </NavLink>
                    );
                })}
            </div>
        </nav>
    );
}
