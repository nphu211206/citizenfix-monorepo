// Agency Portal Components - PRO MASTER Edition
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';
import {
    ArrowUpRight, Zap, AlertTriangle, Clock, CheckCircle, MapPin,
    FileText, Eye, BarChart3, Timer, Star, TrendingUp
} from 'lucide-react';

// Animation variants
export const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
export const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

// Holographic Stat Card
export const AgencyStatCard = ({ title, value, icon, color, trend, subtitle }: any) => {
    const [displayValue, setDisplayValue] = useState(0);
    const [mounted, setMounted] = useState(false);

    useEffect(() => { setMounted(true); }, []);
    useEffect(() => {
        if (!mounted) return;
        const end = typeof value === 'number' ? value : 0;
        const duration = 1200;
        const startTime = Date.now();
        const timer = setInterval(() => {
            const progress = Math.min((Date.now() - startTime) / duration, 1);
            setDisplayValue(Math.floor(end * (1 - Math.pow(1 - progress, 3))));
            if (progress === 1) clearInterval(timer);
        }, 16);
        return () => clearInterval(timer);
    }, [value, mounted]);

    const gradients: any = {
        blue: 'from-blue-500 to-indigo-600',
        orange: 'from-orange-500 to-red-500',
        purple: 'from-purple-500 to-pink-600',
        green: 'from-green-500 to-emerald-600',
        cyan: 'from-cyan-500 to-blue-600',
    };

    return (
        <motion.div variants={item} whileHover={{ y: -5, scale: 1.02 }} className="relative group">
            <div className={cn(
                "absolute -inset-0.5 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl",
                `bg-gradient-to-r ${gradients[color]}`
            )} />
            <div className="relative bg-white dark:bg-slate-900/95 backdrop-blur-xl rounded-3xl p-6 border border-slate-200 dark:border-slate-700/50 shadow-xl overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br opacity-10 rounded-full -mr-16 -mt-16" />
                <div className="flex justify-between items-start">
                    <div>
                        <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-2">{title}</p>
                        <h3 className={cn("text-4xl font-black bg-gradient-to-r bg-clip-text text-transparent", gradients[color])}>
                            {displayValue.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}
                        </h3>
                        {subtitle && <p className="text-slate-400 text-sm mt-1">{subtitle}</p>}
                        {trend !== undefined && (
                            <div className={cn("mt-2 flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-lg w-fit",
                                trend >= 0 ? "text-green-600 bg-green-50" : "text-red-600 bg-red-50"
                            )}>
                                <TrendingUp className={cn("w-3 h-3", trend < 0 && "rotate-180")} />
                                {trend >= 0 ? '+' : ''}{trend}%
                            </div>
                        )}
                    </div>
                    <div className={cn("p-4 rounded-2xl shadow-lg bg-gradient-to-br text-white", gradients[color])}>
                        {icon}
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

// Priority Badge
export const PriorityBadge = ({ priority }: { priority: string }) => {
    const styles: Record<string, string> = {
        critical: 'bg-red-100 text-red-700 border-red-300 animate-pulse',
        high: 'bg-orange-100 text-orange-700 border-orange-300',
        medium: 'bg-yellow-100 text-yellow-700 border-yellow-300',
        low: 'bg-slate-100 text-slate-600 border-slate-300'
    };
    const icons: Record<string, React.ReactNode> = {
        critical: <Zap className="w-3 h-3" />,
        high: <AlertTriangle className="w-3 h-3" />,
        medium: <Clock className="w-3 h-3" />,
        low: <CheckCircle className="w-3 h-3" />
    };
    return (
        <span className={cn("px-2 py-1 rounded-lg text-xs font-bold border flex items-center gap-1", styles[priority] || styles.low)}>
            {icons[priority]} {priority?.toUpperCase()}
        </span>
    );
};

// Status Badge
export const StatusBadge = ({ status }: { status: string }) => {
    const config: Record<string, { bg: string; dot: string; label: string }> = {
        pending: { bg: 'bg-orange-100 text-orange-700', dot: 'bg-orange-500', label: 'Chờ xử lý' },
        confirmed: { bg: 'bg-blue-100 text-blue-700', dot: 'bg-blue-500', label: 'Đã tiếp nhận' },
        in_progress: { bg: 'bg-purple-100 text-purple-700', dot: 'bg-purple-500 animate-pulse', label: 'Đang xử lý' },
        resolved: { bg: 'bg-green-100 text-green-700', dot: 'bg-green-500', label: 'Hoàn thành' },
        rejected: { bg: 'bg-slate-100 text-slate-600', dot: 'bg-slate-400', label: 'Từ chối' }
    };
    const c = config[status] || config.pending;
    return (
        <span className={cn("px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2", c.bg)}>
            <span className={cn("w-2 h-2 rounded-full", c.dot)} />
            {c.label}
        </span>
    );
};

// Performance Ring
export const PerformanceRing = ({ value, max = 100, label, color }: { value: number; max?: number; label: string; color: string }) => {
    const percentage = Math.min(100, (value / max) * 100);
    const radius = 45;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (percentage / 100) * circumference;

    return (
        <div className="flex flex-col items-center">
            <div className="relative w-28 h-28">
                <svg className="w-full h-full -rotate-90">
                    <circle cx="56" cy="56" r={radius} fill="none" stroke="currentColor" strokeWidth="8" className="text-slate-100 dark:text-slate-800" />
                    <motion.circle
                        cx="56" cy="56" r={radius} fill="none" strokeWidth="8" strokeLinecap="round"
                        className={color}
                        initial={{ strokeDashoffset: circumference }}
                        animate={{ strokeDashoffset: offset }}
                        transition={{ duration: 1.5, ease: 'easeOut' }}
                        style={{ strokeDasharray: circumference }}
                    />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-2xl font-black text-slate-900 dark:text-white">{Math.round(percentage)}%</span>
                </div>
            </div>
            <span className="text-sm font-bold text-slate-500 mt-2">{label}</span>
        </div>
    );
};

// Task Card
export const TaskCard = ({ report, onUpdate, onView }: { report: any; onUpdate: () => void; onView: () => void }) => (
    <motion.div
        layout
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 hover:shadow-xl transition-all group"
    >
        <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
                <div className={cn(
                    "w-12 h-12 rounded-xl flex items-center justify-center",
                    report.priority === 'critical' ? "bg-red-100" :
                        report.priority === 'high' ? "bg-orange-100" : "bg-blue-100"
                )}>
                    <FileText className={cn(
                        "w-6 h-6",
                        report.priority === 'critical' ? "text-red-600" :
                            report.priority === 'high' ? "text-orange-600" : "text-blue-600"
                    )} />
                </div>
                <div>
                    <span className="text-xs font-mono text-slate-400 bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded">
                        {report.reportNumber}
                    </span>
                    <h4 className="font-bold text-slate-900 dark:text-white mt-1 line-clamp-1">{report.title}</h4>
                </div>
            </div>
            <PriorityBadge priority={report.priority} />
        </div>

        <p className="text-sm text-slate-500 line-clamp-2 mb-3">{report.description}</p>

        <div className="flex items-center gap-2 text-xs text-slate-400 mb-4">
            <MapPin className="w-3 h-3" />
            <span className="truncate">{report.address}</span>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-700">
            <StatusBadge status={report.status} />
            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={onView} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-500">
                    <Eye className="w-4 h-4" />
                </button>
                <button onClick={onUpdate} className="px-3 py-1.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-xs font-bold rounded-lg shadow-lg shadow-blue-500/30">
                    Cập nhật
                </button>
            </div>
        </div>
    </motion.div>
);

// Mini Chart for Analytics
export const MiniChart = ({ data, color }: { data: number[]; color: string }) => {
    const max = Math.max(...data, 1);
    return (
        <div className="flex items-end gap-1 h-12">
            {data.map((val, i) => (
                <motion.div
                    key={i}
                    initial={{ height: 0 }}
                    animate={{ height: `${(val / max) * 100}%` }}
                    transition={{ delay: i * 0.05 }}
                    className={cn("flex-1 rounded-t", color)}
                />
            ))}
        </div>
    );
};
