import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import AppShell from '@/components/layout/AppShell';
import Login from '@/pages/Login';
import IdentitySetup from '@/pages/IdentitySetup';
import Dashboard from '@/pages/Dashboard';
import Stats from '@/pages/Stats';
import Settings from '@/pages/Settings';

// Protected route wrapper
function ProtectedRoute({ children }) {
    const { user, profile, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                    className="w-12 h-12 border-4 border-muted border-t-primary rounded-full"
                />
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // Redirect to identity setup if no identity_name set
    if (!profile?.identity_name && location.pathname !== '/identity-setup') {
        return <Navigate to="/identity-setup" replace />;
    }

    return children;
}

// Public route wrapper (redirect to home if already logged in)
function PublicRoute({ children }) {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                    className="w-12 h-12 border-4 border-muted border-t-primary rounded-full"
                />
            </div>
        );
    }

    if (user) {
        return <Navigate to="/" replace />;
    }

    return children;
}

// Page transition wrapper
function PageTransition({ children }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
        >
            {children}
        </motion.div>
    );
}

function AppRoutes() {
    const location = useLocation();

    return (
        <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
                {/* Public routes */}
                <Route
                    path="/login"
                    element={
                        <PublicRoute>
                            <Login />
                        </PublicRoute>
                    }
                />

                {/* Identity setup (protected but outside AppShell) */}
                <Route
                    path="/identity-setup"
                    element={
                        <ProtectedRoute>
                            <IdentitySetup />
                        </ProtectedRoute>
                    }
                />

                {/* Protected routes with AppShell */}
                <Route
                    element={
                        <ProtectedRoute>
                            <AppShell />
                        </ProtectedRoute>
                    }
                >
                    <Route
                        path="/"
                        element={
                            <PageTransition>
                                <Dashboard />
                            </PageTransition>
                        }
                    />
                    <Route
                        path="/stats"
                        element={
                            <PageTransition>
                                <Stats />
                            </PageTransition>
                        }
                    />
                    <Route
                        path="/settings"
                        element={
                            <PageTransition>
                                <Settings />
                            </PageTransition>
                        }
                    />
                </Route>

                {/* Catch all - redirect to home */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </AnimatePresence>
    );
}

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <AppRoutes />
            </AuthProvider>
        </BrowserRouter>
    );
}
