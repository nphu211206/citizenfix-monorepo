import { useState, useEffect, useCallback } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import useSWR from 'swr';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutDashboard, FileText, Users, Settings, Bell, LogOut,
    CheckCircle, Clock, MapPin, Building2, Eye, Send, X,
    Shield, Activity, Zap, ChevronLeft, ChevronRight, Search, Filter, Plus,
    Sparkles, TrendingUp, BarChart3, Keyboard
} from 'lucide-react';
import { cn } from '@/lib/utils';
import api from '@/lib/api';
import AssignModal from './components/AssignModal';
import CityCommandMap from '../../components/CityCommandMap';
import AIInsightsPanel from '../../components/AIInsightsPanel';
import GamificationPanel from '../../components/GamificationPanel';
import VoiceAIAssistant from '../../components/VoiceAIAssistant';
import SocialImpactTracker from '../../components/SocialImpactTracker';
import CommandPalette from '../../components/CommandPalette';
import ParticleBackground from '../../components/ParticleBackground';
import NotificationCenter from '../../components/NotificationCenter';
import ThemeToggle from '../../components/ThemeToggle';
import LiveStatsTicker from '../../components/LiveStatsTicker';
import HolographicStatCard from '../../components/HolographicStatCard';
import { GlowingOrbs } from '../../components/effects';
import { toast } from 'react-hot-toast';

// Animation variants
const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.08 } }
};

const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
};

