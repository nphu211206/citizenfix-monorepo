'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    MapPin, Trophy, Star, Zap, Award, Crown,
    TrendingUp, Heart, MessageCircle, Share2,
    ThumbsUp, Eye, Clock, CheckCircle, AlertTriangle
} from 'lucide-react';

// =============================================================================
// GAMIFICATION - CITIZEN HERO SYSTEM
// =============================================================================

interface CitizenBadge {
    id: string;
    name: string;
    icon: React.ReactNode;
    color: string;
    description: string;
    unlocked: boolean;
}

export function CitizenHeroCard({ userId = 'guest' }: { userId?: string }) {
    const [points, setPoints] = useState(0);
    const [level, setLevel] = useState(1);
    const [streak, setStreak] = useState(0);

    useEffect(() => {
        // Simulate loading user stats
        const timer = setTimeout(() => {
            setPoints(1250);
            setLevel(5);
            setStreak(7);
        }, 500);
        return () => clearTimeout(timer);
    }, [userId]);

    const badges: CitizenBadge[] = [
        { id: '1', name: 'Người Tiên Phong', icon: <Zap className="w-4 h-4" />, color: '#FFD700', description: 'Báo cáo đầu tiên', unlocked: true },
        { id: '2', name: 'Anh Hùng Phố', icon: <Award className="w-4 h-4" />, color: '#4CAF50', description: '10 báo cáo được xử lý', unlocked: true },
        { id: '3', name: 'Chiến Binh Thành Phố', icon: <Crown className="w-4 h-4" />, color: '#9C27B0', description: '7 ngày liên tiếp', unlocked: streak >= 7 },
        { id: '4', name: 'Siêu Sao', icon: <Star className="w-4 h-4" />, color: '#FF5722', description: 'Top 10 tuần', unlocked: false },
    ];

    const nextLevelPoints = level * 500;
    const progress = (points % 500) / 500 * 100;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-900/90 via-indigo-900/90 to-blue-900/90 backdrop-blur-xl border border-white/10 p-6"
        >
            {/* Animated Background */}
            <div className="absolute inset-0 overflow-hidden">
                {[...Array(20)].map((_, i) => (
                    <motion.div
                        key={i}
                        className="absolute w-1 h-1 bg-white/30 rounded-full"
                        animate={{
                            y: [0, -100],
                            opacity: [0, 1, 0],
                        }}
                        transition={{
                            duration: 3,
                            repeat: Infinity,
                            delay: i * 0.2,
                        }}
                        style={{
                            left: `${(i * 5) % 100}%`,
                            bottom: 0,
                        }}
                    />
                ))}
            </div>

            {/* Header */}
            <div className="relative flex items-center gap-4 mb-6">
                <div className="relative">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center">
                        <Trophy className="w-8 h-8 text-white" />
                    </div>
                    <motion.div
                        className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-green-500 flex items-center justify-center text-white text-xs font-bold"
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                    >
                        {level}
                    </motion.div>
                </div>
                <div>
                    <h3 className="text-xl font-bold text-white">Công Dân Anh Hùng</h3>
                    <p className="text-white/60">Level {level} • {points} điểm</p>
                </div>
            </div>

            {/* Progress Bar */}
            <div className="relative mb-6">
                <div className="flex justify-between text-sm text-white/60 mb-2">
                    <span>Cấp {level}</span>
                    <span>Cấp {level + 1}</span>
                </div>
                <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                        className="h-full bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 1, ease: 'easeOut' }}
                    />
                </div>
                <p className="text-center text-white/60 text-sm mt-2">
                    {nextLevelPoints - (points % 500)} điểm nữa để lên cấp
                </p>
            </div>

            {/* Streak */}
            <div className="flex items-center justify-center gap-2 mb-6 p-3 rounded-xl bg-white/5">
                <Zap className="w-5 h-5 text-yellow-400" />
                <span className="text-white font-medium">{streak} ngày liên tiếp!</span>
                <motion.div
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}
                >
                    🔥
                </motion.div>
            </div>

            {/* Badges */}
            <div className="grid grid-cols-4 gap-3">
                {badges.map((badge) => (
                    <motion.div
                        key={badge.id}
                        whileHover={{ scale: 1.1 }}
                        className={`relative p-3 rounded-xl flex flex-col items-center ${badge.unlocked
                                ? 'bg-white/10'
                                : 'bg-white/5 opacity-50'
                            }`}
                        title={badge.description}
                    >
                        <div
                            className="w-8 h-8 rounded-full flex items-center justify-center mb-1"
                            style={{ backgroundColor: badge.unlocked ? badge.color : '#666' }}
                        >
                            {badge.icon}
                        </div>
                        <span className="text-[10px] text-white/80 text-center leading-tight">
                            {badge.name}
                        </span>
                        {!badge.unlocked && (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <span className="text-2xl">🔒</span>
                            </div>
                        )}
                    </motion.div>
                ))}
            </div>
        </motion.div>
    );
}

