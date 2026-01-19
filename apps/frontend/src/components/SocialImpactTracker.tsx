import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    TrendingUp, TrendingDown, DollarSign, Clock, CheckCircle, Users,
    Building2, Leaf, BarChart3, PieChart, ArrowUpRight, ArrowDownRight,
    Sparkles, Target, Zap, Globe, Heart, ShieldCheck
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ImpactMetric {
    id: string;
    label: string;
    value: number;
    unit: string;
    change: number;
    icon: React.ReactNode;
    description: string;
}

interface SocialImpactTrackerProps {
    stats: {
        totalReports: number;
        resolvedReports: number;
    };
}

export default function SocialImpactTracker({ stats }: SocialImpactTrackerProps) {
    const [selectedMetric, setSelectedMetric] = useState<string | null>(null);
    const [timeRange, setTimeRange] = useState<'month' | 'quarter' | 'year'>('month');

    // Calculate impact metrics
    const metrics: ImpactMetric[] = useMemo(() => [
        {
            id: 'lives',
            label: 'Cuộc sống được cải thiện',
            value: Math.floor(stats.resolvedReports * 15.3),
            unit: 'người',
            change: 23,
            icon: <Heart className="w-6 h-6" />,
            description: 'Số người dân được hưởng lợi trực tiếp từ các sự cố đã giải quyết'
        },
        {
            id: 'time',
            label: 'Thời gian tiết kiệm',
            value: Math.floor(stats.resolvedReports * 2.5),
            unit: 'giờ',
            change: 18,
            icon: <Clock className="w-6 h-6" />,
            description: 'Tổng thời gian người dân không phải chờ đợi hoặc vòng qua sự cố'
        },
        {
            id: 'money',
            label: 'Giá trị kinh tế tạo ra',
            value: Math.floor(stats.resolvedReports * 1.2),
            unit: 'triệu VNĐ',
            change: 35,
            icon: <DollarSign className="w-6 h-6" />,
            description: 'Giá trị kinh tế từ việc giảm tai nạn, tắc đường, thiệt hại'
        },
        {
            id: 'safety',
            label: 'Tai nạn được ngăn chặn',
            value: Math.floor(stats.resolvedReports * 0.08),
            unit: 'vụ',
            change: 42,
            icon: <ShieldCheck className="w-6 h-6" />,
            description: 'Số vụ tai nạn tiềm ẩn được ngăn chặn nhờ sửa chữa kịp thời'
        },
        {
            id: 'environment',
            label: 'Cải thiện môi trường',
            value: Math.floor(stats.resolvedReports * 0.3),
            unit: 'tấn CO2',
            change: 15,
            icon: <Leaf className="w-6 h-6" />,
            description: 'Lượng khí thải giảm nhờ giao thông thông suốt hơn'
        },
        {
            id: 'trust',
            label: 'Niềm tin công dân',
            value: 87,
            unit: '%',
            change: 12,
            icon: <Globe className="w-6 h-6" />,
            description: 'Tỷ lệ người dân tin tưởng vào khả năng giải quyết của chính quyền'
        }
    ], [stats]);

    // City health score
    const cityHealthScore = useMemo(() => {
        const resolutionRate = stats.totalReports > 0
            ? (stats.resolvedReports / stats.totalReports) * 100
            : 0;
        return Math.min(100, Math.floor(resolutionRate * 1.2));
    }, [stats]);

    const getGrade = (score: number) => {
        if (score >= 90) return { grade: 'A+', color: 'from-emerald-400 to-green-500', text: 'Xuất sắc' };
        if (score >= 80) return { grade: 'A', color: 'from-green-400 to-emerald-500', text: 'Rất tốt' };
        if (score >= 70) return { grade: 'B+', color: 'from-lime-400 to-green-500', text: 'Tốt' };
        if (score >= 60) return { grade: 'B', color: 'from-yellow-400 to-lime-500', text: 'Khá' };
        if (score >= 50) return { grade: 'C', color: 'from-orange-400 to-yellow-500', text: 'Trung bình' };
        return { grade: 'D', color: 'from-red-400 to-orange-500', text: 'Cần cải thiện' };
    };

    const gradeInfo = getGrade(cityHealthScore);

    return (
        <div className="space-y-6">
            {/* City Health Score Hero */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-3xl border border-slate-700/50 overflow-hidden p-8"
            >
                {/* Background decoration */}
                <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-full blur-3xl -mr-48 -mt-48" />

                <div className="relative flex items-center justify-between">
                    <div>
                        <h2 className="text-3xl font-black text-white mb-2 flex items-center gap-3">
                            <Sparkles className="w-8 h-8 text-yellow-400" />
                            SOCIAL IMPACT DASHBOARD
                        </h2>
                        <p className="text-slate-400 text-lg">Đo lường tác động xã hội thực sự của CitizenFix</p>
                    </div>

                    {/* City Health Score */}
                    <div className="text-center">
                        <div className={cn(
                            "w-32 h-32 rounded-full bg-gradient-to-br flex items-center justify-center shadow-2xl",
                            gradeInfo.color
                        )}>
                            <div className="text-center">
                                <div className="text-4xl font-black text-white">{gradeInfo.grade}</div>
                                <div className="text-xs font-bold text-white/80">{cityHealthScore}/100</div>
                            </div>
                        </div>
                        <p className="mt-3 text-white font-bold">CITY HEALTH</p>
                        <p className="text-sm text-slate-400">{gradeInfo.text}</p>
                    </div>
                </div>

                {/* Time Range Selector */}
                <div className="flex gap-2 mt-6">
                    {[
                        { id: 'month', label: 'Tháng này' },
                        { id: 'quarter', label: 'Quý này' },
                        { id: 'year', label: 'Năm nay' },
                    ].map((range) => (
                        <button
                            key={range.id}
                            onClick={() => setTimeRange(range.id as any)}
                            className={cn(
                                "px-4 py-2 rounded-xl text-sm font-bold transition-all",
                                timeRange === range.id
                                    ? "bg-white text-slate-900"
                                    : "bg-slate-800 text-slate-400 hover:text-white"
                            )}
                        >
                            {range.label}
                        </button>
                    ))}
                </div>
            </motion.div>

            {/* Impact Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {metrics.map((metric, i) => (
                    <motion.div
                        key={metric.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        onClick={() => setSelectedMetric(selectedMetric === metric.id ? null : metric.id)}
                        className={cn(
                            "p-6 rounded-2xl border cursor-pointer transition-all hover:scale-[1.02]",
                            selectedMetric === metric.id
                                ? "bg-gradient-to-br from-blue-900/50 to-purple-900/50 border-blue-500/50"
                                : "bg-slate-900/50 border-slate-700/50 hover:border-slate-600"
                        )}
                    >
                        <div className="flex items-start justify-between">
                            <div className={cn(
                                "p-3 rounded-xl",
                                metric.change > 20 ? "bg-green-500/20 text-green-400" :
                                    metric.change > 0 ? "bg-blue-500/20 text-blue-400" :
                                        "bg-red-500/20 text-red-400"
                            )}>
                                {metric.icon}
                            </div>
                            <div className={cn(
                                "flex items-center gap-1 text-sm font-bold",
                                metric.change > 0 ? "text-green-400" : "text-red-400"
                            )}>
                                {metric.change > 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                                {Math.abs(metric.change)}%
                            </div>
                        </div>

                        <div className="mt-4">
                            <h3 className="text-3xl font-black text-white">
                                {metric.value.toLocaleString()} <span className="text-lg text-slate-400">{metric.unit}</span>
                            </h3>
                            <p className="text-slate-400 text-sm mt-1">{metric.label}</p>
                        </div>

                        <AnimatePresence>
                            {selectedMetric === metric.id && (
                                <motion.p
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="text-xs text-slate-500 mt-3 pt-3 border-t border-slate-700"
                                >
                                    {metric.description}
                                </motion.p>
                            )}
                        </AnimatePresence>
                    </motion.div>
                ))}
            </div>

            {/* Before/After Impact */}
            <div className="bg-gradient-to-r from-slate-900 via-blue-900/20 to-slate-900 rounded-3xl border border-slate-700/50 p-8">
                <h3 className="text-xl font-black text-white mb-6 flex items-center gap-2">
                    <Target className="w-6 h-6 text-blue-400" />
                    TÁC ĐỘNG TRƯỚC VÀ SAU
                </h3>
                <div className="grid grid-cols-2 gap-8">
                    <div className="space-y-4">
                        <h4 className="font-bold text-red-400 uppercase tracking-widest text-sm">Trước CitizenFix</h4>
                        {[
                            'Báo cáo qua điện thoại, chờ đợi lâu',
                            'Không biết trạng thái xử lý',
                            'Sự cố lặp lại liên tục',
                            'Thiếu minh bạch và trách nhiệm'
                        ].map((item, i) => (
                            <div key={i} className="flex items-center gap-2 text-slate-400">
                                <div className="w-2 h-2 bg-red-500 rounded-full" />
                                {item}
                            </div>
                        ))}
                    </div>
                    <div className="space-y-4">
                        <h4 className="font-bold text-green-400 uppercase tracking-widest text-sm">Sau CitizenFix</h4>
                        {[
                            'Báo cáo 1 chạm, AI tự phân loại',
                            'Theo dõi realtime mọi lúc',
                            'AI dự đoán và ngăn chặn',
                            '100% minh bạch với bảng xếp hạng'
                        ].map((item, i) => (
                            <div key={i} className="flex items-center gap-2 text-slate-300">
                                <div className="w-2 h-2 bg-green-500 rounded-full" />
                                {item}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
