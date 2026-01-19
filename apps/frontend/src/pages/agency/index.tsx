// Agency Portal ULTRA PRO MASTER - Explosive Edition
import { useState, useEffect, useMemo, useCallback } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import useSWR from 'swr';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutDashboard, ClipboardList, Users, Bell, LogOut, Search,
    MapPin, CheckCircle, Clock, AlertTriangle, FileText, X,
    ChevronRight, Building2, ArrowRight, Activity, Zap,
    Target, TrendingUp, Award, Timer, Send, Sparkles, BarChart3,
    Eye, Star, ArrowUpRight, Filter, RefreshCw, Download, Plus,
    ChevronDown, Calendar, PieChart, Layers, Trophy, Brain, Radio,
    Rocket, Crown, Gem, Command, Mic, Bot, Keyboard, StickyNote, Map
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { cn } from '@/lib/utils';
import api from '@/lib/api';
import {
    AgencyStatCard, PriorityBadge, StatusBadge, PerformanceRing, TaskCard, MiniChart, container, item
} from '@/components/agency/AgencyComponents';
import {
    ActivityPulse, AITaskPrioritizer, GamificationBadges, SLACountdown,
    TeamWorkloadChart, QuickActionsBar, AgencyLeaderboard
} from '@/components/agency/AgencyProComponents';
import {
    FloatingParticles, NeonStatCard, HoloRing, LivePulse, AuroraBackground,
    GlowCard, SparkleEffect, WaveAnimation
} from '@/components/agency/UltraProComponents';
import {
    VoiceCommandAssistant, InteractiveTaskMap, CalendarView, AIChatbot,
    WeatherWidget, QuickNotes, KeyboardShortcuts
} from '@/components/agency/UltimateFeatures';

// Types
interface User {
    id: string;
    fullName: string;
    email: string;
    role: string;
    organization?: { id: number; code: string; name: string; };
}

interface Report {
    id: string;
    reportNumber: string;
    title: string;
    description: string;
    address: string;
    status: 'pending' | 'confirmed' | 'in_progress' | 'resolved' | 'rejected';
    priority: 'low' | 'medium' | 'high' | 'critical';
    createdAt: string;
    category?: string;
    categoryColor?: string;
}

interface AgencyStats {
    totalReports: number;
    pendingReports: number;
    inProgressReports: number;
    resolvedReports: number;
    completionRate: number;
    avgResolutionHours: number;
    weeklyTrend: number;
    satisfactionRate: number;
}

interface TeamMember {
    id: string;
    fullName: string;
    email: string;
    role: string;
    assignedTasks: number;
    completedTasks: number;
    isActive: boolean;
}

