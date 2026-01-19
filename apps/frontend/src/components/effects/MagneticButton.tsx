/******************************************************************************
 * CitizenFix - Magnetic Button Component
 * Ultra Pro button that follows cursor with magnetic effect
 *****************************************************************************/

import { useRef, useState, ReactNode, MouseEvent } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface MagneticButtonProps {
    children: ReactNode;
    className?: string;
    onClick?: () => void;
    variant?: 'primary' | 'secondary' | 'accent' | 'ghost' | 'outline';
    size?: 'sm' | 'md' | 'lg' | 'xl';
    magneticStrength?: number;
    glowOnHover?: boolean;
    disabled?: boolean;
}

export default function MagneticButton({
    children,
    className,
    onClick,
    variant = 'primary',
    size = 'md',
    magneticStrength = 0.3,
    glowOnHover = true,
    disabled = false,
}: MagneticButtonProps) {
    const buttonRef = useRef<HTMLButtonElement>(null);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [isHovered, setIsHovered] = useState(false);

    const handleMouseMove = (e: MouseEvent<HTMLButtonElement>) => {
        if (!buttonRef.current || disabled) return;

        const rect = buttonRef.current.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        const deltaX = (e.clientX - centerX) * magneticStrength;
        const deltaY = (e.clientY - centerY) * magneticStrength;

        setPosition({ x: deltaX, y: deltaY });
    };

    const handleMouseLeave = () => {
        setPosition({ x: 0, y: 0 });
        setIsHovered(false);
    };

    const handleMouseEnter = () => {
        setIsHovered(true);
    };

    const variantStyles = {
        primary: cn(
            'bg-gradient-to-r from-primary-500 via-primary-600 to-blue-600',
            'text-white',
            'shadow-lg shadow-primary-500/30',
            glowOnHover && 'hover:shadow-xl hover:shadow-primary-500/50'
        ),
        secondary: cn(
            'bg-surface-100 dark:bg-surface-800',
            'text-surface-700 dark:text-surface-200',
            'border border-surface-200 dark:border-surface-700',
            glowOnHover && 'hover:bg-surface-200 dark:hover:bg-surface-700'
        ),
        accent: cn(
            'bg-gradient-to-r from-accent-500 via-purple-500 to-pink-500',
            'text-white',
            'shadow-lg shadow-accent-500/30',
            glowOnHover && 'hover:shadow-xl hover:shadow-accent-500/50'
        ),
        ghost: cn(
            'bg-transparent',
            'text-surface-600 dark:text-surface-300',
            'hover:bg-surface-100/50 dark:hover:bg-surface-800/50'
        ),
        outline: cn(
            'bg-transparent',
            'border-2 border-primary-500',
            'text-primary-600 dark:text-primary-400',
            'hover:bg-primary-500 hover:text-white'
        ),
    };

    const sizeStyles = {
        sm: 'px-4 py-2 text-sm rounded-lg gap-1.5',
        md: 'px-6 py-3 text-base rounded-xl gap-2',
        lg: 'px-8 py-4 text-lg rounded-2xl gap-2.5',
        xl: 'px-10 py-5 text-xl rounded-2xl gap-3',
    };

    return (
        <motion.button
            ref={buttonRef}
            className={cn(
                'relative inline-flex items-center justify-center font-semibold',
                'transition-all duration-300 ease-out',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                'overflow-hidden',
                variantStyles[variant],
                sizeStyles[size],
                className
            )}
            style={{
                x: position.x,
                y: position.y,
            }}
            animate={{
                x: position.x,
                y: position.y,
                scale: isHovered && !disabled ? 1.02 : 1,
            }}
            transition={{
                type: 'spring',
                stiffness: 300,
                damping: 20,
            }}
            onMouseMove={handleMouseMove}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onClick={onClick}
            disabled={disabled}
            whileTap={{ scale: disabled ? 1 : 0.98 }}
        >
            {/* Shine effect on hover */}
            {isHovered && glowOnHover && (
                <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                    initial={{ x: '-100%' }}
                    animate={{ x: '100%' }}
                    transition={{ duration: 0.6, ease: 'easeInOut' }}
                />
            )}

            {/* Ripple effect background */}
            <motion.div
                className="absolute inset-0 rounded-inherit opacity-0"
                style={{
                    background: 'radial-gradient(circle at center, rgba(255,255,255,0.3) 0%, transparent 70%)',
                }}
                animate={{
                    opacity: isHovered ? 1 : 0,
                    scale: isHovered ? 1.5 : 1,
                }}
                transition={{ duration: 0.3 }}
            />

            {/* Content */}
            <span className="relative z-10 flex items-center gap-2">
                {children}
            </span>
        </motion.button>
    );
}
