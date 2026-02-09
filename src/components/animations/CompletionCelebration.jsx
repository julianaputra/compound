import { motion } from 'framer-motion';
import { useMemo } from 'react';

const CONFETTI_COLORS = [
    '#6366f1', // indigo
    '#8b5cf6', // purple
    '#22c55e', // green
    '#f59e0b', // amber
    '#ec4899', // pink
    '#14b8a6', // teal
];

function ConfettiPiece({ color, delay, startX }) {
    const endX = startX + (Math.random() - 0.5) * 200;
    const rotation = Math.random() * 720 - 360;

    return (
        <motion.div
            initial={{
                y: -20,
                x: startX,
                rotate: 0,
                opacity: 1,
                scale: 1,
            }}
            animate={{
                y: 400,
                x: endX,
                rotate: rotation,
                opacity: 0,
                scale: 0.5,
            }}
            transition={{
                duration: 2 + Math.random(),
                delay,
                ease: 'easeOut',
            }}
            style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                width: 10 + Math.random() * 5,
                height: 10 + Math.random() * 5,
                backgroundColor: color,
                borderRadius: Math.random() > 0.5 ? '50%' : '2px',
            }}
        />
    );
}

export default function CompletionCelebration() {
    const confetti = useMemo(() => {
        return Array.from({ length: 30 }, (_, i) => ({
            id: i,
            color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
            delay: Math.random() * 0.3,
            startX: (Math.random() - 0.5) * 100,
        }));
    }, []);

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 pointer-events-none z-50 overflow-hidden"
        >
            {/* Center burst glow */}
            <motion.div
                initial={{ scale: 0, opacity: 0.8 }}
                animate={{ scale: 3, opacity: 0 }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full bg-indigo-500/50"
            />

            {/* XP Gain Text */}
            <motion.div
                initial={{ y: 20, opacity: 0, scale: 0.5 }}
                animate={{ y: -40, opacity: 1, scale: 1 }}
                exit={{ y: -80, opacity: 0 }}
                transition={{
                    duration: 0.5,
                    ease: 'backOut',
                }}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
            >
                <span className="text-2xl font-bold text-green-400 drop-shadow-lg">
                    +10 XP
                </span>
            </motion.div>

            {/* Confetti */}
            {confetti.map((piece) => (
                <ConfettiPiece
                    key={piece.id}
                    color={piece.color}
                    delay={piece.delay}
                    startX={piece.startX}
                />
            ))}

            {/* Ring burst */}
            <motion.div
                initial={{ scale: 0, opacity: 0.6 }}
                animate={{ scale: 2, opacity: 0 }}
                transition={{ duration: 0.6, ease: 'easeOut', delay: 0.1 }}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full border-4 border-indigo-400"
            />
        </motion.div>
    );
}