// =============================================================================
// COMMUNITY SOCIAL FEED
// =============================================================================

interface SocialComment {
    id: string;
    user: string;
    avatar: string;
    content: string;
    likes: number;
    time: string;
}

interface SocialReport {
    id: string;
    title: string;
    location: string;
    status: 'pending' | 'in_progress' | 'resolved';
    upvotes: number;
    comments: SocialComment[];
    isUpvoted: boolean;
}

export function CommunitySocialFeed() {
    const [reports, setReports] = useState<SocialReport[]>([
        {
            id: '1',
            title: 'Đèn đường hỏng tại ngã tư Phạm Văn Đồng',
            location: 'Gò Vấp, TP.HCM',
            status: 'in_progress',
            upvotes: 45,
            isUpvoted: false,
            comments: [
                { id: '1', user: 'Nguyễn Văn A', avatar: '👨', content: 'Tôi cũng thấy vấn đề này!', likes: 12, time: '2 giờ trước' },
                { id: '2', user: 'Trần Thị B', avatar: '👩', content: 'Cần xử lý gấp, rất nguy hiểm', likes: 8, time: '1 giờ trước' },
            ],
        },
        {
            id: '2',
            title: 'Ổ gà lớn trên đường Nguyễn Kiệm',
            location: 'Phú Nhuận, TP.HCM',
            status: 'pending',
            upvotes: 89,
            isUpvoted: true,
            comments: [
                { id: '3', user: 'Lê Văn C', avatar: '👨‍💼', content: 'Đã báo 3 ngày rồi mà chưa xử lý', likes: 25, time: '5 giờ trước' },
            ],
        },
    ]);

    const [newComment, setNewComment] = useState('');
    const [activeReport, setActiveReport] = useState<string | null>(null);

    const handleUpvote = (reportId: string) => {
        setReports(prev => prev.map(r =>
            r.id === reportId
                ? { ...r, upvotes: r.isUpvoted ? r.upvotes - 1 : r.upvotes + 1, isUpvoted: !r.isUpvoted }
                : r
        ));
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'resolved': return 'bg-green-500';
            case 'in_progress': return 'bg-yellow-500';
            default: return 'bg-red-500';
        }
    };

    const getStatusText = (status: string) => {
        switch (status) {
            case 'resolved': return 'Đã giải quyết';
            case 'in_progress': return 'Đang xử lý';
            default: return 'Chờ xử lý';
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                    <Heart className="w-6 h-6 text-red-400" />
                    Cộng Đồng Giám Sát
                </h2>
                <span className="px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-sm">
                    🟢 1,234 người đang hoạt động
                </span>
            </div>

            {reports.map((report) => (
                <motion.div
                    key={report.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white/5 backdrop-blur-lg rounded-2xl border border-white/10 overflow-hidden"
                >
                    {/* Report Header */}
                    <div className="p-4">
                        <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                                <h3 className="text-lg font-semibold text-white mb-1">{report.title}</h3>
                                <div className="flex items-center gap-2 text-white/60 text-sm">
                                    <MapPin className="w-4 h-4" />
                                    {report.location}
                                </div>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-white text-xs ${getStatusColor(report.status)}`}>
                                {getStatusText(report.status)}
                            </span>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-4 mt-4">
                            <motion.button
                                whileTap={{ scale: 0.95 }}
                                onClick={() => handleUpvote(report.id)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${report.isUpvoted
                                        ? 'bg-blue-500 text-white'
                                        : 'bg-white/10 text-white/80 hover:bg-white/20'
                                    }`}
                            >
                                <ThumbsUp className="w-4 h-4" />
                                <span className="font-medium">{report.upvotes}</span>
                                <span className="text-sm">Ủng hộ</span>
                            </motion.button>

                            <button
                                onClick={() => setActiveReport(activeReport === report.id ? null : report.id)}
                                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 text-white/80 hover:bg-white/20 transition-all"
                            >
                                <MessageCircle className="w-4 h-4" />
                                <span>{report.comments.length}</span>
                            </button>

                            <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 text-white/80 hover:bg-white/20 transition-all">
                                <Share2 className="w-4 h-4" />
                                <span>Chia sẻ</span>
                            </button>
                        </div>
                    </div>

                    {/* Comments Section */}
                    <AnimatePresence>
                        {activeReport === report.id && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="border-t border-white/10"
                            >
                                <div className="p-4 space-y-3">
                                    {report.comments.map((comment) => (
                                        <div key={comment.id} className="flex gap-3">
                                            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-lg">
                                                {comment.avatar}
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-medium text-white">{comment.user}</span>
                                                    <span className="text-white/40 text-xs">{comment.time}</span>
                                                </div>
                                                <p className="text-white/80 text-sm">{comment.content}</p>
                                                <button className="flex items-center gap-1 text-white/40 text-xs mt-1 hover:text-white/60">
                                                    <Heart className="w-3 h-3" /> {comment.likes}
                                                </button>
                                            </div>
                                        </div>
                                    ))}

                                    {/* Add Comment */}
                                    <div className="flex gap-2 mt-4">
                                        <input
                                            type="text"
                                            value={newComment}
                                            onChange={(e) => setNewComment(e.target.value)}
                                            placeholder="Thêm bình luận..."
                                            className="flex-1 px-4 py-2 rounded-xl bg-white/10 text-white placeholder:text-white/40 border border-white/10 focus:border-blue-500 outline-none"
                                        />
                                        <button className="px-4 py-2 rounded-xl bg-blue-500 text-white font-medium hover:bg-blue-600 transition-colors">
                                            Gửi
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            ))}
        </div>
    );
}

// =============================================================================
// CITY IMPACT DASHBOARD
// =============================================================================

export function CityImpactDashboard() {
    const [stats, setStats] = useState({
        livesImproved: 0,
        issuesFixed: 0,
        timeSaved: 0,
        economicValue: 0,
    });

    useEffect(() => {
        // Animate numbers on mount
        const interval = setInterval(() => {
            setStats(prev => ({
                livesImproved: Math.min(prev.livesImproved + 234, 12450),
                issuesFixed: Math.min(prev.issuesFixed + 89, 8934),
                timeSaved: Math.min(prev.timeSaved + 12, 456),
                economicValue: Math.min(prev.economicValue + 0.5, 23.5),
            }));
        }, 50);

        return () => clearInterval(interval);
    }, []);

    const impactCards = [
        { label: 'Người Dân Hưởng Lợi', value: stats.livesImproved.toLocaleString(), icon: <Heart className="w-6 h-6" />, color: 'from-red-500 to-pink-500' },
        { label: 'Sự Cố Đã Xử Lý', value: stats.issuesFixed.toLocaleString(), icon: <CheckCircle className="w-6 h-6" />, color: 'from-green-500 to-emerald-500' },
        { label: 'Giờ Tiết Kiệm', value: `${stats.timeSaved}h`, icon: <Clock className="w-6 h-6" />, color: 'from-blue-500 to-cyan-500' },
        { label: 'Giá Trị Kinh Tế', value: `${stats.economicValue.toFixed(1)} Tỷ`, icon: <TrendingUp className="w-6 h-6" />, color: 'from-yellow-500 to-orange-500' },
    ];

    return (
        <div className="rounded-2xl bg-gradient-to-br from-slate-900/90 to-slate-800/90 backdrop-blur-xl border border-white/10 p-6">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                <TrendingUp className="w-6 h-6 text-green-400" />
                Tác Động Xã Hội
            </h2>

            <div className="grid grid-cols-2 gap-4">
                {impactCards.map((card, index) => (
                    <motion.div
                        key={card.label}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.1 }}
                        className={`relative overflow-hidden rounded-xl bg-gradient-to-br ${card.color} p-4`}
                    >
                        <div className="absolute top-0 right-0 opacity-20">
                            {card.icon}
                        </div>
                        <div className="text-white/80 text-sm mb-1">{card.label}</div>
                        <div className="text-2xl font-bold text-white">{card.value}</div>
                    </motion.div>
                ))}
            </div>

            {/* City Health Score */}
            <div className="mt-6 p-4 rounded-xl bg-white/5">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-white/80">Chỉ Số Sức Khỏe Thành Phố</span>
                    <span className="text-2xl font-bold text-green-400">87%</span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                        className="h-full bg-gradient-to-r from-green-400 to-emerald-500 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: '87%' }}
                        transition={{ duration: 1.5, ease: 'easeOut' }}
                    />
                </div>
            </div>
        </div>
    );
}

export default { CitizenHeroCard, CommunitySocialFeed, CityImpactDashboard };
