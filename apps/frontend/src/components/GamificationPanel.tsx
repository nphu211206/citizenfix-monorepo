import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Trophy, Medal, Star, Crown, Flame, Award, TrendingUp,
    Users, Building2, Clock, CheckCircle, Zap, ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface CitizenRank {
    id: string;
    name: string;
    avatar: string;
    points: number;
    level: 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
    reportsCount: number;
    resolvedCount: number;
    streak: number;
    badges: string[];
}

interface OrgScore {
    id: number;
    name: string;
    code: string;
    responseTime: number; // minutes
    resolutionRate: number; // %
    satisfaction: number; // 1-5
    totalHandled: number;
}

export default function GamificationPanel() {
    const [activeTab, setActiveTab] = useState<'citizens' | 'orgs'>('citizens');

    // Mock citizen leaderboard
    const citizens: CitizenRank[] = [
        { id: '1', name: 'Nguyễn Văn Anh', avatar: 'A', points: 12500, level: 'diamond', reportsCount: 87, resolvedCount: 72, streak: 15, badges: ['🏆', '⚡', '🌟'] },
        { id: '2', name: 'Trần Thị Bích', avatar: 'B', points: 9800, level: 'platinum', reportsCount: 65, resolvedCount: 58, streak: 8, badges: ['🎯', '🔥'] },
        { id: '3', name: 'Lê Minh Châu', avatar: 'C', points: 7200, level: 'gold', reportsCount: 45, resolvedCount: 40, streak: 5, badges: ['⭐'] },
        { id: '4', name: 'Phạm Quốc Dũng', avatar: 'D', points: 5100, level: 'gold', reportsCount: 32, resolvedCount: 28, streak: 3, badges: ['🌙'] },
        { id: '5', name: 'Hoàng Thu Hà', avatar: 'H', points: 3400, level: 'silver', reportsCount: 21, resolvedCount: 18, streak: 2, badges: [] },
    ];

    // Mock org scoreboard
    const orgs: OrgScore[] = [
        { id: 1, name: 'Sở GTVT', code: 'SOGTVT', responseTime: 45, resolutionRate: 92, satisfaction: 4.5, totalHandled: 1250 },
        { id: 2, name: 'Công ty Môi trường', code: 'CTMT', responseTime: 60, resolutionRate: 88, satisfaction: 4.2, totalHandled: 890 },
        { id: 3, name: 'Điện lực TP', code: 'EVN', responseTime: 30, resolutionRate: 95, satisfaction: 4.7, totalHandled: 650 },
        { id: 4, name: 'Trung tâm Chống ngập', code: 'TTCN', responseTime: 90, resolutionRate: 78, satisfaction: 3.8, totalHandled: 320 },
        { id: 5, name: 'Chiếu sáng Công cộng', code: 'CTCS', responseTime: 120, resolutionRate: 85, satisfaction: 4.0, totalHandled: 420 },
    ];

    const getLevelColor = (level: string) => {
        switch (level) {
            case 'diamond': return 'from-cyan-400 to-blue-500';
            case 'platinum': return 'from-purple-400 to-indigo-500';
            case 'gold': return 'from-yellow-400 to-orange-500';
            case 'silver': return 'from-slate-300 to-slate-400';
            default: return 'from-amber-600 to-amber-700';
        }
    };

    const getLevelIcon = (level: string) => {
        switch (level) {
            case 'diamond': return <Crown className="w-4 h-4" />;
            case 'platinum': return <Trophy className="w-4 h-4" />;
            case 'gold': return <Medal className="w-4 h-4" />;
            case 'silver': return <Star className="w-4 h-4" />;
            default: return <Award className="w-4 h-4" />;
        }
    };

    return (
        <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-amber-900/30 rounded-3xl border border-slate-700/50 overflow-hidden">
            {/* Header with Tabs */}
            <div className="px-6 py-5 border-b border-slate-700/50">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-xl shadow-lg shadow-orange-500/30">
                            <Trophy className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h3 className="font-black text-white text-lg">BẢNG XẾP HẠNG</h3>
                            <p className="text-xs text-slate-400">Tháng này • Cập nhật realtime</p>
                        </div>
                    </div>
                </div>

                {/* Tab Buttons */}
                <div className="flex gap-2 bg-slate-800/50 p-1 rounded-xl">
                    <button
                        onClick={() => setActiveTab('citizens')}
                        className={cn(
                            "flex-1 px-4 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2",
                            activeTab === 'citizens'
                                ? "bg-gradient-to-r from-yellow-500 to-orange-500 text-white shadow-lg"
                                : "text-slate-400 hover:text-white hover:bg-slate-700/50"
                        )}
                    >
                        <Users className="w-4 h-4" /> Công dân VIP
                    </button>
                    <button
                        onClick={() => setActiveTab('orgs')}
                        className={cn(
                            "flex-1 px-4 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2",
                            activeTab === 'orgs'
                                ? "bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg"
                                : "text-slate-400 hover:text-white hover:bg-slate-700/50"
                        )}
                    >
                        <Building2 className="w-4 h-4" /> Tổ chức
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="p-4">
                <AnimatePresence mode="wait">
                    {activeTab === 'citizens' ? (
                        <motion.div
                            key="citizens"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="space-y-3"
                        >
                            {citizens.map((citizen, i) => (
                                <motion.div
                                    key={citizen.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    className={cn(
                                        "p-4 rounded-2xl border transition-all hover:scale-[1.02] cursor-pointer",
                                        i === 0 ? "bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border-yellow-500/30" :
                                            i === 1 ? "bg-gradient-to-r from-slate-500/10 to-slate-400/10 border-slate-400/30" :
                                                i === 2 ? "bg-gradient-to-r from-amber-600/10 to-amber-500/10 border-amber-500/30" :
                                                    "bg-slate-800/30 border-slate-700/50"
                                    )}
                                >
                                    <div className="flex items-center gap-4">
                                        {/* Rank Number */}
                                        <div className={cn(
                                            "w-8 h-8 rounded-lg flex items-center justify-center font-black text-lg",
                                            i === 0 ? "bg-yellow-500 text-white" :
                                                i === 1 ? "bg-slate-400 text-white" :
                                                    i === 2 ? "bg-amber-600 text-white" :
                                                        "bg-slate-700 text-slate-400"
                                        )}>
                                            {i + 1}
                                        </div>

                                        {/* Avatar */}
                                        <div className={cn(
                                            "w-12 h-12 rounded-full bg-gradient-to-br flex items-center justify-center text-white font-bold text-lg shadow-lg",
                                            getLevelColor(citizen.level)
                                        )}>
                                            {citizen.avatar}
                                        </div>

                                        {/* Info */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold text-white truncate">{citizen.name}</span>
                                                <div className={cn(
                                                    "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase flex items-center gap-1",
                                                    `bg-gradient-to-r ${getLevelColor(citizen.level)} text-white`
                                                )}>
                                                    {getLevelIcon(citizen.level)}
                                                    {citizen.level}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                                                <span>{citizen.reportsCount} báo cáo</span>
                                                <span>•</span>
                                                <span className="flex items-center gap-1 text-green-400">
                                                    <CheckCircle className="w-3 h-3" /> {citizen.resolvedCount} hoàn thành
                                                </span>
                                                {citizen.streak > 0 && (
                                                    <>
                                                        <span>•</span>
                                                        <span className="flex items-center gap-1 text-orange-400">
                                                            <Flame className="w-3 h-3" /> {citizen.streak} ngày liên tục
                                                        </span>
                                                    </>
                                                )}
                                            </div>
                                        </div>

                                        {/* Points & Badges */}
                                        <div className="text-right">
                                            <div className="font-black text-xl text-white">{citizen.points.toLocaleString()}</div>
                                            <div className="text-xs text-slate-400">điểm</div>
                                            <div className="flex gap-0.5 mt-1 justify-end">
                                                {citizen.badges.map((badge, j) => (
                                                    <span key={j} className="text-base">{badge}</span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </motion.div>
                    ) : (
                        <motion.div
                            key="orgs"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-3"
                        >
                            {orgs.sort((a, b) => b.satisfaction - a.satisfaction).map((org, i) => (
                                <motion.div
                                    key={org.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    className="p-4 rounded-2xl bg-slate-800/30 border border-slate-700/50 hover:border-blue-500/30 transition-all"
                                >
                                    <div className="flex items-center gap-4">
                                        {/* Rank */}
                                        <div className={cn(
                                            "w-8 h-8 rounded-lg flex items-center justify-center font-black text-lg",
                                            i === 0 ? "bg-blue-500 text-white" : "bg-slate-700 text-slate-400"
                                        )}>
                                            {i + 1}
                                        </div>

                                        {/* Info */}
                                        <div className="flex-1">
                                            <div className="font-bold text-white">{org.name}</div>
                                            <div className="text-xs text-slate-500">{org.code}</div>
                                        </div>

                                        {/* Metrics */}
                                        <div className="grid grid-cols-3 gap-4 text-center">
                                            <div>
                                                <div className="flex items-center justify-center gap-1 text-blue-400 font-bold">
                                                    <Clock className="w-3 h-3" /> {org.responseTime}p
                                                </div>
                                                <div className="text-[10px] text-slate-500">Phản hồi</div>
                                            </div>
                                            <div>
                                                <div className="flex items-center justify-center gap-1 text-green-400 font-bold">
                                                    <TrendingUp className="w-3 h-3" /> {org.resolutionRate}%
                                                </div>
                                                <div className="text-[10px] text-slate-500">Hoàn thành</div>
                                            </div>
                                            <div>
                                                <div className="flex items-center justify-center gap-1 text-yellow-400 font-bold">
                                                    <Star className="w-3 h-3" /> {org.satisfaction}
                                                </div>
                                                <div className="text-[10px] text-slate-500">Hài lòng</div>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-slate-700/50 bg-slate-900/50">
                <button className="w-full flex items-center justify-center gap-2 text-sm text-blue-400 font-medium hover:text-blue-300 transition-colors">
                    Xem bảng xếp hạng đầy đủ <ChevronRight className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
}
