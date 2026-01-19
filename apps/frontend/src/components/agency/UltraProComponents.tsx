// Agency ULTRA PRO MASTER - Explosive Visual Components
import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from 'framer-motion';
import {
    Sparkles, Zap, Crown, Trophy, Star, Flame, Award, Target,
    Activity, Brain, Rocket, Gem, Heart, Sun, Moon,
    Cpu, Wifi, Radio, Gauge, Timer, TrendingUp, ArrowUpRight,
    ChevronRight, Eye, Users, CheckCircle, Clock, AlertTriangle,
    BarChart3, PieChart, MapPin, Building2, FileText, Bell,
    MessageSquare, Send, Mic, Command, Search, Settings, Volume2
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ========== FLOATING PARTICLES BACKGROUND ==========
export function FloatingParticles() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resize();
        window.addEventListener('resize', resize);

        interface Particle {
            x: number;
            y: number;
            size: number;
            speedX: number;
            speedY: number;
            hue: number;
            alpha: number;
            pulse: number;
        }

        const particles: Particle[] = [];
        for (let i = 0; i < 60; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                size: Math.random() * 3 + 1,
                speedX: (Math.random() - 0.5) * 0.8,
                speedY: (Math.random() - 0.5) * 0.8,
                hue: Math.random() * 60 + 180, // Cyan to blue range
                alpha: Math.random() * 0.5 + 0.2,
                pulse: Math.random() * Math.PI * 2
            });
        }

        let animationId: number;
        const animate = () => {
            ctx.fillStyle = 'rgba(15, 23, 42, 0.05)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            particles.forEach((p, i) => {
                p.x += p.speedX;
                p.y += p.speedY;
                p.pulse += 0.02;

                if (p.x < 0) p.x = canvas.width;
                if (p.x > canvas.width) p.x = 0;
                if (p.y < 0) p.y = canvas.height;
                if (p.y > canvas.height) p.y = 0;

                const pulseSize = p.size + Math.sin(p.pulse) * 1;
                const pulseAlpha = p.alpha + Math.sin(p.pulse) * 0.2;

                // Glow effect
                const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, pulseSize * 4);
                gradient.addColorStop(0, `hsla(${p.hue}, 100%, 70%, ${pulseAlpha})`);
                gradient.addColorStop(0.5, `hsla(${p.hue}, 100%, 50%, ${pulseAlpha * 0.3})`);
                gradient.addColorStop(1, 'transparent');

                ctx.beginPath();
                ctx.arc(p.x, p.y, pulseSize * 4, 0, Math.PI * 2);
                ctx.fillStyle = gradient;
                ctx.fill();

                // Draw connections
                particles.slice(i + 1).forEach(p2 => {
                    const dx = p.x - p2.x;
                    const dy = p.y - p2.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < 150) {
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(p2.x, p2.y);
                        ctx.strokeStyle = `hsla(${p.hue}, 100%, 60%, ${(1 - dist / 150) * 0.2})`;
                        ctx.lineWidth = 0.5;
                        ctx.stroke();
                    }
                });
            });

            animationId = requestAnimationFrame(animate);
        };

        animate();

        return () => {
            window.removeEventListener('resize', resize);
            cancelAnimationFrame(animationId);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 pointer-events-none z-0"
            style={{ opacity: 0.6 }}
        />
    );
}

// ========== NEON GLOW STAT CARD ==========
interface NeonStatCardProps {
    title: string;
    value: number | string;
    icon: React.ReactNode;
    color: 'cyan' | 'purple' | 'pink' | 'orange' | 'green' | 'blue';
    trend?: number;
    subtitle?: string;
    pulse?: boolean;
}

