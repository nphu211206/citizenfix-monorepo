// Agency PRO MASTER Components - Innovative Features
import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Zap, Trophy, Medal, Target, Star, Flame, Crown, Award, Sparkles,
    Clock, CheckCircle, AlertTriangle, TrendingUp, TrendingDown, Activity,
    Users, Brain, Lightbulb, Radio, Timer, Command, Search, ArrowUp,
    Settings, BarChart3, PieChart, Calendar, MapPin, FileText, Bell,
    ChevronRight, ArrowUpRight, Download, Share2, Mic, Keyboard, X,
    Volume2, VolumeX, Maximize2, Minimize2, MessageSquare, Send, Bot
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ========== ACTIVITY PULSE - Real-time Activity Feed ==========
interface ActivityEvent {
    id: string;
    type: 'new_report' | 'status_change' | 'resolved' | 'assigned' | 'urgent';
    title: string;
    description: string;
    time: string;
    icon: React.ReactNode;
    color: string;
}

export function ActivityPulse({ activities }: { activities?: ActivityEvent[] }) {
    const [events, setEvents] = useState<ActivityEvent[]>(activities || []);
    const [isPaused, setIsPaused] = useState(false);

    // Simulate real-time events
    useEffect(() => {
        if (activities) {
            setEvents(activities);
            return;
        }

        const mockEvents: ActivityEvent[] = [
            { id: '1', type: 'new_report', title: 'Báo cáo mới', description: 'Đường hỏng tại Quận 1', time: '2 phút trước', icon: <FileText className="w-4 h-4" />, color: 'blue' },
            { id: '2', type: 'resolved', title: 'Đã xử lý', description: 'Đèn đường tại Quận 3', time: '5 phút trước', icon: <CheckCircle className="w-4 h-4" />, color: 'green' },
            { id: '3', type: 'urgent', title: 'Khẩn cấp', description: 'Ngập nước nghiêm trọng Thủ Đức', time: '8 phút trước', icon: <AlertTriangle className="w-4 h-4" />, color: 'red' },
        ];

        let index = 0;
        const interval = setInterval(() => {
            if (!isPaused) {
                const newEvent = {
                    ...mockEvents[index % mockEvents.length],
                    id: Date.now().toString(),
                    time: 'Vừa xong'
                };
                setEvents(prev => [newEvent, ...prev.slice(0, 9)]);
                index++;
            }
        }, 15000);

        return () => clearInterval(interval);
    }, [isPaused, activities]);

    const colorClasses: Record<string, string> = {
        blue: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30',
        green: 'bg-green-100 text-green-600 dark:bg-green-900/30',
        red: 'bg-red-100 text-red-600 dark:bg-red-900/30',
        orange: 'bg-orange-100 text-orange-600 dark:bg-orange-900/30',
        purple: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30',
    };

    return (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                    >
                        <Radio className="w-5 h-5 text-red-500" />
                    </motion.div>
                    Hoạt động thời gian thực
                </h3>
                <button
                    onClick={() => setIsPaused(!isPaused)}
                    className={cn(
                        "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all",
                        isPaused
                            ? "bg-green-100 text-green-700 hover:bg-green-200"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    )}
                >
                    {isPaused ? '▶ Tiếp tục' : '⏸ Tạm dừng'}
                </button>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[300px] overflow-y-auto">
                <AnimatePresence>
                    {events.map((event, index) => (
                        <motion.div
                            key={event.id}
                            initial={{ opacity: 0, x: -20, height: 0 }}
                            animate={{ opacity: 1, x: 0, height: 'auto' }}
                            exit={{ opacity: 0, x: 20 }}
                            transition={{ delay: index * 0.05 }}
                            className="p-3 flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                        >
                            <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center shrink-0", colorClasses[event.color])}>
                                {event.icon}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{event.title}</p>
                                <p className="text-xs text-slate-500 truncate">{event.description}</p>
                            </div>
                            <span className="text-xs text-slate-400 whitespace-nowrap">{event.time}</span>
                        </motion.div>
                    ))}
                </AnimatePresence>
                {events.length === 0 && (
                    <div className="p-8 text-center text-slate-400">
                        <Activity className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">Chưa có hoạt động</p>
                    </div>
                )}
            </div>
        </div>
    );
}