// View Report Modal
const ViewReportModal = ({ report, onClose }: { report: any, onClose: () => void }) => {
    if (!report) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white dark:bg-slate-900 w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden"
            >
                <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                    <div>
                        <span className="px-3 py-1 rounded-lg bg-blue-100 text-blue-700 text-xs font-bold uppercase">{report.status}</span>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-2">{report.title}</h3>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full">
                        <X className="w-6 h-6" />
                    </button>
                </div>
                <div className="p-6 space-y-4">
                    <div className="flex items-start gap-3">
                        <MapPin className="w-5 h-5 text-blue-500 mt-0.5" />
                        <span className="text-slate-600 dark:text-slate-300">{report.address}</span>
                    </div>
                    <p className="text-slate-500">{report.description}</p>
                    <div className="flex gap-3 pt-4">
                        <button onClick={() => { toast.success('Đã gửi phản hồi!'); onClose(); }} className="flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold">
                            Phản hồi
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default function AdminDashboard() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('dashboard');
    const [selectedReport, setSelectedReport] = useState<any>(null);
    const [assignModalOpen, setAssignModalOpen] = useState(false);
    const [viewModalOpen, setViewModalOpen] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);
    const [page, setPage] = useState(1);
    const LIMIT = 10;

    // Client-side date to avoid hydration mismatch
    const [currentDate, setCurrentDate] = useState('');
    useEffect(() => {
        setCurrentDate(new Date().toLocaleDateString('vi-VN', {
            weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
        }));
    }, []);

    const handleLogout = () => {
        if (typeof window !== 'undefined') {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('user');
            router.push('/login');
        }
    };

    // Data fetching
    const { data: statsData } = useSWR('/api/admin/stats', async (url) => (await api.get(url)).data);
    const { data: reportsData, mutate: mutateReports } = useSWR(
        ['/api/reports', page],
        async ([url, p]) => (await api.get(url, { params: { page: p, limit: LIMIT } })).data
    );

    const stats = statsData?.data || { totalReports: 0, pendingReports: 0, inProgressReports: 0, resolvedReports: 0 };
    const reports = Array.isArray(reportsData?.data) ? reportsData.data : (reportsData?.data?.reports || []);
    const totalPages = reportsData?.pagination?.totalPages || 1;

    const handleAssign = async (orgId: number, notes?: string) => {
        if (!selectedReport) return;
        try {
            await api.post(`/reports/${selectedReport.id}/assign`, { organizationId: orgId, notes });
            toast.success('Đã phân công thành công!');
            setAssignModalOpen(false);
            mutateReports();
        } catch (error) {
            toast.error('Lỗi khi phân công');
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-indigo-50/20 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 flex relative">
            <Head>
                <title>Command Center PRO | CitizenFix</title>
            </Head>

            {/* Particle Background */}
            <ParticleBackground />

            {/* Aurora Orbs Effect */}
            <GlowingOrbs variant="subtle" />

            {/* Sidebar */}
            <aside className="w-80 h-screen fixed z-30 flex flex-col bg-white/80 dark:bg-slate-900/90 backdrop-blur-2xl border-r border-slate-200/50 dark:border-slate-800">
                <div className="p-8">
                    <div className="flex items-center gap-4 mb-10">
                        <motion.div
                            initial={{ rotate: 0 }}
                            animate={{ rotate: 360 }}
                            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                            className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-600 shadow-xl shadow-blue-500/30 flex items-center justify-center text-white relative"
                        >
                            <Shield className="w-7 h-7 relative z-10" />
                            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-400 to-purple-600 blur opacity-50" />
                        </motion.div>
                        <div>
                            <h1 className="text-xl font-black bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                                CitizenFix
                            </h1>
                            <p className="text-xs font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-purple-500 uppercase tracking-widest">
                                PRO MASTER
                            </p>
                        </div>
                    </div>

                    <nav className="space-y-2">
                        {[
                            { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard /> },
                            { id: 'reports', label: 'Quản lý Báo cáo', icon: <FileText /> },
                            { id: 'organizations', label: 'Tổ chức', icon: <Building2 />, path: '/admin/organizations' },
                            { id: 'users', label: 'Cư dân', icon: <Users />, path: '/admin/users' },
                            { id: 'settings', label: 'Hệ thống', icon: <Settings />, path: '/admin/settings' },
                        ].map((navItem) => (
                            <button
                                key={navItem.id}
                                onClick={() => navItem.path ? router.push(navItem.path) : setActiveTab(navItem.id)}
                                className={cn(
                                    "w-full flex items-center gap-4 px-5 py-4 rounded-2xl font-bold transition-all relative overflow-hidden group",
                                    (activeTab === navItem.id && !navItem.path)
                                        ? "bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 text-white shadow-lg shadow-blue-500/30"
                                        : "text-slate-500 hover:text-slate-900 hover:bg-slate-100/50 dark:hover:bg-slate-800/50"
                                )}
                            >
                                {(activeTab === navItem.id && !navItem.path) && (
                                    <motion.div
                                        layoutId="sidebar-active"
                                        className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 rounded-2xl"
                                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                                    />
                                )}
                                <span className="relative z-10">{navItem.icon}</span>
                                <span className="relative z-10">{navItem.label}</span>
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Keyboard Shortcuts Hint */}
                <div className="px-8 mb-4">
                    <div className="p-3 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-slate-800 dark:to-slate-800 rounded-xl border border-blue-100 dark:border-slate-700">
                        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                            <Keyboard className="w-4 h-4" />
                            <span>Nhấn</span>
                            <kbd className="px-1.5 py-0.5 bg-white dark:bg-slate-700 rounded text-[10px] font-mono border">⌘K</kbd>
                            <span>để tìm kiếm</span>
                        </div>
                    </div>
                </div>

                <div className="mt-auto p-6 border-t border-slate-100 dark:border-slate-800">
                    <button onClick={handleLogout} className="flex items-center gap-3 text-slate-500 hover:text-red-500 transition-all w-full px-5 py-3 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-2xl font-medium">
                        <LogOut className="w-5 h-5" /> Đăng xuất
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 ml-80 relative z-10">
                {/* Header */}
                <header className="h-20 px-8 flex items-center justify-between sticky top-0 z-20 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border-b border-slate-200/50 dark:border-slate-800">
                    <div>
                        <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                            <Sparkles className="w-6 h-6 text-yellow-500" />
                            Command Center
                            <span className="text-xs px-2 py-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-bold ml-2">PRO</span>
                        </h2>
                        <p className="text-slate-500 text-sm">{currentDate || 'Đang tải...'}</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <ThemeToggle />
                        <CommandPalette stats={stats} />
                        <button
                            onClick={() => setShowNotifications(true)}
                            className="p-3 bg-white dark:bg-slate-800 rounded-full shadow-lg relative hover:scale-105 transition-transform"
                        >
                            <Bell className="w-5 h-5 text-slate-600" />
                            <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-[10px] text-white font-bold">3</span>
                        </button>
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 via-purple-500 to-indigo-600 flex items-center justify-center text-white font-bold shadow-lg shadow-purple-500/30">A</div>
                    </div>
                </header>

                <div className="p-8 space-y-8">
                    <AnimatePresence mode="wait">
                        {activeTab === 'dashboard' && (
                            <motion.div key="dashboard" variants={container} initial="hidden" animate="show" className="space-y-8">
                                {/* Live Stats Ticker */}
                                <motion.div variants={item}>
                                    <LiveStatsTicker />
                                </motion.div>

                                {/* Holographic Stats Row */}
                                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                                    <HolographicStatCard
                                        title="Tổng báo cáo"
                                        value={stats.totalReports}
                                        icon={<FileText />}
                                        color="blue"
                                        trend={12}
                                        subtitle="Tất cả báo cáo trong hệ thống"
                                    />
                                    <HolographicStatCard
                                        title="Đang chờ"
                                        value={stats.pendingReports}
                                        icon={<Clock />}
                                        color="orange"
                                        subtitle="Cần được xử lý"
                                    />
                                    <HolographicStatCard
                                        title="Đang xử lý"
                                        value={stats.inProgressReports}
                                        icon={<Activity />}
                                        color="purple"
                                        subtitle="Đội ngũ đang làm việc"
                                    />
                                    <HolographicStatCard
                                        title="Hoàn thành"
                                        value={stats.resolvedReports}
                                        icon={<CheckCircle />}
                                        color="green"
                                        trend={8}
                                        subtitle="Đã giải quyết thành công"
                                    />
                                </div>

                                {/* Main Grid: Map + AI */}
                                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                                    <motion.div variants={item} className="xl:col-span-2 h-[650px]">
                                        <CityCommandMap
                                            reports={reports}
                                            onSelectReport={(r) => { setSelectedReport(r); setViewModalOpen(true); }}
                                        />
                                    </motion.div>
                                    <div className="space-y-6">
                                        <motion.div variants={item}>
                                            <AIInsightsPanel stats={stats} />
                                        </motion.div>
                                    </div>
                                </div>

                                {/* Gamification */}
                                <motion.div variants={item}>
                                    <GamificationPanel />
                                </motion.div>

                                {/* Social Impact */}
                                <motion.div variants={item}>
                                    <SocialImpactTracker stats={stats} />
                                </motion.div>
                            </motion.div>
                        )}

                        {activeTab === 'reports' && (
                            <motion.div key="reports" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
                                <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex gap-4">
                                    <div className="relative flex-1">
                                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                        <input type="text" placeholder="Tìm kiếm..." className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-800 rounded-xl border-none focus:ring-2 focus:ring-blue-500" />
                                    </div>
                                    <button className="px-5 py-3 border border-slate-200 rounded-xl flex items-center gap-2 hover:bg-slate-50 font-bold">
                                        <Filter className="w-4 h-4" /> Lọc
                                    </button>
                                    <button className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl flex items-center gap-2 hover:opacity-90 font-bold shadow-lg shadow-blue-500/20">
                                        <Plus className="w-4 h-4" /> Tạo mới
                                    </button>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead className="bg-slate-50 dark:bg-slate-800/50 text-xs text-slate-500 uppercase font-bold">
                                            <tr>
                                                <th className="px-6 py-4 text-left">Báo cáo</th>
                                                <th className="px-6 py-4 text-left">Địa điểm</th>
                                                <th className="px-6 py-4 text-left">Mức độ</th>
                                                <th className="px-6 py-4 text-left">Trạng thái</th>
                                                <th className="px-6 py-4 text-right">Thao tác</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                            {reports.map((report: any) => (
                                                <tr key={report.id} className="hover:bg-blue-50/30 dark:hover:bg-slate-800/30 transition-colors group">
                                                    <td className="px-6 py-4">
                                                        <div className="font-bold text-slate-900 dark:text-white">{report.title}</div>
                                                        <div className="text-xs text-slate-400 font-mono">#{report.id.slice(0, 8)}</div>
                                                    </td>
                                                    <td className="px-6 py-4 max-w-xs truncate text-slate-600">{report.address}</td>
                                                    <td className="px-6 py-4">
                                                        <span className={cn("px-3 py-1 rounded-lg text-xs font-bold uppercase",
                                                            report.priority === 'critical' ? "bg-red-100 text-red-600" :
                                                                report.priority === 'high' ? "bg-orange-100 text-orange-600" : "bg-slate-100 text-slate-600"
                                                        )}>{report.priority}</span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center gap-2">
                                                            <div className={cn("w-2 h-2 rounded-full",
                                                                report.status === 'resolved' ? "bg-green-500" :
                                                                    report.status === 'in_progress' ? "bg-purple-500" : "bg-orange-500"
                                                            )} />
                                                            <span className="font-medium capitalize">{report.status}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <button onClick={() => { setSelectedReport(report); setViewModalOpen(true); }} className="p-2 rounded-lg hover:bg-white border border-transparent hover:border-slate-200 text-blue-600">
                                                                <Eye className="w-4 h-4" />
                                                            </button>
                                                            {report.status !== 'resolved' && (
                                                                <button onClick={() => { setSelectedReport(report); setAssignModalOpen(true); }} className="p-2 rounded-lg hover:bg-white border border-transparent hover:border-slate-200 text-purple-600">
                                                                    <Send className="w-4 h-4" />
                                                                </button>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50">
                                    <span className="text-sm text-slate-500">Trang {page} / {totalPages}</span>
                                    <div className="flex gap-2">
                                        <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-4 py-2 bg-white border border-slate-200 rounded-lg disabled:opacity-50 flex items-center gap-1 font-bold text-sm">
                                            <ChevronLeft className="w-4 h-4" /> Trước
                                        </button>
                                        <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-4 py-2 bg-white border border-slate-200 rounded-lg disabled:opacity-50 flex items-center gap-1 font-bold text-sm">
                                            Sau <ChevronRight className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </main>

            {/* Modals */}
            <AnimatePresence>
                {assignModalOpen && <AssignModal isOpen={assignModalOpen} onClose={() => setAssignModalOpen(false)} onAssign={handleAssign} />}
                {viewModalOpen && selectedReport && <ViewReportModal report={selectedReport} onClose={() => setViewModalOpen(false)} />}
            </AnimatePresence>

            {/* Notification Center */}
            <NotificationCenter isOpen={showNotifications} onClose={() => setShowNotifications(false)} />

            {/* Voice AI Assistant */}
            <VoiceAIAssistant />
        </div>
    );
}