export function NeonStatCard({ title, value, icon, color, trend, subtitle, pulse }: NeonStatCardProps) {
    const [displayValue, setDisplayValue] = useState(0);
    const [isHovered, setIsHovered] = useState(false);

    useEffect(() => {
        if (typeof value === 'number') {
            const duration = 1500;
            const steps = 60;
            const increment = value / steps;
            let current = 0;
            const timer = setInterval(() => {
                current += increment;
                if (current >= value) {
                    setDisplayValue(value);
                    clearInterval(timer);
                } else {
                    setDisplayValue(Math.floor(current));
                }
            }, duration / steps);
            return () => clearInterval(timer);
        }
    }, [value]);

    const colorConfig = {
        cyan: {
            gradient: 'from-cyan-400 via-cyan-500 to-blue-600',
            glow: 'shadow-cyan-500/50',
            bg: 'from-cyan-950/80 to-slate-900/90',
            text: 'text-cyan-400',
            border: 'border-cyan-500/30',
            neon: '#22d3ee'
        },
        purple: {
            gradient: 'from-purple-400 via-purple-500 to-indigo-600',
            glow: 'shadow-purple-500/50',
            bg: 'from-purple-950/80 to-slate-900/90',
            text: 'text-purple-400',
            border: 'border-purple-500/30',
            neon: '#a855f7'
        },
        pink: {
            gradient: 'from-pink-400 via-pink-500 to-rose-600',
            glow: 'shadow-pink-500/50',
            bg: 'from-pink-950/80 to-slate-900/90',
            text: 'text-pink-400',
            border: 'border-pink-500/30',
            neon: '#ec4899'
        },
        orange: {
            gradient: 'from-orange-400 via-orange-500 to-amber-600',
            glow: 'shadow-orange-500/50',
            bg: 'from-orange-950/80 to-slate-900/90',
            text: 'text-orange-400',
            border: 'border-orange-500/30',
            neon: '#f97316'
        },
        green: {
            gradient: 'from-green-400 via-emerald-500 to-teal-600',
            glow: 'shadow-emerald-500/50',
            bg: 'from-emerald-950/80 to-slate-900/90',
            text: 'text-emerald-400',
            border: 'border-emerald-500/30',
            neon: '#10b981'
        },
        blue: {
            gradient: 'from-blue-400 via-blue-500 to-indigo-600',
            glow: 'shadow-blue-500/50',
            bg: 'from-blue-950/80 to-slate-900/90',
            text: 'text-blue-400',
            border: 'border-blue-500/30',
            neon: '#3b82f6'
        }
    };

    const config = colorConfig[color];

    return (
        <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            whileHover={{ scale: 1.02, y: -5 }}
            onHoverStart={() => setIsHovered(true)}
            onHoverEnd={() => setIsHovered(false)}
            className="relative group"
        >
            {/* Neon glow background */}
            <div
                className={cn(
                    "absolute -inset-0.5 rounded-3xl opacity-70 blur-xl transition-all duration-500",
                    `bg-gradient-to-r ${config.gradient}`,
                    isHovered ? "opacity-100 blur-2xl" : ""
                )}
            />

            {/* Card content */}
            <div className={cn(
                "relative bg-gradient-to-br rounded-3xl p-5 backdrop-blur-xl border overflow-hidden",
                config.bg,
                config.border
            )}>
                {/* Animated background pattern */}
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute inset-0" style={{
                        backgroundImage: `radial-gradient(circle at 50% 50%, ${config.neon}22 0%, transparent 50%)`,
                        animation: 'pulse 3s ease-in-out infinite'
                    }} />
                </div>

                {/* Icon with glow */}
                <div className="flex items-center justify-between mb-4">
                    <motion.div
                        animate={pulse ? { scale: [1, 1.1, 1] } : {}}
                        transition={{ duration: 2, repeat: Infinity }}
                        className={cn(
                            "w-14 h-14 rounded-2xl flex items-center justify-center",
                            `bg-gradient-to-br ${config.gradient}`,
                            `shadow-lg ${config.glow}`
                        )}
                        style={{
                            boxShadow: isHovered ? `0 0 30px ${config.neon}80` : `0 0 15px ${config.neon}40`
                        }}
                    >
                        <div className="text-white">{icon}</div>
                    </motion.div>
                    {trend !== undefined && (
                        <motion.div
                            initial={{ opacity: 0, x: 10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className={cn(
                                "flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-bold",
                                trend >= 0
                                    ? "bg-emerald-500/20 text-emerald-400"
                                    : "bg-red-500/20 text-red-400"
                            )}
                        >
                            <TrendingUp className={cn("w-4 h-4", trend < 0 && "rotate-180")} />
                            {trend >= 0 ? '+' : ''}{trend}%
                        </motion.div>
                    )}
                </div>

                {/* Value with neon effect */}
                <div className="relative">
                    <motion.div
                        key={displayValue}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={cn(
                            "text-5xl font-black tracking-tight mb-1",
                            config.text
                        )}
                        style={{
                            textShadow: `0 0 20px ${config.neon}80, 0 0 40px ${config.neon}40`
                        }}
                    >
                        {typeof value === 'number' ? displayValue.toLocaleString() : value}
                    </motion.div>
                </div>

                <p className="text-white/60 font-medium">{title}</p>
                {subtitle && (
                    <p className={cn("text-sm mt-1", config.text)}>{subtitle}</p>
                )}

                {/* Corner decoration */}
                <div
                    className="absolute top-0 right-0 w-32 h-32 opacity-20"
                    style={{
                        background: `radial-gradient(circle at 100% 0%, ${config.neon}40 0%, transparent 70%)`
                    }}
                />
            </div>
        </motion.div>
    );
}