// ========== AI TASK PRIORITIZER ==========
interface AIInsight {
    id: string;
    type: 'priority' | 'pattern' | 'prediction' | 'optimization';
    title: string;
    description: string;
    confidence: number;
    action?: string;
    color: string;
}

export function AITaskPrioritizer({ insights }: { insights?: AIInsight[] }) {
    const [isExpanded, setIsExpanded] = useState(false);
    const [selectedInsight, setSelectedInsight] = useState<AIInsight | null>(null);

    const defaultInsights: AIInsight[] = [
        {
            id: '1',
            type: 'priority',
            title: '🚨 Ưu tiên xử lý ngay',
            description: '3 báo cáo ngập nước cần xử lý trong 2 giờ tới để đạt SLA',
            confidence: 95,
            action: 'Xem ngay',
            color: 'red'
        },
        {
            id: '2',
            type: 'pattern',
            title: '📊 Phát hiện xu hướng',
            description: 'Sự cố đèn đường tăng 40% tại Quận 3 trong tuần qua',
            confidence: 88,
            action: 'Phân tích',
            color: 'purple'
        },
        {
            id: '3',
            type: 'prediction',
            title: '🔮 Dự đoán',
            description: 'Có thể phát sinh 5-8 báo cáo mới vào ngày mai (thứ Hai)',
            confidence: 75,
            color: 'blue'
        },
        {
            id: '4',
            type: 'optimization',
            title: '⚡ Tối ưu hóa',
            description: 'Gom nhóm 4 báo cáo gần nhau để tiết kiệm 30% thời gian',
            confidence: 82,
            action: 'Áp dụng',
            color: 'green'
        }
    ];

    const displayInsights = insights || defaultInsights;

    const colorClasses: Record<string, string> = {
        red: 'from-red-500 to-pink-600',
        purple: 'from-purple-500 to-indigo-600',
        blue: 'from-blue-500 to-cyan-600',
        green: 'from-green-500 to-emerald-600',
        orange: 'from-orange-500 to-amber-600',
    };

    return (
        <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-2xl overflow-hidden relative">
            {/* Glow effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-purple-500/10 to-pink-500/10 animate-pulse" />

            <div className="relative p-4 border-b border-white/10 flex items-center justify-between">
                <h3 className="font-bold text-white flex items-center gap-2">
                    <motion.div
                        animate={{ rotate: [0, 360] }}
                        transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                    >
                        <Brain className="w-5 h-5 text-cyan-400" />
                    </motion.div>
                    AI Trợ lý thông minh
                    <span className="px-2 py-0.5 bg-gradient-to-r from-cyan-500 to-purple-500 text-xs font-bold rounded-full">PRO</span>
                </h3>
                <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="text-white/70 hover:text-white transition-colors"
                >
                    {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
            </div>

            <div className={cn("relative divide-y divide-white/10 transition-all duration-300", isExpanded ? 'max-h-[500px]' : 'max-h-[220px]')} style={{ overflow: 'auto' }}>
                {displayInsights.map((insight, index) => (
                    <motion.div
                        key={insight.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        onClick={() => setSelectedInsight(insight)}
                        className="p-4 hover:bg-white/5 cursor-pointer transition-colors group"
                    >
                        <div className="flex items-start gap-3">
                            <div className={cn("w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center shrink-0", colorClasses[insight.color])}>
                                {insight.type === 'priority' && <AlertTriangle className="w-5 h-5 text-white" />}
                                {insight.type === 'pattern' && <TrendingUp className="w-5 h-5 text-white" />}
                                {insight.type === 'prediction' && <Lightbulb className="w-5 h-5 text-white" />}
                                {insight.type === 'optimization' && <Zap className="w-5 h-5 text-white" />}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                    <h4 className="font-semibold text-white text-sm">{insight.title}</h4>
                                    <span className="text-xs text-cyan-400 bg-cyan-500/20 px-1.5 py-0.5 rounded">
                                        {insight.confidence}% tin cậy
                                    </span>
                                </div>
                                <p className="text-sm text-white/60">{insight.description}</p>
                            </div>
                            {insight.action && (
                                <button className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-lg opacity-0 group-hover:opacity-100 transition-all flex items-center gap-1">
                                    {insight.action}
                                    <ChevronRight className="w-3 h-3" />
                                </button>
                            )}
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}

// ========== GAMIFICATION BADGES ==========
interface Badge {
    id: string;
    name: string;
    description: string;
    icon: React.ReactNode;
    tier: 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
    progress: number;
    unlocked: boolean;
}

export function GamificationBadges({ badges }: { badges?: Badge[] }) {
    const defaultBadges: Badge[] = [
        { id: '1', name: 'Siêu tốc', description: 'Xử lý 10 báo cáo trong 1 ngày', icon: <Zap className="w-6 h-6" />, tier: 'gold', progress: 100, unlocked: true },
        { id: '2', name: 'Hoàn hảo', description: '100% SLA trong 1 tuần', icon: <Trophy className="w-6 h-6" />, tier: 'platinum', progress: 100, unlocked: true },
        { id: '3', name: 'Sao sáng', description: 'Đánh giá 5 sao 50 lần', icon: <Star className="w-6 h-6" />, tier: 'silver', progress: 72, unlocked: false },
        { id: '4', name: 'Cháy bỏng', description: 'Streak 7 ngày liên tiếp', icon: <Flame className="w-6 h-6" />, tier: 'bronze', progress: 43, unlocked: false },
        { id: '5', name: 'Vô địch', description: 'Top 1 xếp hạng tháng', icon: <Crown className="w-6 h-6" />, tier: 'diamond', progress: 85, unlocked: false },
    ];

    const displayBadges = badges || defaultBadges;

    const tierColors: Record<string, { bg: string; border: string; text: string; glow: string }> = {
        bronze: { bg: 'bg-gradient-to-br from-orange-300 to-orange-500', border: 'border-orange-400', text: 'text-orange-600', glow: 'shadow-orange-500/30' },
        silver: { bg: 'bg-gradient-to-br from-slate-300 to-slate-400', border: 'border-slate-400', text: 'text-slate-600', glow: 'shadow-slate-400/30' },
        gold: { bg: 'bg-gradient-to-br from-yellow-300 to-amber-500', border: 'border-yellow-400', text: 'text-yellow-600', glow: 'shadow-yellow-500/40' },
        platinum: { bg: 'bg-gradient-to-br from-cyan-300 to-teal-500', border: 'border-cyan-400', text: 'text-cyan-600', glow: 'shadow-cyan-500/40' },
        diamond: { bg: 'bg-gradient-to-br from-purple-400 via-pink-400 to-blue-400', border: 'border-purple-400', text: 'text-purple-600', glow: 'shadow-purple-500/50' },
    };

    return (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800">
                <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Medal className="w-5 h-5 text-yellow-500" />
                    Thành tựu & Huy hiệu
                </h3>
            </div>
            <div className="p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                {displayBadges.map((badge, index) => {
                    const tier = tierColors[badge.tier];
                    return (
                        <motion.div
                            key={badge.id}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.1 }}
                            className="relative group"
                        >
                            <div
                                className={cn(
                                    "aspect-square rounded-2xl flex flex-col items-center justify-center p-2 transition-all cursor-pointer",
                                    badge.unlocked
                                        ? `${tier.bg} ${tier.glow} shadow-lg hover:scale-105`
                                        : "bg-slate-100 dark:bg-slate-800 opacity-60"
                                )}
                            >
                                <div className={cn("mb-1", badge.unlocked ? "text-white" : "text-slate-400")}>
                                    {badge.icon}
                                </div>
                                <span className={cn("text-[10px] font-bold text-center", badge.unlocked ? "text-white" : "text-slate-500")}>
                                    {badge.name}
                                </span>
                            </div>
                            {!badge.unlocked && (
                                <div className="absolute bottom-1 left-1 right-1">
                                    <div className="h-1 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${badge.progress}%` }}
                                            className={cn("h-full", tier.bg)}
                                        />
                                    </div>
                                </div>
                            )}
                            {/* Tooltip */}
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-slate-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                                <p className="font-bold">{badge.name}</p>
                                <p className="text-white/70">{badge.description}</p>
                                {!badge.unlocked && <p className="text-cyan-400 mt-1">{badge.progress}% hoàn thành</p>}
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
}

// ========== SLA COUNTDOWN TIMER ==========
interface SLATask {
    id: string;
    title: string;
    deadline: Date;
    priority: 'low' | 'medium' | 'high' | 'critical';
}

export function SLACountdown({ tasks }: { tasks?: SLATask[] }) {
    const [now, setNow] = useState(new Date());

    useEffect(() => {
        const interval = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(interval);
    }, []);

    const defaultTasks: SLATask[] = [
        { id: '1', title: 'Sửa đường Nguyễn Huệ', deadline: new Date(Date.now() + 45 * 60000), priority: 'critical' },
        { id: '2', title: 'Đèn đường Lê Lợi', deadline: new Date(Date.now() + 2 * 3600000), priority: 'high' },
        { id: '3', title: 'Rác thải Quận 3', deadline: new Date(Date.now() + 4 * 3600000), priority: 'medium' },
    ];

    const displayTasks = tasks || defaultTasks;

    const getTimeRemaining = (deadline: Date) => {
        const diff = deadline.getTime() - now.getTime();
        if (diff <= 0) return { hours: 0, minutes: 0, seconds: 0, expired: true };

        const hours = Math.floor(diff / 3600000);
        const minutes = Math.floor((diff % 3600000) / 60000);
        const seconds = Math.floor((diff % 60000) / 1000);

        return { hours, minutes, seconds, expired: false };
    };

    const getUrgencyClass = (deadline: Date) => {
        const diff = deadline.getTime() - now.getTime();
        if (diff <= 0) return 'bg-red-500 animate-pulse';
        if (diff <= 3600000) return 'bg-gradient-to-r from-red-500 to-orange-500';
        if (diff <= 7200000) return 'bg-gradient-to-r from-orange-500 to-yellow-500';
        return 'bg-gradient-to-r from-green-500 to-emerald-500';
    };

    return (
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <h3 className="font-bold text-white flex items-center gap-2">
                    <Timer className="w-5 h-5 text-cyan-400" />
                    SLA Đếm ngược
                </h3>
                <span className="px-2 py-1 bg-red-500/20 text-red-400 text-xs font-bold rounded-lg animate-pulse">
                    {displayTasks.filter(t => getTimeRemaining(t.deadline).hours < 1).length} sắp hết hạn
                </span>
            </div>
            <div className="divide-y divide-white/5">
                {displayTasks.map((task) => {
                    const time = getTimeRemaining(task.deadline);
                    return (
                        <div key={task.id} className="p-4 hover:bg-white/5 transition-colors">
                            <div className="flex items-center justify-between mb-2">
                                <span className="font-medium text-white text-sm truncate flex-1 mr-3">{task.title}</span>
                                <span className={cn(
                                    "px-2 py-0.5 rounded text-xs font-bold text-white",
                                    task.priority === 'critical' ? 'bg-red-500' :
                                        task.priority === 'high' ? 'bg-orange-500' :
                                            task.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                                )}>
                                    {task.priority === 'critical' ? 'Khẩn' : task.priority === 'high' ? 'Cao' : task.priority === 'medium' ? 'TB' : 'Thấp'}
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className={cn("flex-1 h-2 rounded-full", getUrgencyClass(task.deadline))} />
                                <div className="flex items-center gap-1 text-white font-mono text-sm">
                                    {time.expired ? (
                                        <span className="text-red-400 font-bold animate-pulse">HẾT HẠN</span>
                                    ) : (
                                        <>
                                            <span className="bg-white/10 px-1.5 py-0.5 rounded">{String(time.hours).padStart(2, '0')}</span>
                                            <span className="text-white/40">:</span>
                                            <span className="bg-white/10 px-1.5 py-0.5 rounded">{String(time.minutes).padStart(2, '0')}</span>
                                            <span className="text-white/40">:</span>
                                            <span className="bg-white/10 px-1.5 py-0.5 rounded">{String(time.seconds).padStart(2, '0')}</span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

// ========== TEAM WORKLOAD CHART ==========
interface TeamMemberWorkload {
    id: string;
    name: string;
    avatar?: string;
    assigned: number;
    completed: number;
    inProgress: number;
    avgTime: number;
    rating: number;
    streak: number;
}

export function TeamWorkloadChart({ members }: { members?: TeamMemberWorkload[] }) {
    const defaultMembers: TeamMemberWorkload[] = [
        { id: '1', name: 'Nguyễn Văn A', assigned: 15, completed: 12, inProgress: 3, avgTime: 2.5, rating: 4.8, streak: 5 },
        { id: '2', name: 'Trần Thị B', assigned: 12, completed: 10, inProgress: 2, avgTime: 3.2, rating: 4.5, streak: 3 },
        { id: '3', name: 'Lê Văn C', assigned: 18, completed: 15, inProgress: 3, avgTime: 2.1, rating: 4.9, streak: 7 },
    ];

    const displayMembers = members || defaultMembers;
    const maxAssigned = Math.max(...displayMembers.map(m => m.assigned));

    return (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Users className="w-5 h-5 text-indigo-500" />
                    Khối lượng công việc
                </h3>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {displayMembers.map((member, index) => (
                    <motion.div
                        key={member.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                        <div className="flex items-center gap-4 mb-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold">
                                {member.name.charAt(0)}
                            </div>
                            <div className="flex-1">
                                <h4 className="font-semibold text-slate-900 dark:text-white">{member.name}</h4>
                                <div className="flex items-center gap-3 text-xs text-slate-500">
                                    <span className="flex items-center gap-1">
                                        <Star className="w-3 h-3 text-yellow-500" />
                                        {member.rating}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Flame className="w-3 h-3 text-orange-500" />
                                        {member.streak} ngày
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        {member.avgTime}h TB
                                    </span>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-2xl font-black text-slate-900 dark:text-white">
                                    {Math.round((member.completed / member.assigned) * 100)}%
                                </div>
                                <div className="text-xs text-slate-500">hoàn thành</div>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="flex-1 h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${(member.completed / maxAssigned) * 100}%` }}
                                    className="h-full bg-gradient-to-r from-green-500 to-emerald-500"
                                    title={`Hoàn thành: ${member.completed}`}
                                />
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${(member.inProgress / maxAssigned) * 100}%` }}
                                    className="h-full bg-gradient-to-r from-blue-500 to-cyan-500"
                                    title={`Đang xử lý: ${member.inProgress}`}
                                />
                            </div>
                            <div className="text-sm font-mono text-slate-600 dark:text-slate-400 w-16 text-right">
                                {member.completed}/{member.assigned}
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}

// ========== QUICK ACTIONS BAR ==========
interface QuickAction {
    id: string;
    label: string;
    icon: React.ReactNode;
    shortcut: string;
    action: () => void;
    color: string;
}

export function QuickActionsBar({ actions, onClose }: { actions?: QuickAction[]; onClose?: () => void }) {
    const [search, setSearch] = useState('');
    const [isOpen, setIsOpen] = useState(false);

    const defaultActions: QuickAction[] = [
        { id: '1', label: 'Tạo báo cáo mới', icon: <FileText className="w-4 h-4" />, shortcut: 'N', action: () => { }, color: 'blue' },
        { id: '2', label: 'Tìm kiếm nhiệm vụ', icon: <Search className="w-4 h-4" />, shortcut: 'F', action: () => { }, color: 'purple' },
        { id: '3', label: 'Xem thống kê', icon: <BarChart3 className="w-4 h-4" />, shortcut: 'S', action: () => { }, color: 'green' },
        { id: '4', label: 'Xuất báo cáo', icon: <Download className="w-4 h-4" />, shortcut: 'E', action: () => { }, color: 'orange' },
        { id: '5', label: 'Cài đặt', icon: <Settings className="w-4 h-4" />, shortcut: ',', action: () => { }, color: 'slate' },
    ];

    const displayActions = actions || defaultActions;

    const filteredActions = displayActions.filter(a =>
        a.label.toLowerCase().includes(search.toLowerCase())
    );

    // Keyboard shortcut to open
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                setIsOpen(true);
            }
            if (e.key === 'Escape') {
                setIsOpen(false);
                onClose?.();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 right-6 z-40 px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl shadow-2xl shadow-indigo-500/30 flex items-center gap-2 hover:scale-105 transition-transform"
            >
                <Command className="w-5 h-5" />
                <span className="font-semibold">Quick Actions</span>
                <span className="text-white/60 text-xs bg-white/20 px-2 py-0.5 rounded">⌘K</span>
            </button>
        );
    }

    return (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh] px-4 bg-black/60 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden"
            >
                <div className="p-4 border-b border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-3">
                        <Search className="w-5 h-5 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Tìm kiếm lệnh nhanh..."
                            className="flex-1 bg-transparent outline-none text-slate-900 dark:text-white placeholder-slate-400"
                            autoFocus
                        />
                        <button onClick={() => { setIsOpen(false); onClose?.(); }} className="text-slate-400 hover:text-slate-600">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>
                <div className="max-h-[300px] overflow-y-auto">
                    {filteredActions.map((action, index) => (
                        <button
                            key={action.id}
                            onClick={() => { action.action(); setIsOpen(false); }}
                            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left"
                        >
                            <div className={cn(
                                "w-8 h-8 rounded-lg flex items-center justify-center",
                                action.color === 'blue' ? 'bg-blue-100 text-blue-600' :
                                    action.color === 'purple' ? 'bg-purple-100 text-purple-600' :
                                        action.color === 'green' ? 'bg-green-100 text-green-600' :
                                            action.color === 'orange' ? 'bg-orange-100 text-orange-600' :
                                                'bg-slate-100 text-slate-600'
                            )}>
                                {action.icon}
                            </div>
                            <span className="flex-1 font-medium text-slate-900 dark:text-white">{action.label}</span>
                            <kbd className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-xs text-slate-500 rounded font-mono">
                                ⌘{action.shortcut}
                            </kbd>
                        </button>
                    ))}
                </div>
            </motion.div>
        </div>
    );
}

// ========== LEADERBOARD ==========
interface LeaderboardEntry {
    rank: number;
    orgCode: string;
    orgName: string;
    score: number;
    resolved: number;
    avgTime: number;
    change: number;
    isCurrent?: boolean;
}

export function AgencyLeaderboard({ entries, currentOrgCode }: { entries?: LeaderboardEntry[]; currentOrgCode?: string }) {
    const defaultEntries: LeaderboardEntry[] = [
        { rank: 1, orgCode: 'SOGTVT', orgName: 'Sở Giao thông Vận tải', score: 950, resolved: 245, avgTime: 2.1, change: 2 },
        { rank: 2, orgCode: 'CTCS', orgName: 'Công ty Chiếu sáng', score: 920, resolved: 198, avgTime: 2.4, change: -1 },
        { rank: 3, orgCode: 'CTMT', orgName: 'Công ty Môi trường', score: 890, resolved: 187, avgTime: 2.8, change: 1 },
        { rank: 4, orgCode: 'TTCN', orgName: 'Trung tâm Chống ngập', score: 850, resolved: 156, avgTime: 3.2, change: 0 },
        { rank: 5, orgCode: 'EVN', orgName: 'Điện lực TP', score: 820, resolved: 134, avgTime: 3.5, change: -2 },
    ];

    const displayEntries = entries || defaultEntries;

    const getRankBadge = (rank: number) => {
        if (rank === 1) return <Crown className="w-5 h-5 text-yellow-500" />;
        if (rank === 2) return <Medal className="w-5 h-5 text-slate-400" />;
        if (rank === 3) return <Award className="w-5 h-5 text-orange-400" />;
        return <span className="font-bold text-slate-500">#{rank}</span>;
    };

    return (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20">
                <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-amber-500" />
                    Bảng xếp hạng đơn vị
                </h3>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {displayEntries.map((entry, index) => (
                    <motion.div
                        key={entry.orgCode}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className={cn(
                            "p-4 flex items-center gap-4 transition-colors",
                            entry.orgCode === currentOrgCode || entry.isCurrent
                                ? "bg-cyan-50 dark:bg-cyan-900/20 border-l-4 border-cyan-500"
                                : "hover:bg-slate-50 dark:hover:bg-slate-800/50"
                        )}
                    >
                        <div className="w-8 flex items-center justify-center">
                            {getRankBadge(entry.rank)}
                        </div>
                        <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-slate-900 dark:text-white truncate">
                                {entry.orgName}
                                {(entry.orgCode === currentOrgCode || entry.isCurrent) && (
                                    <span className="ml-2 text-xs bg-cyan-500 text-white px-2 py-0.5 rounded-full">Bạn</span>
                                )}
                            </h4>
                            <div className="flex items-center gap-3 text-xs text-slate-500">
                                <span>{entry.resolved} đã xử lý</span>
                                <span>TB {entry.avgTime}h</span>
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="text-xl font-black text-slate-900 dark:text-white">{entry.score}</div>
                            <div className={cn(
                                "flex items-center gap-1 text-xs font-semibold",
                                entry.change > 0 ? "text-green-600" : entry.change < 0 ? "text-red-600" : "text-slate-400"
                            )}>
                                {entry.change > 0 ? <ArrowUp className="w-3 h-3" /> : entry.change < 0 ? <TrendingDown className="w-3 h-3" /> : null}
                                {entry.change !== 0 && Math.abs(entry.change)}
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
