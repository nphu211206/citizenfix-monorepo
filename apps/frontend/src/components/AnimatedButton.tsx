/******************************************************************************
 * CitizenFix Frontend - Animated Button Component
 * 
 * A stunning button with gradient, ripple effect, and hover animations
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

'use client';

import React, { useState, useRef } from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

// =============================================================================
// TYPES
// =============================================================================

type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'ghost' | 'outline' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

interface AnimatedButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
    children: React.ReactNode;
    variant?: ButtonVariant;
    size?: ButtonSize;
    loading?: boolean;
    icon?: React.ReactNode;
    iconPosition?: 'left' | 'right';
    fullWidth?: boolean;
    ripple?: boolean;
    glow?: boolean;
}

// =============================================================================
// VARIANT STYLES
// =============================================================================

const variantStyles: Record<ButtonVariant, string> = {
    primary: cn(
        'bg-gradient-to-r from-primary-500 via-primary-600 to-primary-700',
        'text-white',
        'shadow-lg shadow-primary-500/30',
        'hover:shadow-xl hover:shadow-primary-500/40',
        'hover:from-primary-600 hover:via-primary-700 hover:to-primary-800'
    ),
    secondary: cn(
        'bg-surface-100 dark:bg-surface-800',
        'text-surface-700 dark:text-surface-200',
        'border border-surface-200 dark:border-surface-700',
        'hover:bg-surface-200 dark:hover:bg-surface-700'
    ),
    accent: cn(
        'bg-gradient-to-r from-accent-500 via-accent-600 to-accent-700',
        'text-white',
        'shadow-lg shadow-accent-500/30',
        'hover:shadow-xl hover:shadow-accent-500/40'
    ),
    ghost: cn(
        'bg-transparent',
        'text-surface-600 dark:text-surface-300',
        'hover:bg-surface-100 dark:hover:bg-surface-800'
    ),
    outline: cn(
        'bg-transparent',
        'border-2 border-primary-500',
        'text-primary-600 dark:text-primary-400',
        'hover:bg-primary-500 hover:text-white'
    ),
    danger: cn(
        'bg-gradient-to-r from-danger-500 to-danger-600',
        'text-white',
        'shadow-lg shadow-danger-500/30',
        'hover:from-danger-600 hover:to-danger-700'
    ),
};

const sizeStyles: Record<ButtonSize, string> = {
    sm: 'px-3 py-1.5 text-sm gap-1.5',
    md: 'px-5 py-2.5 text-sm gap-2',
    lg: 'px-6 py-3 text-base gap-2',
    xl: 'px-8 py-4 text-lg gap-3',
};

const iconSizes: Record<ButtonSize, number> = {
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
};

// =============================================================================
// COMPONENT
// =============================================================================

export default function AnimatedButton({
    children,
    variant = 'primary',
    size = 'md',
    loading = false,
    icon,
    iconPosition = 'left',
    fullWidth = false,
    ripple = true,
    glow = true,
    className,
    disabled,
    onClick,
    ...props
}: AnimatedButtonProps) {
    const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
    const buttonRef = useRef<HTMLButtonElement>(null);

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
        if (ripple && buttonRef.current) {
            const rect = buttonRef.current.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const id = Date.now();

            setRipples((prev) => [...prev, { id, x, y }]);

            setTimeout(() => {
                setRipples((prev) => prev.filter((r) => r.id !== id));
            }, 600);
        }

        onClick?.(e);
    };

    const isDisabled = disabled || loading;

    return (
        <motion.button
            ref={buttonRef}
            className={cn(
                // Base styles
                'relative inline-flex items-center justify-center',
                'font-medium rounded-xl',
                'transition-all duration-300 ease-out',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary-500',
                'disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none',
                'overflow-hidden',

                // Variant styles
                variantStyles[variant],

                // Size styles
                sizeStyles[size],

                // Full width
                fullWidth && 'w-full',

                // Glow effect for primary/accent
                glow && (variant === 'primary' || variant === 'accent') && 'hover:animate-pulse-glow',

                className
            )}
            disabled={isDisabled}
            onClick={handleClick}
            whileHover={{ scale: isDisabled ? 1 : 1.02, y: isDisabled ? 0 : -2 }}
            whileTap={{ scale: isDisabled ? 1 : 0.98 }}
            transition={{ type: 'spring', stiffness: 400, damping: 17 }}
            {...props}
        >
            {/* Ripple Effects */}
            {ripples.map((r) => (
                <span
                    key={r.id}
                    className="absolute rounded-full bg-white/30 animate-ripple pointer-events-none"
                    style={{
                        left: r.x,
                        top: r.y,
                        width: 10,
                        height: 10,
                        transform: 'translate(-50%, -50%)',
                    }}
                />
            ))}

            {/* Shimmer Effect on Hover */}
            <span className="absolute inset-0 overflow-hidden rounded-xl">
                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-shimmer" />
            </span>

            {/* Content */}
            <span className="relative flex items-center gap-2">
                {/* Loading Spinner */}
                {loading && (
                    <Loader2 className="animate-spin" size={iconSizes[size]} />
                )}

                {/* Left Icon */}
                {!loading && icon && iconPosition === 'left' && (
                    <span className="flex-shrink-0">{icon}</span>
                )}

                {/* Text */}
                <span>{children}</span>

                {/* Right Icon */}
                {!loading && icon && iconPosition === 'right' && (
                    <span className="flex-shrink-0">{icon}</span>
                )}
            </span>
        </motion.button>
    );
}