// ========== 3D HOLOGRAPHIC PERFORMANCE RING ==========
interface HoloRingProps {
    value: number;
    label: string;
    color: 'cyan' | 'purple' | 'pink' | 'orange' | 'green';
    size?: 'sm' | 'md' | 'lg';
    showValue?: boolean;
}

export function HoloRing({ value, label, color, size = 'md', showValue = true }: HoloRingProps) {
    const [animatedValue, setAnimatedValue] = useState(0);
    const [isHovered, setIsHovered] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setAnimatedValue(value), 100);
        return () => clearTimeout(timer);
    }, [value]);

    const sizeConfig = {
        sm: { ring: 80, stroke: 6, text: 'text-lg' },
        md: { ring: 100, stroke: 8, text: 'text-2xl' },
        lg: { ring: 120, stroke: 10, text: 'text-3xl' }
    };

    const colorConfig = {
        cyan: { stroke: '#22d3ee', glow: 'drop-shadow-[0_0_15px_rgba(34,211,238,0.7)]' },
        purple: { stroke: '#a855f7', glow: 'drop-shadow-[0_0_15px_rgba(168,85,247,0.7)]' },
        pink: { stroke: '#ec4899', glow: 'drop-shadow-[0_0_15px_rgba(236,72,153,0.7)]' },
        orange: { stroke: '#f97316', glow: 'drop-shadow-[0_0_15px_rgba(249,115,22,0.7)]' },
        green: { stroke: '#10b981', glow: 'drop-shadow-[0_0_15px_rgba(16,185,129,0.7)]' }
    };

    const { ring, stroke, text } = sizeConfig[size];
    const { stroke: strokeColor, glow } = colorConfig[color];
    const radius = (ring - stroke) / 2;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (animatedValue / 100) * circumference;

    return (
        <motion.div
            className="relative flex flex-col items-center"
            whileHover={{ scale: 1.1 }}
            onHoverStart={() => setIsHovered(true)}
            onHoverEnd={() => setIsHovered(false)}
        >
            {/* 3D perspective container */}
            <motion.div
                className="relative"
                style={{ perspective: '500px' }}
                animate={isHovered ? { rotateY: 15, rotateX: -10 } : { rotateY: 0, rotateX: 0 }}
                transition={{ type: 'spring', stiffness: 300 }}
            >
                <svg width={ring} height={ring} className={cn("transform -rotate-90", glow)}>
                    {/* Background ring */}
                    <circle
                        cx={ring / 2}
                        cy={ring / 2}
                        r={radius}
                        fill="none"
                        stroke="rgba(255,255,255,0.1)"
                        strokeWidth={stroke}
                    />
                    {/* Animated ring */}
                    <motion.circle
                        cx={ring / 2}
                        cy={ring / 2}
                        r={radius}
                        fill="none"
                        stroke={strokeColor}
                        strokeWidth={stroke}
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        initial={{ strokeDashoffset: circumference }}
                        animate={{ strokeDashoffset }}
                        transition={{ duration: 1.5, ease: 'easeOut' }}
                        style={{
                            filter: `drop-shadow(0 0 10px ${strokeColor})`
                        }}
                    />
                    {/* Glowing dot at end */}
                    <motion.circle
                        cx={ring / 2 + radius * Math.cos((animatedValue / 100) * 2 * Math.PI - Math.PI / 2)}
                        cy={ring / 2 + radius * Math.sin((animatedValue / 100) * 2 * Math.PI - Math.PI / 2)}
                        r={stroke / 2 + 2}
                        fill={strokeColor}
                        initial={{ scale: 0 }}
                        animate={{ scale: [1, 1.3, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        style={{
                            filter: `drop-shadow(0 0 8px ${strokeColor})`
                        }}
                    />
                </svg>

                {/* Center value */}
                {showValue && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center rotate-0">
                        <motion.span
                            key={animatedValue}
                            initial={{ scale: 0.5, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className={cn("font-black text-white", text)}
                            style={{ textShadow: `0 0 20px ${strokeColor}` }}
                        >
                            {Math.round(animatedValue)}%
                        </motion.span>
                    </div>
                )}
            </motion.div>

            {/* Label */}
            <span className="mt-2 text-sm font-semibold text-white/70">{label}</span>
        </motion.div>
    );
}

// ========== LIVE PULSE INDICATOR ==========
export function LivePulse({ label, isLive = true }: { label?: string; isLive?: boolean }) {
    return (
        <div className="flex items-center gap-2">
            <div className="relative">
                <motion.div
                    className={cn(
                        "w-3 h-3 rounded-full",
                        isLive ? "bg-red-500" : "bg-slate-500"
                    )}
                    animate={isLive ? {
                        scale: [1, 1.2, 1],
                        boxShadow: [
                            '0 0 0 0 rgba(239, 68, 68, 0.7)',
                            '0 0 0 10px rgba(239, 68, 68, 0)',
                            '0 0 0 0 rgba(239, 68, 68, 0)'
                        ]
                    } : {}}
                    transition={{ duration: 1.5, repeat: Infinity }}
                />
                {isLive && (
                    <motion.div
                        className="absolute inset-0 rounded-full bg-red-500"
                        animate={{ scale: [1, 2], opacity: [0.5, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                    />
                )}
            </div>
            {label && (
                <span className={cn(
                    "text-xs font-bold uppercase tracking-wider",
                    isLive ? "text-red-400" : "text-slate-400"
                )}>
                    {label}
                </span>
            )}
        </div>
    );
}

// ========== AURORA BACKGROUND ==========
export function AuroraBackground() {
    return (
        <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
            <motion.div
                className="absolute -top-1/2 -left-1/2 w-full h-full"
                animate={{
                    background: [
                        'radial-gradient(ellipse at 0% 0%, rgba(34,211,238,0.15) 0%, transparent 50%)',
                        'radial-gradient(ellipse at 100% 0%, rgba(168,85,247,0.15) 0%, transparent 50%)',
                        'radial-gradient(ellipse at 100% 100%, rgba(236,72,153,0.15) 0%, transparent 50%)',
                        'radial-gradient(ellipse at 0% 100%, rgba(34,211,238,0.15) 0%, transparent 50%)',
                        'radial-gradient(ellipse at 0% 0%, rgba(34,211,238,0.15) 0%, transparent 50%)'
                    ]
                }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                style={{ width: '200%', height: '200%' }}
            />
            <motion.div
                className="absolute top-0 right-0 w-[60%] h-[60%]"
                animate={{
                    background: [
                        'radial-gradient(ellipse at 100% 0%, rgba(99,102,241,0.1) 0%, transparent 60%)',
                        'radial-gradient(ellipse at 50% 50%, rgba(168,85,247,0.1) 0%, transparent 60%)',
                        'radial-gradient(ellipse at 100% 100%, rgba(99,102,241,0.1) 0%, transparent 60%)',
                        'radial-gradient(ellipse at 100% 0%, rgba(99,102,241,0.1) 0%, transparent 60%)'
                    ]
                }}
                transition={{ duration: 15, repeat: Infinity, ease: 'linear', delay: 2 }}
            />
        </div>
    );
}

// ========== FLOATING ACTION BUTTON ==========
interface FloatingActionProps {
    icon: React.ReactNode;
    label: string;
    onClick: () => void;
    color?: 'cyan' | 'purple' | 'pink';
}

export function FloatingAction({ icon, label, onClick, color = 'cyan' }: FloatingActionProps) {
    const [isOpen, setIsOpen] = useState(false);

    const colorConfig = {
        cyan: 'from-cyan-500 to-blue-600',
        purple: 'from-purple-500 to-indigo-600',
        pink: 'from-pink-500 to-rose-600'
    };

    return (
        <motion.button
            onClick={onClick}
            onHoverStart={() => setIsOpen(true)}
            onHoverEnd={() => setIsOpen(false)}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className={cn(
                "fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-4 rounded-2xl text-white font-bold shadow-2xl",
                `bg-gradient-to-r ${colorConfig[color]}`
            )}
            style={{
                boxShadow: `0 10px 40px rgba(0,0,0,0.3), 0 0 30px rgba(34,211,238,0.4)`
            }}
        >
            <motion.div
                animate={{ rotate: isOpen ? 45 : 0 }}
                transition={{ type: 'spring', stiffness: 300 }}
            >
                {icon}
            </motion.div>
            <AnimatePresence>
                {isOpen && (
                    <motion.span
                        initial={{ width: 0, opacity: 0 }}
                        animate={{ width: 'auto', opacity: 1 }}
                        exit={{ width: 0, opacity: 0 }}
                        className="overflow-hidden whitespace-nowrap"
                    >
                        {label}
                    </motion.span>
                )}
            </AnimatePresence>
        </motion.button>
    );
}

// ========== GLOWING BORDER CARD ==========
interface GlowCardProps {
    children: React.ReactNode;
    className?: string;
    color?: 'cyan' | 'purple' | 'mixed';
}

export function GlowCard({ children, className, color = 'cyan' }: GlowCardProps) {
    const colorConfig = {
        cyan: 'from-cyan-500 via-blue-500 to-cyan-500',
        purple: 'from-purple-500 via-pink-500 to-purple-500',
        mixed: 'from-cyan-500 via-purple-500 to-pink-500'
    };

    return (
        <div className={cn("relative group", className)}>
            {/* Animated border */}
            <motion.div
                className={cn(
                    "absolute -inset-[1px] rounded-2xl bg-gradient-to-r opacity-50 blur-sm group-hover:opacity-100 group-hover:blur-md transition-all duration-500",
                    colorConfig[color]
                )}
                animate={{
                    backgroundPosition: ['0% 50%', '100% 50%', '0% 50%']
                }}
                transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}
                style={{ backgroundSize: '200% 200%' }}
            />
            {/* Content */}
            <div className="relative bg-slate-900/95 backdrop-blur-xl rounded-2xl overflow-hidden">
                {children}
            </div>
        </div>
    );
}

// ========== TYPING EFFECT ==========
export function TypingEffect({ text, className }: { text: string; className?: string }) {
    const [displayText, setDisplayText] = useState('');
    const [cursorVisible, setCursorVisible] = useState(true);

    useEffect(() => {
        let index = 0;
        const timer = setInterval(() => {
            if (index <= text.length) {
                setDisplayText(text.slice(0, index));
                index++;
            } else {
                clearInterval(timer);
            }
        }, 50);

        const cursorTimer = setInterval(() => {
            setCursorVisible(v => !v);
        }, 500);

        return () => {
            clearInterval(timer);
            clearInterval(cursorTimer);
        };
    }, [text]);

    return (
        <span className={className}>
            {displayText}
            <span className={cn("inline-block w-0.5 h-5 bg-cyan-400 ml-1", cursorVisible ? "opacity-100" : "opacity-0")} />
        </span>
    );
}

// ========== MORPHING NUMBER ==========
export function MorphingNumber({ value, className }: { value: number; className?: string }) {
    const [display, setDisplay] = useState(0);

    useEffect(() => {
        const duration = 2000;
        const steps = 60;
        const increment = value / steps;
        let current = 0;
        let step = 0;

        const timer = setInterval(() => {
            step++;
            current = Math.min(value, Math.floor(step * increment));
            setDisplay(current);

            if (step >= steps) {
                setDisplay(value);
                clearInterval(timer);
            }
        }, duration / steps);

        return () => clearInterval(timer);
    }, [value]);

    return (
        <motion.span
            key={display}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={className}
        >
            {display.toLocaleString()}
        </motion.span>
    );
}

// ========== WAVE ANIMATION ==========
export function WaveAnimation({ color = 'cyan' }: { color?: 'cyan' | 'purple' | 'pink' }) {
    const colors = {
        cyan: ['#22d3ee', '#06b6d4', '#0891b2'],
        purple: ['#a855f7', '#9333ea', '#7e22ce'],
        pink: ['#ec4899', '#db2777', '#be185d']
    };

    return (
        <div className="absolute bottom-0 left-0 right-0 h-24 overflow-hidden opacity-30">
            {colors[color].map((c, i) => (
                <motion.div
                    key={i}
                    className="absolute bottom-0 left-0 w-[200%] h-24"
                    style={{
                        background: `linear-gradient(90deg, transparent 0%, ${c} 25%, ${c} 75%, transparent 100%)`,
                        transform: 'translateX(-50%)'
                    }}
                    animate={{
                        x: ['0%', '50%']
                    }}
                    transition={{
                        duration: 3 + i,
                        repeat: Infinity,
                        ease: 'linear',
                        delay: i * 0.5
                    }}
                />
            ))}
        </div>
    );
}

// ========== SPARKLE EFFECT ==========
export function SparkleEffect({ children }: { children: React.ReactNode }) {
    const [sparkles, setSparkles] = useState<{ id: number; x: number; y: number; size: number }[]>([]);

    useEffect(() => {
        const interval = setInterval(() => {
            const sparkle = {
                id: Date.now(),
                x: Math.random() * 100,
                y: Math.random() * 100,
                size: Math.random() * 10 + 5
            };
            setSparkles(prev => [...prev.slice(-10), sparkle]);
        }, 300);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="relative inline-block">
            {children}
            {sparkles.map(sparkle => (
                <motion.div
                    key={sparkle.id}
                    initial={{ opacity: 1, scale: 0 }}
                    animate={{ opacity: 0, scale: 1 }}
                    transition={{ duration: 0.8 }}
                    className="absolute pointer-events-none"
                    style={{
                        left: `${sparkle.x}%`,
                        top: `${sparkle.y}%`,
                        width: sparkle.size,
                        height: sparkle.size
                    }}
                >
                    <Sparkles className="w-full h-full text-yellow-400" />
                </motion.div>
            ))}
        </div>
    );
}

// ========== GLASS MORPHISM HEADER ==========
export function GlassMorphHeader({
    title,
    subtitle,
    icon,
    rightContent
}: {
    title: string;
    subtitle?: string;
    icon?: React.ReactNode;
    rightContent?: React.ReactNode;
}) {
    return (
        <div className="relative overflow-hidden">
            {/* Glow effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-purple-500/10 to-pink-500/10" />

            <div className="relative px-6 py-5 flex items-center justify-between backdrop-blur-xl border-b border-white/10">
                <div className="flex items-center gap-4">
                    {icon && (
                        <motion.div
                            animate={{ rotate: [0, 5, -5, 0] }}
                            transition={{ duration: 4, repeat: Infinity }}
                            className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-500 via-blue-600 to-indigo-700 flex items-center justify-center text-white shadow-lg shadow-blue-500/30"
                        >
                            {icon}
                        </motion.div>
                    )}
                    <div>
                        <h1 className="text-2xl font-black bg-gradient-to-r from-white via-cyan-200 to-white bg-clip-text text-transparent">
                            {title}
                        </h1>
                        {subtitle && (
                            <p className="text-white/50 text-sm">{subtitle}</p>
                        )}
                    </div>
                </div>
                {rightContent}
            </div>
        </div>
    );
}