// Main Page
export default function AgencyPortal() {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [activeTab, setActiveTab] = useState('dashboard');
    const [selectedReport, setSelectedReport] = useState<Report | null>(null);
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [statusNote, setStatusNote] = useState('');
    const [newStatus, setNewStatus] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [filterPriority, setFilterPriority] = useState('all');

    // NEW: Ultimate Features State
    const [isVoiceOpen, setIsVoiceOpen] = useState(false);
    const [isChatbotOpen, setIsChatbotOpen] = useState(false);
    const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
    const [showMap, setShowMap] = useState(false);
    const [showCalendar, setShowCalendar] = useState(false);
    const [currentDate, setCurrentDate] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    // Client date
    useEffect(() => {
        setCurrentDate(new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
    }, []);

    // Auth Check
    useEffect(() => {
        const checkAuth = async () => {
            const token = localStorage.getItem('accessToken');
            if (!token) { router.push('/login'); return; }
            try {
                const res = await api.get('/auth/me');
                const userData = res.data.data;
                if (userData.role !== 'staff' && userData.role !== 'admin') {
                    toast.error('Không có quyền truy cập');
                    router.push('/');
                    return;
                }
                setUser(userData);
                setIsLoading(false);
            } catch { router.push('/login'); }
        };
        checkAuth();
    }, [router]);

    const orgId = user?.organization?.id;

    // Fetch all data using SWR
    const { data: statsData, mutate: refetchStats } = useSWR(
        orgId ? `/api/agency/stats?organizationId=${orgId}` : null,
        async (url) => (await api.get(url)).data.data
    );

    const { data: performanceData } = useSWR(
        orgId ? `/api/agency/performance?organizationId=${orgId}` : null,
        async (url) => (await api.get(url)).data.data
    );

    const { data: teamData } = useSWR(
        orgId ? `/api/agency/team?organizationId=${orgId}` : null,
        async (url) => (await api.get(url)).data.data
    );

    const { data: analyticsData } = useSWR(
        orgId ? `/api/agency/analytics?organizationId=${orgId}` : null,
        async (url) => (await api.get(url)).data.data
    );

    const { data: rankingsData } = useSWR(
        orgId ? `/api/agency/rankings?organizationId=${orgId}` : null,
        async (url) => (await api.get(url)).data.data
    );

    const { data: reportsData, mutate: refetchReports } = useSWR(
        orgId ? `/api/reports?organizationId=${orgId}&limit=100` : null,
        async (url) => (await api.get(url)).data
    );

    const reports: Report[] = reportsData?.data || [];
    const stats: AgencyStats = statsData || { totalReports: 0, pendingReports: 0, inProgressReports: 0, resolvedReports: 0, completionRate: 0, avgResolutionHours: 0, weeklyTrend: 0, satisfactionRate: 0 };
    const team: TeamMember[] = teamData?.members || [];

    // Filtered reports
    const filteredReports = useMemo(() => {
        return reports.filter((r) => {
            const matchSearch = r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                r.address.toLowerCase().includes(searchQuery.toLowerCase());
            const matchStatus = filterStatus === 'all' || r.status === filterStatus;
            const matchPriority = filterPriority === 'all' || r.priority === filterPriority;
            return matchSearch && matchStatus && matchPriority;
        });
    }, [reports, searchQuery, filterStatus, filterPriority]);

    // Update Status
    const handleUpdateStatus = async () => {
        if (!selectedReport || !newStatus) return;
        try {
            await api.put(`/reports/${selectedReport.id}`, { status: newStatus, resolutionNotes: statusNote });
            toast.success('Cập nhật thành công!');
            setIsUpdateModalOpen(false);
            setNewStatus('');
            setStatusNote('');
            refetchReports();
            refetchStats();
        } catch { toast.error('Lỗi khi cập nhật'); }
    };

    const handleLogout = () => { localStorage.clear(); router.push('/login'); };
    const handleRefresh = () => { refetchStats(); refetchReports(); toast.success('Đang cập nhật...'); };

    if (isLoading || !user) return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center">
            <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full"
            />
        </div>
    );

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-[#0a0f1e] to-slate-950 flex relative overflow-hidden">
            <Head><title>Agency Command Center ULTRA | CitizenFix PRO</title></Head>

            {/* Ultra Premium Background Effects */}
            <FloatingParticles />
            <AuroraBackground />

            {/* Ambient Glow */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '1s' }} />
                <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-pink-500/10 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '2s' }} />
            </div>

            {/* Ultra PRO Sidebar */}
            <aside className="w-72 h-screen fixed z-30 flex flex-col bg-gradient-to-b from-slate-900/98 via-slate-950/98 to-slate-900/98 backdrop-blur-3xl border-r border-cyan-500/10">
                {/* Sidebar glow effect */}
                <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/5 via-transparent to-purple-500/5 pointer-events-none" />

                <div className="relative p-6 border-b border-white/5">
                    <div className="flex items-center gap-4">
                        <motion.div
                            animate={{
                                rotate: [0, 5, -5, 0],
                                boxShadow: [
                                    '0 0 20px rgba(34,211,238,0.3)',
                                    '0 0 40px rgba(34,211,238,0.5)',
                                    '0 0 20px rgba(34,211,238,0.3)'
                                ]
                            }}
                            transition={{ duration: 3, repeat: Infinity }}
                            className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-400 via-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-2xl"
                        >
                            <Rocket className="w-7 h-7" />
                        </motion.div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h1 className="text-xl font-black bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                                    Agency Portal
                                </h1>
                                <span className="px-2 py-0.5 bg-gradient-to-r from-amber-400 to-orange-500 text-[10px] font-black text-white rounded-md animate-pulse">
                                    ULTRA
                                </span>
                            </div>
                            <p className="text-xs text-cyan-400/60 truncate max-w-[140px] mt-0.5">
                                {user.organization?.name || 'Loading...'}
                            </p>
                        </div>
                    </div>
                </div>

                <nav className="flex-1 p-4 space-y-2 relative">
                    {[
                        { id: 'dashboard', label: 'Command Center', icon: <LayoutDashboard className="w-5 h-5" />, glow: 'cyan' },
                        { id: 'tasks', label: 'Nhiệm vụ', icon: <ClipboardList className="w-5 h-5" />, badge: stats.pendingReports, glow: 'orange' },
                        { id: 'team', label: 'Đội ngũ Elite', icon: <Users className="w-5 h-5" />, badge: team.length, glow: 'purple' },
                        { id: 'analytics', label: 'AI Analytics', icon: <Brain className="w-5 h-5" />, glow: 'pink' },
                    ].map((navItem) => (
                        <motion.button
                            key={navItem.id}
                            onClick={() => setActiveTab(navItem.id)}
                            whileHover={{ scale: 1.02, x: 5 }}
                            whileTap={{ scale: 0.98 }}
                            className={cn(
                                "w-full flex items-center gap-3 px-4 py-3.5 rounded-xl font-semibold transition-all relative overflow-hidden",
                                activeTab === navItem.id
                                    ? "bg-gradient-to-r from-cyan-500/20 to-purple-500/20 text-white border border-cyan-500/30"
                                    : "text-white/50 hover:text-white hover:bg-white/5"
                            )}
                            style={{
                                boxShadow: activeTab === navItem.id ? `0 0 30px rgba(34,211,238,0.2), inset 0 0 20px rgba(34,211,238,0.05)` : 'none'
                            }}
                        >
                            {activeTab === navItem.id && (
                                <motion.div
                                    layoutId="activeTab"
                                    className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 to-purple-500/10 rounded-xl"
                                    transition={{ type: 'spring', bounce: 0.2 }}
                                />
                            )}
                            <span className={cn(
                                "relative z-10",
                                activeTab === navItem.id ? "text-cyan-400" : ""
                            )}>{navItem.icon}</span>
                            <span className="relative z-10 flex-1 text-left">{navItem.label}</span>
                            {navItem.badge !== undefined && navItem.badge > 0 && (
                                <span className={cn(
                                    "relative z-10 px-2.5 py-1 rounded-lg text-xs font-bold",
                                    activeTab === navItem.id
                                        ? "bg-cyan-500/30 text-cyan-300 border border-cyan-500/30"
                                        : "bg-white/10 text-white/70"
                                )}>{navItem.badge}</span>
                            )}
                        </motion.button>
                    ))}
                </nav>

                {/* Ultra Ranking Card */}
                {rankingsData && (
                    <div className="px-4 pb-4">
                        <GlowCard color="mixed">
                            <div className="p-4">
                                <div className="flex items-center gap-2 text-amber-400 font-bold text-sm mb-3">
                                    <Crown className="w-5 h-5" />
                                    <span>Xếp hạng đơn vị</span>
                                    <LivePulse isLive={true} />
                                </div>
                                <div className="flex items-center gap-4">
                                    <motion.div
                                        animate={{ scale: [1, 1.05, 1] }}
                                        transition={{ duration: 2, repeat: Infinity }}
                                        className="text-5xl font-black bg-gradient-to-br from-amber-300 via-yellow-400 to-orange-500 bg-clip-text text-transparent"
                                        style={{ textShadow: '0 0 40px rgba(251,191,36,0.3)' }}
                                    >
                                        #{rankingsData.currentRank}
                                    </motion.div>
                                    <div className="text-sm">
                                        <div className="text-white/50">trong {rankingsData.totalOrganizations} đơn vị</div>
                                        <div className="flex items-center gap-1 text-emerald-400 font-bold">
                                            <TrendingUp className="w-4 h-4" />
                                            Top {Math.round((rankingsData.currentRank / rankingsData.totalOrganizations) * 100)}%
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </GlowCard>
                    </div>
                )}

                <div className="p-4 border-t border-white/5">
                    <motion.button
                        onClick={handleLogout}
                        whileHover={{ scale: 1.02, backgroundColor: 'rgba(239, 68, 68, 0.1)' }}
                        className="flex items-center gap-3 text-white/40 hover:text-red-400 transition-all w-full px-4 py-3 rounded-xl font-medium"
                    >
                        <LogOut className="w-5 h-5" /> Đăng xuất
                    </motion.button>
                </div>
            </aside>

            {/* Main */}
            <main className="flex-1 ml-72 relative z-10">
                {/* Ultra Premium Header */}
                <header className="h-20 px-6 flex items-center justify-between sticky top-0 z-20 bg-slate-900/80 backdrop-blur-2xl border-b border-cyan-500/10">
                    {/* Gradient line at top */}
                    <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />

                    <div>
                        <motion.h2
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="text-2xl font-black text-white flex items-center gap-3"
                        >
                            <motion.div
                                animate={{ rotate: [0, 360] }}
                                transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                            >
                                <Sparkles className="w-6 h-6 text-cyan-400" />
                            </motion.div>
                            <span className="bg-gradient-to-r from-white via-cyan-200 to-white bg-clip-text text-transparent">
                                {activeTab === 'dashboard' ? 'Command Center' :
                                    activeTab === 'tasks' ? 'Mission Control' :
                                        activeTab === 'team' ? 'Elite Team Hub' : 'AI Analytics'}
                            </span>
                            <span className="px-2 py-0.5 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 text-cyan-400 text-xs font-bold rounded-lg border border-cyan-500/30">
                                PRO
                            </span>
                        </motion.h2>
                        <p className="text-cyan-400/50 text-sm mt-0.5">{currentDate || 'Đang tải...'}</p>
                    </div>
                    <div className="flex items-center gap-3">
                        {/* Command Palette Hint */}
                        <motion.div
                            whileHover={{ scale: 1.05 }}
                            className="hidden lg:flex items-center gap-2 px-3 py-2 bg-white/5 rounded-xl border border-white/10 cursor-pointer"
                        >
                            <Command className="w-4 h-4 text-white/40" />
                            <span className="text-white/40 text-sm">Press</span>
                            <kbd className="px-1.5 py-0.5 bg-white/10 rounded text-white/60 text-xs font-mono">⌘K</kbd>
                        </motion.div>

                        <motion.button
                            whileHover={{ scale: 1.1, rotate: 180 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={handleRefresh}
                            className="p-3 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 transition-all"
                        >
                            <RefreshCw className="w-4 h-4 text-cyan-400" />
                        </motion.button>
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            className="p-3 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 relative"
                        >
                            <Bell className="w-4 h-4 text-cyan-400" />
                            <motion.span
                                animate={{ scale: [1, 1.2, 1] }}
                                transition={{ duration: 1, repeat: Infinity }}
                                className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-red-500 to-pink-500 rounded-full flex items-center justify-center text-[10px] text-white font-bold shadow-lg shadow-red-500/50"
                            >3</motion.span>
                        </motion.button>

                        {/* Premium User Profile */}
                        <motion.div
                            whileHover={{ scale: 1.02 }}
                            className="flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-white/5 to-white/10 rounded-xl border border-white/10 cursor-pointer"
                        >
                            <div className="relative">
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-lg shadow-cyan-500/30">
                                    {user.fullName.charAt(0)}
                                </div>
                                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-slate-900" />
                            </div>
                            <div className="hidden md:block">
                                <div className="font-bold text-sm text-white">{user.fullName}</div>
                                <div className="text-xs text-cyan-400/60 flex items-center gap-1">
                                    <Crown className="w-3 h-3" />
                                    {user.role === 'staff' ? 'Elite Staff' : 'Commander'}
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </header>

                <div className="p-6">
                    <AnimatePresence mode="wait">
                        {/* Dashboard Tab */}
                        {activeTab === 'dashboard' && (
                            <motion.div key="dashboard" variants={container} initial="hidden" animate="show" className="space-y-6">
                                {/* Ultra PRO Stats Grid */}
                                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
                                    <NeonStatCard
                                        title="Tổng nhiệm vụ"
                                        value={stats.totalReports}
                                        icon={<Target className="w-7 h-7" />}
                                        color="cyan"
                                        trend={stats.weeklyTrend}
                                        subtitle="Assigned to your unit"
                                    />
                                    <NeonStatCard
                                        title="Chờ xử lý"
                                        value={stats.pendingReports}
                                        icon={<Clock className="w-7 h-7" />}
                                        color="orange"
                                        subtitle="Cần xử lý ngay"
                                        pulse={stats.pendingReports > 0}
                                    />
                                    <NeonStatCard
                                        title="Đang thực hiện"
                                        value={stats.inProgressReports}
                                        icon={<Zap className="w-7 h-7" />}
                                        color="purple"
                                        subtitle="In active progress"
                                    />
                                    <NeonStatCard
                                        title="Hoàn thành"
                                        value={stats.resolvedReports}
                                        icon={<CheckCircle className="w-7 h-7" />}
                                        color="green"
                                        trend={stats.completionRate > 50 ? Math.round(stats.completionRate / 5) : undefined}
                                        subtitle="Successfully resolved"
                                    />
                                </div>

                                {/* Performance & Tasks */}
                                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                                    {/* Ultra Performance Panel */}
                                    <GlowCard color="cyan">
                                        <div className="p-6">
                                            <h3 className="font-bold text-white mb-6 flex items-center gap-2">
                                                <Gem className="w-5 h-5 text-cyan-400" />
                                                <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                                                    Hiệu suất Elite
                                                </span>
                                            </h3>
                                            <div className="flex justify-around mb-6">
                                                <HoloRing value={stats.satisfactionRate || 0} label="Hài lòng" color="cyan" size="md" />
                                                <HoloRing value={stats.completionRate || 0} label="Hoàn thành" color="purple" size="md" />
                                            </div>
                                            <div className="space-y-3 pt-5 border-t border-white/10">
                                                <div className="flex items-center justify-between text-sm">
                                                    <span className="text-white/50 flex items-center gap-2"><Timer className="w-4 h-4 text-cyan-400" /> Thời gian TB</span>
                                                    <span className="font-bold text-white">{stats.avgResolutionHours || 0}h</span>
                                                </div>
                                                <div className="flex items-center justify-between text-sm">
                                                    <span className="text-white/50 flex items-center gap-2"><Star className="w-4 h-4 text-yellow-400" /> Đánh giá</span>
                                                    <span className="font-bold text-yellow-400">{performanceData?.rating || 4.5}/5.0</span>
                                                </div>
                                                <div className="flex items-center justify-between text-sm">
                                                    <span className="text-white/50 flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-400" /> SLA</span>
                                                    <span className="font-bold text-emerald-400">{performanceData?.slaCompliance || 95}%</span>
                                                </div>
                                            </div>
                                        </div>
                                    </GlowCard>

                                    {/* Recent Tasks - Enhanced */}
                                    <GlowCard color="purple" className="xl:col-span-2">
                                        <div className="p-5 border-b border-white/10 flex justify-between items-center">
                                            <h3 className="font-bold text-white flex items-center gap-2">
                                                <Layers className="w-5 h-5 text-purple-400" />
                                                <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                                                    Nhiệm vụ gần đây
                                                </span>
                                            </h3>
                                            <button onClick={() => setActiveTab('tasks')} className="text-cyan-400 font-semibold hover:text-cyan-300 flex items-center gap-1 text-sm">
                                                Xem tất cả <ArrowRight className="w-4 h-4" />
                                            </button>
                                        </div>
                                        <div className="divide-y divide-white/5 max-h-[350px] overflow-y-auto">
                                            {reports.slice(0, 5).map((report, idx) => (
                                                <motion.div
                                                    key={report.id}
                                                    initial={{ opacity: 0, x: -20 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    transition={{ delay: idx * 0.1 }}
                                                    className="p-4 hover:bg-white/5 transition-colors flex items-center gap-4 cursor-pointer"
                                                    onClick={() => { setSelectedReport(report); setIsViewModalOpen(true); }}
                                                >
                                                    <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center",
                                                        report.priority === 'critical' ? 'bg-red-500/20' : report.priority === 'high' ? 'bg-orange-500/20' : 'bg-cyan-500/20'
                                                    )}>
                                                        <FileText className={cn("w-5 h-5",
                                                            report.priority === 'critical' ? 'text-red-400' : report.priority === 'high' ? 'text-orange-400' : 'text-cyan-400'
                                                        )} />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <h4 className="font-semibold text-white truncate text-sm">{report.title}</h4>
                                                        <div className="flex items-center gap-2 text-xs text-white/50 mt-0.5">
                                                            <MapPin className="w-3 h-3" />
                                                            <span className="truncate">{report.address}</span>
                                                        </div>
                                                    </div>
                                                    <StatusBadge status={report.status} />
                                                </motion.div>
                                            ))}
                                            {reports.length === 0 && (
                                                <div className="p-10 text-center text-white/40">
                                                    <ClipboardList className="w-10 h-10 mx-auto mb-2 opacity-50" />
                                                    Chưa có nhiệm vụ nào
                                                </div>
                                            )}
                                        </div>
                                    </GlowCard>
                                </div>

                                {/* NEW: Ultimate Widgets Row */}
                                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-5">
                                    {/* Interactive Map */}
                                    <div className="xl:col-span-2">
                                        <InteractiveTaskMap />
                                    </div>

                                    {/* Calendar View */}
                                    <CalendarView />

                                    {/* Weather + Quick Notes */}
                                    <div className="space-y-5">
                                        <WeatherWidget />
                                        <QuickNotes />
                                    </div>
                                </div>

                                {/* Quick Stats Row */}
                                {analyticsData && (
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                        <motion.div variants={item} className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800">
                                            <div className="text-xs font-bold text-slate-500 uppercase mb-2">Theo loại</div>
                                            <div className="space-y-1">
                                                {analyticsData.byCategory?.slice(0, 3).map((cat: any, i: number) => (
                                                    <div key={i} className="flex items-center justify-between text-sm">
                                                        <span className="text-slate-600 truncate">{cat.name}</span>
                                                        <span className="font-bold" style={{ color: cat.color }}>{cat.value}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </motion.div>
                                        <motion.div variants={item} className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800">
                                            <div className="text-xs font-bold text-slate-500 uppercase mb-2">Theo khu vực</div>
                                            <div className="space-y-1">
                                                {analyticsData.byArea?.slice(0, 3).map((area: any, i: number) => (
                                                    <div key={i} className="flex items-center justify-between text-sm">
                                                        <span className="text-slate-600 truncate">{area.name}</span>
                                                        <span className="font-bold text-cyan-600">{area.value}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </motion.div>
                                        <motion.div variants={item} className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800">
                                            <div className="text-xs font-bold text-slate-500 uppercase mb-2">Xu hướng 7 ngày</div>
                                            <MiniChart data={performanceData?.dailyTrend?.map((d: any) => d.total) || [1, 2, 3, 2, 4, 3, 5]} color="bg-gradient-to-t from-cyan-500 to-blue-500" />
                                        </motion.div>
                                        <motion.div variants={item} className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800">
                                            <div className="text-xs font-bold text-slate-500 uppercase mb-2">Giờ cao điểm</div>
                                            <MiniChart data={analyticsData.byHour?.slice(6, 18).map((h: any) => h.count) || [1, 3, 5, 8, 6, 7, 9, 8, 5, 4, 3, 2]} color="bg-gradient-to-t from-purple-500 to-pink-500" />
                                        </motion.div>
                                    </div>
                                )}
                            </motion.div>
                        )}

                        {/* Tasks Tab */}
                        {activeTab === 'tasks' && (
                            <motion.div key="tasks" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                                {/* Filters */}
                                <div className="flex flex-wrap gap-3 items-center bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
                                    <div className="relative flex-1 min-w-[200px]">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <input
                                            type="text"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            placeholder="Tìm kiếm nhiệm vụ..."
                                            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl border-0 focus:ring-2 focus:ring-cyan-500 outline-none text-sm"
                                        />
                                    </div>
                                    <select
                                        value={filterStatus}
                                        onChange={(e) => setFilterStatus(e.target.value)}
                                        className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl font-medium text-sm cursor-pointer"
                                    >
                                        <option value="all">Tất cả trạng thái</option>
                                        <option value="pending">Chờ xử lý</option>
                                        <option value="confirmed">Đã tiếp nhận</option>
                                        <option value="in_progress">Đang xử lý</option>
                                        <option value="resolved">Hoàn thành</option>
                                    </select>
                                    <select
                                        value={filterPriority}
                                        onChange={(e) => setFilterPriority(e.target.value)}
                                        className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl font-medium text-sm cursor-pointer"
                                    >
                                        <option value="all">Tất cả ưu tiên</option>
                                        <option value="critical">Khẩn cấp</option>
                                        <option value="high">Cao</option>
                                        <option value="medium">Trung bình</option>
                                        <option value="low">Thấp</option>
                                    </select>
                                    <div className="text-sm text-slate-500">
                                        <span className="font-bold text-slate-900 dark:text-white">{filteredReports.length}</span> nhiệm vụ
                                    </div>
                                </div>

                                {/* Task Cards Grid */}
                                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                                    {filteredReports.map((report) => (
                                        <TaskCard
                                            key={report.id}
                                            report={report}
                                            onUpdate={() => { setSelectedReport(report); setNewStatus(report.status); setIsUpdateModalOpen(true); }}
                                            onView={() => { setSelectedReport(report); setIsViewModalOpen(true); }}
                                        />
                                    ))}
                                </div>
                                {filteredReports.length === 0 && (
                                    <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
                                        <Search className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                                        <p className="text-slate-500">Không tìm thấy nhiệm vụ nào</p>
                                    </div>
                                )}
                            </motion.div>
                        )}

                        {/* Team Tab - PRO ENHANCED */}
                        {activeTab === 'team' && (
                            <motion.div key="team" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                                {/* Team Stats */}
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                    <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-5 text-white">
                                        <div className="flex items-center gap-3 mb-3">
                                            <Users className="w-8 h-8 opacity-80" />
                                            <span className="text-white/80 font-medium">Tổng thành viên</span>
                                        </div>
                                        <div className="text-4xl font-black">{team.length}</div>
                                    </div>
                                    <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-5 text-white">
                                        <div className="flex items-center gap-3 mb-3">
                                            <CheckCircle className="w-8 h-8 opacity-80" />
                                            <span className="text-white/80 font-medium">Đang hoạt động</span>
                                        </div>
                                        <div className="text-4xl font-black">{team.filter(m => m.isActive).length}</div>
                                    </div>
                                    <div className="bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl p-5 text-white">
                                        <div className="flex items-center gap-3 mb-3">
                                            <Target className="w-8 h-8 opacity-80" />
                                            <span className="text-white/80 font-medium">Tổng nhiệm vụ</span>
                                        </div>
                                        <div className="text-4xl font-black">{team.reduce((s, m) => s + m.assignedTasks, 0)}</div>
                                    </div>
                                    <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-5 text-white">
                                        <div className="flex items-center gap-3 mb-3">
                                            <Trophy className="w-8 h-8 opacity-80" />
                                            <span className="text-white/80 font-medium">Hoàn thành</span>
                                        </div>
                                        <div className="text-4xl font-black">{team.reduce((s, m) => s + m.completedTasks, 0)}</div>
                                    </div>
                                </div>

                                {/* Gamification Badges */}
                                <GamificationBadges />

                                {/* Team Workload */}
                                <TeamWorkloadChart members={team.map(m => ({
                                    id: m.id,
                                    name: m.fullName,
                                    assigned: m.assignedTasks,
                                    completed: m.completedTasks,
                                    inProgress: m.assignedTasks - m.completedTasks,
                                    avgTime: 2.5,
                                    rating: 4.5,
                                    streak: 3
                                }))} />

                                {/* Team Members List */}
                                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                                    <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                                        <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                            <Users className="w-5 h-5 text-cyan-500" /> Danh sách thành viên ({team.length})
                                        </h3>
                                    </div>
                                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                                        {team.map((member, idx) => (
                                            <motion.div
                                                key={member.id}
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: idx * 0.1 }}
                                                className="p-4 flex items-center gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                                            >
                                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-500 to-indigo-600 flex items-center justify-center text-white font-bold text-lg shadow-lg">
                                                    {member.fullName.charAt(0)}
                                                </div>
                                                <div className="flex-1">
                                                    <h4 className="font-semibold text-slate-900 dark:text-white">{member.fullName}</h4>
                                                    <p className="text-sm text-slate-500">{member.email}</p>
                                                </div>
                                                <div className="hidden md:flex items-center gap-6">
                                                    <div className="text-center">
                                                        <div className="text-lg font-bold text-slate-900 dark:text-white">{member.assignedTasks}</div>
                                                        <div className="text-xs text-slate-500">Được giao</div>
                                                    </div>
                                                    <div className="text-center">
                                                        <div className="text-lg font-bold text-green-600">{member.completedTasks}</div>
                                                        <div className="text-xs text-slate-500">Hoàn thành</div>
                                                    </div>
                                                    <div className="text-center">
                                                        <div className="text-lg font-bold text-cyan-600">
                                                            {member.assignedTasks > 0 ? Math.round((member.completedTasks / member.assignedTasks) * 100) : 0}%
                                                        </div>
                                                        <div className="text-xs text-slate-500">Hiệu suất</div>
                                                    </div>
                                                </div>
                                                <span className={cn(
                                                    "px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1",
                                                    member.isActive
                                                        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                                        : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                                                )}>
                                                    <span className={cn("w-2 h-2 rounded-full", member.isActive ? "bg-green-500 animate-pulse" : "bg-slate-400")} />
                                                    {member.isActive ? 'Đang hoạt động' : 'Offline'}
                                                </span>
                                            </motion.div>
                                        ))}
                                        {team.length === 0 && (
                                            <div className="p-10 text-center text-slate-400">
                                                <Users className="w-10 h-10 mx-auto mb-2 opacity-50" />
                                                Chưa có thành viên nào
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {/* Analytics Tab - PRO ENHANCED */}
                        {activeTab === 'analytics' && (
                            <motion.div key="analytics" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                                {/* Top Row: AI + Activity */}
                                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                                    <AITaskPrioritizer />
                                    <ActivityPulse />
                                </div>

                                {/* SLA + Leaderboard */}
                                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                                    <SLACountdown />
                                    <AgencyLeaderboard currentOrgCode={user?.organization?.code} />
                                </div>

                                {/* Original Analytics Charts */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {/* Category Distribution */}
                                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
                                        <h3 className="font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                                            <PieChart className="w-5 h-5 text-purple-500" /> Phân bố theo loại
                                        </h3>
                                        <div className="space-y-3">
                                            {analyticsData?.byCategory?.map((cat: any, i: number) => (
                                                <div key={i}>
                                                    <div className="flex justify-between text-sm mb-1">
                                                        <span className="text-slate-600 dark:text-slate-300">{cat.name}</span>
                                                        <span className="font-bold text-slate-900 dark:text-white">{cat.value}</span>
                                                    </div>
                                                    <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                                        <motion.div
                                                            initial={{ width: 0 }}
                                                            animate={{ width: `${(cat.value / (analyticsData?.byCategory?.reduce((a: number, b: any) => a + b.value, 0) || 1)) * 100}%` }}
                                                            transition={{ duration: 1, delay: i * 0.1 }}
                                                            className="h-full rounded-full"
                                                            style={{ backgroundColor: cat.color }}
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Area Distribution */}
                                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
                                        <h3 className="font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                                            <MapPin className="w-5 h-5 text-cyan-500" /> Phân bố theo khu vực
                                        </h3>
                                        <div className="space-y-3">
                                            {analyticsData?.byArea?.map((area: any, i: number) => (
                                                <div key={i}>
                                                    <div className="flex justify-between text-sm mb-1">
                                                        <span className="text-slate-600 dark:text-slate-300">{area.name}</span>
                                                        <span className="font-bold text-slate-900 dark:text-white">{area.value}</span>
                                                    </div>
                                                    <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                                        <motion.div
                                                            initial={{ width: 0 }}
                                                            animate={{ width: `${(area.value / (analyticsData?.byArea?.reduce((a: number, b: any) => a + b.value, 0) || 1)) * 100}%` }}
                                                            transition={{ duration: 1, delay: i * 0.1 }}
                                                            className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-500"
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Priority Distribution */}
                                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
                                        <h3 className="font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                                            <AlertTriangle className="w-5 h-5 text-orange-500" /> Phân bố theo ưu tiên
                                        </h3>
                                        {performanceData?.priorityDistribution && (
                                            <div className="grid grid-cols-2 gap-3">
                                                {Object.entries(performanceData.priorityDistribution).map(([key, val]: [string, any]) => (
                                                    <motion.div
                                                        key={key}
                                                        initial={{ scale: 0 }}
                                                        animate={{ scale: 1 }}
                                                        transition={{ type: 'spring', stiffness: 200 }}
                                                        className={cn("p-4 rounded-xl text-center",
                                                            key === 'critical' ? 'bg-gradient-to-br from-red-50 to-pink-50 dark:from-red-900/20 dark:to-pink-900/20' :
                                                                key === 'high' ? 'bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20' :
                                                                    key === 'medium' ? 'bg-gradient-to-br from-yellow-50 to-lime-50 dark:from-yellow-900/20 dark:to-lime-900/20' :
                                                                        'bg-gradient-to-br from-slate-50 to-gray-50 dark:from-slate-800 dark:to-gray-800'
                                                        )}
                                                    >
                                                        <div className={cn("text-3xl font-black",
                                                            key === 'critical' ? 'text-red-600' :
                                                                key === 'high' ? 'text-orange-600' :
                                                                    key === 'medium' ? 'text-yellow-600' : 'text-slate-600'
                                                        )}>{val}</div>
                                                        <div className="text-xs font-semibold text-slate-500 capitalize">
                                                            {key === 'critical' ? 'Khẩn cấp' : key === 'high' ? 'Cao' : key === 'medium' ? 'Trung bình' : 'Thấp'}
                                                        </div>
                                                    </motion.div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Monthly Comparison */}
                                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
                                        <h3 className="font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                                            <Calendar className="w-5 h-5 text-green-500" /> So sánh tháng
                                        </h3>
                                        {performanceData?.monthlyComparison && (
                                            <div className="flex items-center justify-around py-4">
                                                <div className="text-center">
                                                    <motion.div
                                                        initial={{ scale: 0 }}
                                                        animate={{ scale: 1 }}
                                                        className="text-4xl font-black text-slate-900 dark:text-white"
                                                    >
                                                        {performanceData.monthlyComparison.lastMonth}
                                                    </motion.div>
                                                    <div className="text-sm text-slate-500">Tháng trước</div>
                                                </div>
                                                <motion.div
                                                    initial={{ scale: 0, rotate: -180 }}
                                                    animate={{ scale: 1, rotate: 0 }}
                                                    className={cn("px-4 py-2 rounded-full text-lg font-bold flex items-center gap-1",
                                                        performanceData.monthlyComparison.change >= 0
                                                            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                                            : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                                                    )}
                                                >
                                                    {performanceData.monthlyComparison.change >= 0 ? <TrendingUp className="w-5 h-5" /> : <TrendingUp className="w-5 h-5 rotate-180" />}
                                                    {performanceData.monthlyComparison.change >= 0 ? '+' : ''}{performanceData.monthlyComparison.change}%
                                                </motion.div>
                                                <div className="text-center">
                                                    <motion.div
                                                        initial={{ scale: 0 }}
                                                        animate={{ scale: 1 }}
                                                        transition={{ delay: 0.2 }}
                                                        className="text-4xl font-black text-cyan-600"
                                                    >
                                                        {performanceData.monthlyComparison.thisMonth}
                                                    </motion.div>
                                                    <div className="text-sm text-slate-500">Tháng này</div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Export Button */}
                                <div className="flex justify-end">
                                    <button className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all flex items-center gap-2">
                                        <Download className="w-5 h-5" />
                                        Xuất báo cáo PDF
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </main>

            {/* Update Modal */}
            <AnimatePresence>
                {isUpdateModalOpen && selectedReport && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-lg shadow-2xl"
                        >
                            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Cập nhật trạng thái</h3>
                                <button onClick={() => setIsUpdateModalOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            <div className="p-5 space-y-4">
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Trạng thái mới</label>
                                    <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-cyan-500 outline-none font-medium">
                                        <option value="confirmed">Đã tiếp nhận</option>
                                        <option value="in_progress">Đang xử lý</option>
                                        <option value="resolved">Đã hoàn thành</option>
                                        <option value="rejected">Từ chối</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Ghi chú</label>
                                    <textarea value={statusNote} onChange={(e) => setStatusNote(e.target.value)} placeholder="Nhập ghi chú về quá trình xử lý..." className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-2 focus:ring-cyan-500 outline-none h-24 resize-none" />
                                </div>
                            </div>
                            <div className="p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex justify-end gap-3 rounded-b-2xl">
                                <button onClick={() => setIsUpdateModalOpen(false)} className="px-4 py-2 text-slate-600 font-semibold hover:bg-slate-200 rounded-xl">Hủy</button>
                                <button onClick={handleUpdateStatus} className="px-5 py-2 bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-bold rounded-xl shadow-lg">Cập nhật</button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* View Modal */}
            <AnimatePresence>
                {isViewModalOpen && selectedReport && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-2xl shadow-2xl"
                        >
                            <div className="p-5 border-b border-slate-200 dark:border-slate-800">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <span className="text-xs font-mono text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">{selectedReport.reportNumber}</span>
                                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-2">{selectedReport.title}</h3>
                                    </div>
                                    <button onClick={() => setIsViewModalOpen(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full">
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                            <div className="p-5 space-y-4">
                                <div className="flex items-center gap-3">
                                    <StatusBadge status={selectedReport.status} />
                                    <PriorityBadge priority={selectedReport.priority} />
                                </div>
                                <div className="flex items-start gap-2 text-slate-600 dark:text-slate-300">
                                    <MapPin className="w-5 h-5 shrink-0 mt-0.5" />
                                    <span>{selectedReport.address}</span>
                                </div>
                                <p className="text-slate-500">{selectedReport.description}</p>
                            </div>
                            <div className="p-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex justify-end gap-3 rounded-b-2xl">
                                <button onClick={() => setIsViewModalOpen(false)} className="px-4 py-2 text-slate-600 font-semibold hover:bg-slate-200 rounded-xl">Đóng</button>
                                <button onClick={() => { setIsViewModalOpen(false); setNewStatus(selectedReport.status); setIsUpdateModalOpen(true); }} className="px-5 py-2 bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-bold rounded-xl shadow-lg">
                                    Cập nhật trạng thái
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Ultimate Features - Floating Action Buttons */}
            <div className="fixed bottom-6 right-6 z-40 flex flex-col gap-3">
                {/* AI Chatbot Button */}
                <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setIsChatbotOpen(!isChatbotOpen)}
                    className={cn(
                        "w-14 h-14 rounded-2xl flex items-center justify-center shadow-2xl transition-all",
                        isChatbotOpen
                            ? "bg-gradient-to-r from-red-500 to-pink-600 shadow-red-500/30"
                            : "bg-gradient-to-r from-purple-500 to-indigo-600 shadow-purple-500/30"
                    )}
                >
                    {isChatbotOpen ? <X className="w-6 h-6 text-white" /> : <Bot className="w-6 h-6 text-white" />}
                </motion.button>

                {/* Voice Command Button */}
                <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setIsVoiceOpen(true)}
                    className="w-14 h-14 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center shadow-2xl shadow-cyan-500/30"
                >
                    <Mic className="w-6 h-6 text-white" />
                </motion.button>

                {/* Keyboard Shortcuts Button */}
                <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setIsShortcutsOpen(true)}
                    className="w-14 h-14 rounded-2xl bg-gradient-to-r from-slate-600 to-slate-700 flex items-center justify-center shadow-2xl shadow-slate-500/30"
                >
                    <Keyboard className="w-6 h-6 text-white" />
                </motion.button>
            </div>

            {/* Voice Command Modal */}
            <AnimatePresence>
                <VoiceCommandAssistant
                    isOpen={isVoiceOpen}
                    onClose={() => setIsVoiceOpen(false)}
                    onCommand={(cmd, action) => {
                        toast.success(`Đã nhận lệnh: ${cmd}`);
                        if (action === 'view_tasks') setActiveTab('tasks');
                        if (action === 'team') setActiveTab('team');
                        setIsVoiceOpen(false);
                    }}
                />
            </AnimatePresence>

            {/* AI Chatbot */}
            <AnimatePresence>
                <AIChatbot isOpen={isChatbotOpen} onClose={() => setIsChatbotOpen(false)} />
            </AnimatePresence>

            {/* Keyboard Shortcuts Modal */}
            <AnimatePresence>
                <KeyboardShortcuts isOpen={isShortcutsOpen} onClose={() => setIsShortcutsOpen(false)} />
            </AnimatePresence>
        </div>
    );
}
