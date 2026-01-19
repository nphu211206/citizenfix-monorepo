/******************************************************************************
 * CitizenFix - Floating Elements Component
 * Ultra Pro 3D floating decorative elements
 *****************************************************************************/

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface FloatingElementsProps {
    variant?: 'shapes' | 'icons' | 'dots' | 'mixed';
    count?: number;
    className?: string;
}

export default function FloatingElements({
    variant = 'shapes',
    count = 6,
    className,
}: FloatingElementsProps) {
    // Use deterministic values based on index to avoid hydration mismatch
    const elements = Array.from({ length: count }, (_, i) => ({
        id: i,
        size: 25 + (i * 7) % 50,
        x: (i * 13 + 5) % 90,
        y: (i * 17 + 10) % 80,
        duration: 15 + (i * 3) % 15,
        delay: (i * 0.8) % 5,
        rotation: (i * 45) % 360,
    }));

    const renderShape = (index: number, size: number) => {
        if (variant === 'dots') {
            return (
                <div
                    className="rounded-full bg-gradient-to-br from-primary-400/30 to-accent-500/30"
                    style={{ width: size * 0.5, height: size * 0.5 }}
                />
            );
        }

        const shapes = [
            // Circle
            <div
                key="circle"
                className="rounded-full border-2 border-primary-400/30"
                style={{ width: size, height: size }}
            />,
            // Square
            <div
                key="square"
                className="rounded-lg border-2 border-accent-400/30 rotate-45"
                style={{ width: size * 0.8, height: size * 0.8 }}
            />,
            // Triangle (using clip-path)
            <div
                key="triangle"
                className="bg-gradient-to-br from-pink-400/20 to-purple-500/20"
                style={{
                    width: size,
                    height: size,
                    clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)',
                }}
            />,
            // Ring
            <div
                key="ring"
                className="rounded-full border-4 border-cyan-400/20"
                style={{ width: size, height: size }}
            />,
            // Hexagon
            <div
                key="hexagon"
                className="bg-gradient-to-br from-green-400/15 to-teal-500/15"
                style={{
                    width: size,
                    height: size * 0.866,
                    clipPath: 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)',
                }}
            />,
            // Cross
            <div key="cross" className="relative" style={{ width: size, height: size }}>
                <div className="absolute top-1/2 left-0 right-0 h-1 bg-orange-400/20 -translate-y-1/2 rounded-full" />
                <div className="absolute left-1/2 top-0 bottom-0 w-1 bg-orange-400/20 -translate-x-1/2 rounded-full" />
            </div>,
        ];

        return shapes[index % shapes.length];
    };

    return (
        <div className={cn(
            'fixed inset-0 overflow-hidden pointer-events-none z-0',
            className
        )}>
            {elements.map((el) => (
                <motion.div
                    key={el.id}
                    className="absolute"
                    style={{
                        left: `${el.x}%`,
                        top: `${el.y}%`,
                    }}
                    animate={{
                        y: [0, -30, 20, -15, 0],
                        x: [0, 15, -10, 20, 0],
                        rotate: [el.rotation, el.rotation + 180, el.rotation + 360],
                        scale: [1, 1.1, 0.95, 1.05, 1],
                    }}
                    transition={{
                        duration: el.duration,
                        delay: el.delay,
                        repeat: Infinity,
                        ease: 'easeInOut',
                    }}
                >
                    {renderShape(el.id, el.size)}
                </motion.div>
            ))}
        </div>
    );
}

// Floating Icons variant
export function FloatingIcons({ className }: { className?: string }) {
    const icons = ['🏠', '🔧', '💡', '🚗', '🌳', '📍', '⚡', '🎯'];

    return (
        <div className={cn(
            'fixed inset-0 overflow-hidden pointer-events-none z-0',
            className
        )}>
            {icons.map((icon, i) => (
                <motion.div
                    key={i}
                    className="absolute text-2xl opacity-20"
                    style={{
                        left: `${10 + (i * 12)}%`,
                        top: `${20 + (i % 3) * 25}%`,
                    }}
                    animate={{
                        y: [0, -20, 10, -15, 0],
                        rotate: [0, 10, -10, 5, 0],
                    }}
                    transition={{
                        duration: 8 + i * 2,
                        delay: i * 0.5,
                        repeat: Infinity,
                        ease: 'easeInOut',
                    }}
                >
                    {icon}
                </motion.div>
            ))}
        </div>
    );
}
