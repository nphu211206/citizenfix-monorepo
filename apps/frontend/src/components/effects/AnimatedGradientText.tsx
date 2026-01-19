/******************************************************************************
 * CitizenFix - Animated Gradient Text Component
 * Ultra Pro text with flowing gradient animation
 *****************************************************************************/

import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface AnimatedGradientTextProps {
    children: ReactNode;
    className?: string;
    gradient?: 'primary' | 'rainbow' | 'sunset' | 'ocean' | 'forest' | 'neon';
    animate?: boolean;
    duration?: number;
    as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'span' | 'p';
}

const gradients = {
    primary: 'from-primary-400 via-purple-500 to-pink-500',
    rainbow: 'from-red-500 via-yellow-500 via-green-500 via-blue-500 to-purple-500',
    sunset: 'from-orange-500 via-red-500 to-pink-500',
    ocean: 'from-cyan-400 via-blue-500 to-indigo-600',
    forest: 'from-green-400 via-emerald-500 to-teal-600',
    neon: 'from-green-400 via-cyan-400 to-blue-500',
};

export default function AnimatedGradientText({
    children,
    className,
    gradient = 'primary',
    animate = true,
    duration = 3,
    as: Component = 'span',
}: AnimatedGradientTextProps) {
    const MotionComponent = motion[Component] as typeof motion.span;

    return (
        <MotionComponent
            className={cn(
                'bg-gradient-to-r bg-clip-text text-transparent',
                'bg-[length:200%_auto]',
                gradients[gradient],
                animate && 'animate-gradient-text',
                className
            )}
            style={animate ? {
                animation: `gradient-flow ${duration}s linear infinite`,
            } : undefined}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
        >
            {children}
            <style jsx global>{`
                @keyframes gradient-flow {
                    0% { background-position: 0% center; }
                    100% { background-position: 200% center; }
                }
            `}</style>
        </MotionComponent>
    );
}
