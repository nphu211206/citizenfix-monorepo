import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Brain, TrendingUp, TrendingDown, AlertTriangle, Lightbulb, Target,
    Zap, BarChart3, ArrowRight, Sparkles, RefreshCw
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface AIInsight {
    id: string;
    type: 'prediction' | 'pattern' | 'recommendation' | 'anomaly' | 'trend';
    title: string;
    description: string;
    confidence: number;
    impact: 'high' | 'medium' | 'low';
    actionable: boolean;
    timestamp: Date;
}

interface AIInsightsPanelProps {
    stats: {
        totalReports: number;
        pendingReports: number;
        inProgressReports: number;
        resolvedReports: number;
    };
}

export default function AIInsightsPanel({ stats }: AIInsightsPanelProps) {
    const [insights, setInsights] = useState<AIInsight[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [selectedInsight, setSelectedInsight] = useState<AIInsight | null>(null);
    const [lastUpdate, setLastUpdate] = useState('--:--:--');
    const [isMounted, setIsMounted] = useState(false);

    // Ensure client-side rendering for timestamps
    useEffect(() => {
        setIsMounted(true);
    }, []);

    // Generate AI insights based on stats
    useEffect(() => {
        if (isMounted) {
            generateInsights();
        }
    }, [stats, isMounted]);

    const generateInsights = () => {
        setIsLoading(true);

        // Simulate AI processing
        setTimeout(() => {
            const now = new Date();
            setLastUpdate(now.toLocaleTimeString('vi-VN'));

            const newInsights: AIInsight[] = [
                {
                    id: '1',
                    type: 'prediction',
                    title: '⚠️ Ngập nước dự báo tăng 300% tại Quận 7',
                    description: 'Dựa trên dữ liệu thời tiết và lịch sử, dự báo tuần tới sẽ có mưa lớn gây ngập. Khuyến nghị triển khai sớm đội ứng phó.',
                    confidence: 87,
                    impact: 'high',
                    actionable: true,
                    timestamp: now
                },
                {
                    id: '2',
                    type: 'pattern',
                    title: '🔄 Phát hiện sự cố lặp lại tại Nguyễn Huệ',
                    description: 'Đường Nguyễn Huệ đã có 15 báo cáo về ổ gà trong 30 ngày qua. Có thể cần sửa chữa hạ tầng toàn diện thay vì vá từng điểm.',
                    confidence: 92,
                    impact: 'medium',
                    actionable: true,
                    timestamp: now
                },
                {
                    id: '3',
                    type: 'recommendation',
                    title: '📊 Tối ưu phân bổ nguồn lực',
                    description: `Với ${stats.pendingReports} sự cố đang chờ, khuyến nghị bổ sung 2 nhân viên cho CTMT để đảm bảo thời gian phản hồi < 24h.`,
                    confidence: 78,
                    impact: 'medium',
                    actionable: true,
                    timestamp: now
                },
                {
                    id: '4',
                    type: 'trend',
                    title: '📈 Xu hướng hài lòng tăng 15%',
                    description: 'Điểm hài lòng của công dân tăng liên tục trong 3 tháng qua. Thời gian xử lý trung bình giảm 22%, đây là yếu tố chính.',
                    confidence: 95,
                    impact: 'low',
                    actionable: false,
                    timestamp: now
                },
                {
                    id: '5',
                    type: 'anomaly',
                    title: '🚨 Bất thường: Spike sự cố điện',
                    description: 'Phát hiện tăng đột biến 500% báo cáo về điện tại TP. Thủ Đức trong 2 giờ qua. Có thể có sự cố lưới điện lớn.',
                    confidence: 89,
                    impact: 'high',
                    actionable: true,
                    timestamp: now
                }
            ];

            setInsights(newInsights);
            setIsLoading(false);
        }, 1500);
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'prediction': return <TrendingUp className="w-5 h-5" />;
            case 'pattern': return <RefreshCw className="w-5 h-5" />;
            case 'recommendation': return <Lightbulb className="w-5 h-5" />;
            case 'anomaly': return <AlertTriangle className="w-5 h-5" />;
            case 'trend': return <BarChart3 className="w-5 h-5" />;
            default: return <Zap className="w-5 h-5" />;
        }
    };

    const getTypeColor = (type: string) => {
        switch (type) {
            case 'prediction': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
            case 'pattern': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
            case 'recommendation': return 'bg-green-500/20 text-green-400 border-green-500/30';
            case 'anomaly': return 'bg-red-500/20 text-red-400 border-red-500/30';
            case 'trend': return 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30';
            default: return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
        }
    };

    return (
        <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-900/50 rounded-3xl border border-slate-700/50 overflow-hidden">
            {/* Header */}
            <div className="px-6 py-5 border-b border-slate-700/50 flex items-center justify-between bg-gradient-to-r from-indigo-900/30 to-transparent">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg shadow-indigo-500/30">
                        <Brain className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h3 className="font-black text-white text-lg flex items-center gap-2">
                            AI INSIGHTS
                            <Sparkles className="w-4 h-4 text-yellow-400" />
                        </h3>
                        <p className="text-xs text-slate-400">Powered by Machine Learning</p>
                    </div>
                </div>
                <button
                    onClick={generateInsights}
                    disabled={isLoading}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold flex items-center gap-2 disabled:opacity-50 transition-all"
                >
                    <RefreshCw className={cn("w-4 h-4", isLoading && "animate-spin")} />
                    Phân tích
                </button>
            </div>

            {/* Insights List */}
            <div className="p-4 space-y-3 max-h-[500px] overflow-y-auto">
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-12">
                        <div className="w-16 h-16 rounded-2xl bg-indigo-500/20 flex items-center justify-center mb-4 animate-pulse">
                            <Brain className="w-8 h-8 text-indigo-400" />
                        </div>
                        <p className="text-slate-400 font-medium">Đang phân tích dữ liệu...</p>
                        <div className="flex gap-1 mt-3">
                            {[0, 1, 2].map(i => (
                                <motion.div
                                    key={i}
                                    animate={{ scale: [1, 1.2, 1] }}
                                    transition={{ repeat: Infinity, delay: i * 0.2, duration: 0.8 }}
                                    className="w-2 h-2 bg-indigo-500 rounded-full"
                                />
                            ))}
                        </div>
                    </div>
                ) : (
                    <AnimatePresence mode="popLayout">
                        {insights.map((insight, i) => (
                            <motion.div
                                key={insight.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ delay: i * 0.1 }}
                                onClick={() => setSelectedInsight(selectedInsight?.id === insight.id ? null : insight)}
                                className={cn(
                                    "p-4 rounded-2xl border cursor-pointer transition-all hover:scale-[1.02]",
                                    getTypeColor(insight.type),
                                    selectedInsight?.id === insight.id && "ring-2 ring-white/20"
                                )}
                            >
                                <div className="flex items-start gap-3">
                                    <div className={cn(
                                        "p-2 rounded-xl shrink-0",
                                        insight.impact === 'high' ? 'bg-red-500/20' :
                                            insight.impact === 'medium' ? 'bg-yellow-500/20' : 'bg-green-500/20'
                                    )}>
                                        {getTypeIcon(insight.type)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-2">
                                            <h4 className="font-bold text-white text-sm">{insight.title}</h4>
                                            <div className="flex items-center gap-1 shrink-0">
                                                <div className="text-xs font-bold text-slate-400">{insight.confidence}%</div>
                                                <div className="w-12 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-gradient-to-r from-green-500 to-emerald-400 rounded-full"
                                                        style={{ width: `${insight.confidence}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <AnimatePresence>
                                            {selectedInsight?.id === insight.id && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: 'auto', opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    className="overflow-hidden"
                                                >
                                                    <p className="text-slate-300 text-xs mt-2 leading-relaxed">
                                                        {insight.description}
                                                    </p>
                                                    {insight.actionable && (
                                                        <button className="mt-3 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-lg flex items-center gap-1 transition-all">
                                                            Thực hiện <ArrowRight className="w-3 h-3" />
                                                        </button>
                                                    )}
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                )}
            </div>

            {/* Footer Stats */}
            <div className="px-6 py-4 border-t border-slate-700/50 bg-slate-900/50">
                <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">
                        Cập nhật lúc {lastUpdate}
                    </span>
                    <div className="flex items-center gap-1 text-indigo-400 font-medium">
                        <Target className="w-3 h-3" />
                        {insights.filter(i => i.actionable).length} hành động được đề xuất
                    </div>
                </div>
            </div>
        </div>
    );
}
