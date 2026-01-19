/******************************************************************************
 * CitizenFix - Ultra Glass Card Component
 * Premium glassmorphism card with animated border and holographic effects
 *****************************************************************************/

import { ReactNode, useState, useRef, MouseEvent } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface GlassCardProps {
    children: ReactNode;
    className?: string;
    glowColor?: 'blue' | 'purple' | 'pink' | 'green' | 'orange' | 'cyan';
    variant?: 'default' | 'subtle' | 'intense';
    tilt?: boolean;
    tiltStrength?: number;
    animatedBorder?: boolean;
    hoverLift?: boolean;
    onClick?: () => void;
}

const glowColors = {
    blue: 'rgba(14, 165, 233, 0.5)',
    purple: 'rgba(139, 92, 246, 0.5)',
    pink: 'rgba(236, 72, 153, 0.5)',
    green: 'rgba(34, 197, 94, 0.5)',
    orange: 'rgba(245, 158, 11, 0.5)',
    cyan: 'rgba(6, 182, 212, 0.5)',
};

const borderGradients = {
    blue: 'from-blue-400 via-cyan-500 to-blue-600',
    purple: 'from-purple-400 via-pink-500 to-purple-600',
    pink: 'from-pink-400 via-rose-500 to-pink-600',
    green: 'from-green-400 via-emerald-500 to-green-600',
    orange: 'from-orange-400 via-amber-500 to-orange-600',
    cyan: 'from-cyan-400 via-teal-500 to-cyan-600',
};

export default function GlassCard({
    children,
    className,
    glowColor = 'blue',
    variant = 'default',
    tilt = true,
    tiltStrength = 10,
    animatedBorder = false,
    hoverLift = true,
    onClick,
}: GlassCardProps) {
    const cardRef = useRef<HTMLDivElement>(null);
    const [tiltStyle, setTiltStyle] = useState({ rotateX: 0, rotateY: 0 });
    const [glowPosition, setGlowPosition] = useState({ x: 50, y: 50 });
    const [isHovered, setIsHovered] = useState(false);

    const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
        if (!cardRef.current || !tilt) return;

        const rect = cardRef.current.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;

        setTiltStyle({
            rotateX: (y - 0.5) * -tiltStrength,
            rotateY: (x - 0.5) * tiltStrength,
        });

        setGlowPosition({ x: x * 100, y: y * 100 });
    };

    const handleMouseLeave = () => {
        setTiltStyle({ rotateX: 0, rotateY: 0 });
        setIsHovered(false);
    };

    const handleMouseEnter = () => {
        setIsHovered(true);
    };

    const bgStyles = {
        default: 'bg-white/80 dark:bg-slate-900/80',
        subtle: 'bg-white/60 dark:bg-slate-900/60',
        intense: 'bg-white/95 dark:bg-slate-900/95',
    };

    return (
        <motion.div
            ref={cardRef}
            className={cn(
                'relative rounded-2xl overflow-hidden',
                'backdrop-blur-xl',
                'border border-white/20 dark:border-white/10',
                bgStyles[variant],
                hoverLift && 'transition-shadow duration-300',
                onClick && 'cursor-pointer',
                className
            )}
            style={{
                transformStyle: 'preserve-3d',
            }}
            animate={{
                rotateX: tiltStyle.rotateX,
                rotateY: tiltStyle.rotateY,
                y: isHovered && hoverLift ? -8 : 0,
            }}
            transition={{
                type: 'spring',
                stiffness: 400,
                damping: 30,
            }}
            onMouseMove={handleMouseMove}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onClick={onClick}
            whileTap={onClick ? { scale: 0.98 } : undefined}
        >
            {/* Animated gradient border */}
            {animatedBorder && (
                <>
                    <div className={cn(
                        'absolute -inset-[2px] rounded-2xl',
                        'bg-gradient-to-r',
                        borderGradients[glowColor],
                        'opacity-0 group-hover:opacity-100 transition-opacity duration-500',
                        'animate-gradient-border'
                    )}
                        style={{
                            backgroundSize: '200% 200%',
                            animation: 'border-flow 3s linear infinite',
                        }}
                    />
                    <div className="absolute inset-[2px] rounded-[14px] bg-white dark:bg-slate-900" />
                </>
            )}

            {/* Dynamic glow on hover */}
            <motion.div
                className="absolute inset-0 pointer-events-none"
                style={{
                    background: `radial-gradient(circle at ${glowPosition.x}% ${glowPosition.y}%, ${glowColors[glowColor]} 0%, transparent 50%)`,
                }}
                animate={{
                    opacity: isHovered ? 1 : 0,
                }}
                transition={{ duration: 0.3 }}
            />

            {/* Holographic shine effect */}
            <motion.div
                className="absolute inset-0 pointer-events-none"
                style={{
                    background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.4) 45%, rgba(255,255,255,0.4) 50%, transparent 55%)',
                }}
                animate={{
                    x: isHovered ? '100%' : '-100%',
                }}
                transition={{ duration: 0.6, ease: 'easeInOut' }}
            />

            {/* Content */}
            <div className="relative z-10">
                {children}
            </div>

            {/* Outer glow shadow */}
            {isHovered && hoverLift && (
                <motion.div
                    className="absolute -inset-4 rounded-3xl -z-10"
                    style={{
                        background: glowColors[glowColor],
                        filter: 'blur(20px)',
                    }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.3 }}
                    transition={{ duration: 0.3 }}
                />
            )}
        </motion.div>
    );
}
