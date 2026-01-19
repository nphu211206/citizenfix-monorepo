import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, Clock, Activity, CheckCircle, TrendingUp, Sparkles, ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HolographicStatCardProps {
    title: string;
    value: number | string;
    icon: React.ReactNode;
    color: 'blue' | 'orange' | 'purple' | 'green';
    trend?: number;
    subtitle?: string;
    animate?: boolean;
}

const colorMap = {
    blue: {
        gradient: 'from-blue-500 via-blue-600 to-indigo-600',
        glow: 'shadow-blue-500/50',
        bg: 'bg-blue-500/10',
        text: 'text-blue-500',
        border: 'border-blue-500/30',
    },
    orange: {
        gradient: 'from-orange-500 via-orange-600 to-red-500',
        glow: 'shadow-orange-500/50',
        bg: 'bg-orange-500/10',
        text: 'text-orange-500',
        border: 'border-orange-500/30',
    },
    purple: {
        gradient: 'from-purple-500 via-purple-600 to-pink-500',
        glow: 'shadow-purple-500/50',
        bg: 'bg-purple-500/10',
        text: 'text-purple-500',
        border: 'border-purple-500/30',
    },
    green: {
        gradient: 'from-green-500 via-emerald-600 to-teal-500',
        glow: 'shadow-green-500/50',
        bg: 'bg-green-500/10',
        text: 'text-green-500',
        border: 'border-green-500/30',
    },
};

export default function HolographicStatCard({
    title,
    value,
    icon,
    color,
    trend,
    subtitle,
    animate = true,
}: HolographicStatCardProps) {
    const [displayValue, setDisplayValue] = useState<number | string>(typeof value === 'number' ? 0 : value);
    const [isMounted, setIsMounted] = useState(false);
    const colors = colorMap[color];

    // Ensure client-side only rendering for animations
    useEffect(() => {
        setIsMounted(true);
    }, []);

    // Animate number counting - only on client
    useEffect(() => {
        if (!isMounted) return;

        if (!animate || typeof value !== 'number') {
            setDisplayValue(value);
            return;
        }

        let start = 0;
        const end = value;
        const duration = 1500;
        const startTime = Date.now();

        const timer = setInterval(() => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeOut = 1 - Math.pow(1 - progress, 3);
            setDisplayValue(Math.floor(start + (end - start) * easeOut));

            if (progress === 1) clearInterval(timer);
        }, 16);

        return () => clearInterval(timer);
    }, [value, animate, isMounted]);

    // Format number safely and consistently (avoid hydration mismatch)
    const formatNum = (n: number) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    const formattedValue = typeof displayValue === 'number'
        ? formatNum(displayValue)
        : displayValue;


    return (
        <motion.div
            initial={{ opacity: 0, y: 20, rotateX: -15 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            whileHover={{
                y: -8,
                rotateX: 5,
                rotateY: 5,
                transition: { duration: 0.3 }
            }}
            className="relative group perspective-1000"
            style={{ transformStyle: 'preserve-3d' }}
        >
            {/* Holographic glow effect */}
            <div className={cn(
                "absolute -inset-1 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl",
                `bg-gradient-to-r ${colors.gradient}`
            )} />

            {/* Card */}
            <div className={cn(
                "relative bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-3xl p-6 border-2 overflow-hidden transition-all duration-300",
                colors.border,
                "group-hover:border-opacity-100 shadow-xl",
                `group-hover:shadow-2xl group-hover:${colors.glow}`
            )}>
                {/* Holographic shine */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                </div>

                {/* Decorative corner */}
                <div className={cn(
                    "absolute top-0 right-0 w-24 h-24 rounded-full -mr-12 -mt-12 opacity-10 group-hover:opacity-20 transition-opacity",
                    `bg-gradient-to-br ${colors.gradient}`
                )} />

                {/* Content */}
                <div className="relative z-10">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-[0.2em] mb-3">
                                {title}
                            </p>
                            <div className="flex items-end gap-3">
                                <h3 className={cn(
                                    "text-5xl font-black tracking-tight",
                                    "bg-gradient-to-r bg-clip-text text-transparent",
                                    colors.gradient
                                )}>
                                    {formattedValue}
                                </h3>
                                {trend && (
                                    <div className="flex items-center gap-1 px-2 py-1 bg-green-100 dark:bg-green-900/30 rounded-lg text-green-600 text-xs font-bold mb-2">
                                        <ArrowUpRight className="w-3 h-3" />
                                        {trend}%
                                    </div>
                                )}
                            </div>
                            {subtitle && (
                                <p className="text-slate-400 text-sm mt-2">{subtitle}</p>
                            )}
                        </div>

                        {/* Icon with glow */}
                        <div className={cn(
                            "p-4 rounded-2xl shadow-lg transition-transform duration-300 group-hover:scale-110",
                            colors.bg,
                            `bg-gradient-to-br ${colors.gradient} text-white`
                        )}>
                            <div className="w-7 h-7">{icon}</div>
                        </div>
                    </div>

                    {/* Progress bar */}
                    <div className="mt-5 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(100, (typeof displayValue === 'number' ? displayValue : 0) / 100 * 100)}%` }}
                            transition={{ duration: 1.5, ease: 'easeOut' }}
                            className={cn("h-full rounded-full", `bg-gradient-to-r ${colors.gradient}`)}
                        />
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
