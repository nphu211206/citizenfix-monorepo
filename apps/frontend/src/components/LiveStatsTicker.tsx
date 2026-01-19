import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, TrendingDown, Activity, Zap, AlertTriangle, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TickerItem {
    id: string;
    type: 'success' | 'warning' | 'info' | 'critical';
    message: string;
    value?: string;
    trend?: 'up' | 'down';
}

export default function LiveStatsTicker() {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [items] = useState<TickerItem[]>([
        { id: '1', type: 'success', message: 'Báo cáo #12847 đã hoàn thành', value: '2.1h', trend: 'down' },
        { id: '2', type: 'info', message: 'Công dân mới đăng ký', value: '+23', trend: 'up' },
        { id: '3', type: 'warning', message: 'Quận 7 - Cảnh báo ngập nước', value: '85%' },
        { id: '4', type: 'success', message: 'Tỷ lệ xử lý hôm nay', value: '94%', trend: 'up' },
        { id: '5', type: 'critical', message: 'Sự cố mới từ Quận 1', value: 'KHẨN CẤP' },
        { id: '6', type: 'info', message: 'Thời gian phản hồi TB', value: '1.8h', trend: 'down' },
    ]);

    // Auto-rotate items
    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % items.length);
        }, 4000);
        return () => clearInterval(interval);
    }, [items.length]);

    const getIcon = (type: string) => {
        switch (type) {
            case 'success': return <CheckCircle className="w-4 h-4" />;
            case 'warning': return <AlertTriangle className="w-4 h-4" />;
            case 'critical': return <Zap className="w-4 h-4" />;
            default: return <Activity className="w-4 h-4" />;
        }
    };

    const getColor = (type: string) => {
        switch (type) {
            case 'success': return 'text-green-500 bg-green-500/10';
            case 'warning': return 'text-yellow-500 bg-yellow-500/10';
            case 'critical': return 'text-red-500 bg-red-500/10 animate-pulse';
            default: return 'text-blue-500 bg-blue-500/10';
        }
    };

    return (
        <div className="relative h-12 overflow-hidden bg-gradient-to-r from-slate-100 via-white to-slate-100 dark:from-slate-800 dark:via-slate-900 dark:to-slate-800 rounded-2xl border border-slate-200/50 dark:border-slate-700/50 shadow-inner">
            {/* Glow effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-purple-500/5 to-blue-500/5 animate-pulse" />

            {/* Live indicator */}
            <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-2 z-10">
                <span className="flex h-2 w-2">
                    <span className="animate-ping absolute h-2 w-2 rounded-full bg-red-500 opacity-75" />
                    <span className="h-2 w-2 rounded-full bg-red-500" />
                </span>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">LIVE</span>
            </div>

            {/* Ticker content */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentIndex}
                    initial={{ y: 40, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -40, opacity: 0 }}
                    transition={{ duration: 0.4, ease: 'easeInOut' }}
                    className="absolute inset-0 flex items-center justify-center gap-4 px-20"
                >
                    <div className={cn("p-2 rounded-lg", getColor(items[currentIndex].type))}>
                        {getIcon(items[currentIndex].type)}
                    </div>
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        {items[currentIndex].message}
                    </span>
                    {items[currentIndex].value && (
                        <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-900 dark:bg-white dark:text-slate-900 text-white rounded-lg text-sm font-bold">
                            {items[currentIndex].value}
                            {items[currentIndex].trend === 'up' && <TrendingUp className="w-3 h-3 text-green-400" />}
                            {items[currentIndex].trend === 'down' && <TrendingDown className="w-3 h-3 text-green-400" />}
                        </div>
                    )}
                </motion.div>
            </AnimatePresence>

            {/* Navigation dots */}
            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex gap-1">
                {items.map((_, i) => (
                    <button
                        key={i}
                        onClick={() => setCurrentIndex(i)}
                        className={cn(
                            "w-1.5 h-1.5 rounded-full transition-all",
                            i === currentIndex ? "w-4 bg-blue-500" : "bg-slate-300 dark:bg-slate-600"
                        )}
                    />
                ))}
            </div>
        </div>
    );
}
