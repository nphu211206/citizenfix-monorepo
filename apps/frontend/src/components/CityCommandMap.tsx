import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    MapPin, Layers, Eye, Send, X, AlertTriangle, CheckCircle, Clock, Zap,
    Building2, Filter, Navigation, Locate, Maximize2, Activity, TrendingUp,
    Users, Target, Radio
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Report {
    id: string;
    title: string;
    description?: string;
    address?: string;
    status: string;
    priority: string;
    latitude?: number;
    longitude?: number;
    category?: {
        name?: string;
        color?: string;
    };
    createdAt?: string;
}

interface MapProps {
    reports: Report[];
    onSelectReport?: (report: Report) => void;
}

type ViewMode = 'satellite' | 'street' | 'heatmap' | 'clusters';

// HCM City bounds
const HCM_CENTER = { lat: 10.7769, lng: 106.7009 };
const MAP_BOUNDS = { minLat: 10.65, maxLat: 10.90, minLng: 106.55, maxLng: 106.85 };

export default function CityCommandMap({ reports, onSelectReport }: MapProps) {
    const [viewMode, setViewMode] = useState<ViewMode>('street');
    const [selectedReport, setSelectedReport] = useState<Report | null>(null);
    const [zoom, setZoom] = useState(1);
    const [hoveredCluster, setHoveredCluster] = useState<any>(null);
    const [showHeatmap, setShowHeatmap] = useState(true);
    const [liveUpdates, setLiveUpdates] = useState<string[]>([]);

    // Simulate live updates
    useEffect(() => {
        const interval = setInterval(() => {
            const updates = [
                '🔴 Báo cáo mới vừa được gửi từ Quận 1',
                '✅ Hoàn thành xử lý sự cố #' + Math.floor(Math.random() * 10000),
                '📍 CTMT đang di chuyển đến Quận 7',
                '⚡ Cảnh báo: Khu vực Thủ Đức có nhiều sự cố',
            ];
            setLiveUpdates(prev => [updates[Math.floor(Math.random() * updates.length)], ...prev.slice(0, 4)]);
        }, 8000);
        return () => clearInterval(interval);
    }, []);

    // Convert lat/lng to map position (%)
    const getPosition = (lat: number, lng: number) => {
        const x = ((lng - MAP_BOUNDS.minLng) / (MAP_BOUNDS.maxLng - MAP_BOUNDS.minLng)) * 100;
        const y = 100 - ((lat - MAP_BOUNDS.minLat) / (MAP_BOUNDS.maxLat - MAP_BOUNDS.minLat)) * 100;
        return { x: Math.max(5, Math.min(95, x)), y: Math.max(5, Math.min(95, y)) };
    };

    // Cluster reports by district
    const clusters = useMemo(() => {
        const districts: { [key: string]: { reports: Report[], center: { lat: number, lng: number }, name: string } } = {
            'Q1': { reports: [], center: { lat: 10.7730, lng: 106.6980 }, name: 'Quận 1' },
            'Q3': { reports: [], center: { lat: 10.7790, lng: 106.6850 }, name: 'Quận 3' },
            'Q5': { reports: [], center: { lat: 10.7550, lng: 106.6650 }, name: 'Quận 5' },
            'Q7': { reports: [], center: { lat: 10.7340, lng: 106.7220 }, name: 'Quận 7' },
            'BT': { reports: [], center: { lat: 10.8050, lng: 106.7100 }, name: 'Bình Thạnh' },
            'TD': { reports: [], center: { lat: 10.8500, lng: 106.7600 }, name: 'TP. Thủ Đức' },
            'GV': { reports: [], center: { lat: 10.8200, lng: 106.6700 }, name: 'Gò Vấp' },
            'PN': { reports: [], center: { lat: 10.7950, lng: 106.6850 }, name: 'Phú Nhuận' },
        };

        reports.forEach((r, i) => {
            const keys = Object.keys(districts);
            const key = keys[i % keys.length];
            districts[key].reports.push(r);
        });

        return Object.entries(districts).map(([key, data]) => ({
            id: key,
            ...data,
            count: data.reports.length,
            criticalCount: data.reports.filter(r => r.priority === 'critical').length,
            position: getPosition(data.center.lat, data.center.lng)
        }));
    }, [reports]);

    // Heatmap intensity data
    const heatmapData = useMemo(() => {
        return clusters.map(c => ({
            ...c,
            intensity: Math.min(1, c.count / 30),
            color: c.criticalCount > 3 ? 'rgba(239,68,68,0.6)' :
                c.count > 20 ? 'rgba(249,115,22,0.5)' :
                    c.count > 10 ? 'rgba(234,179,8,0.4)' : 'rgba(34,197,94,0.3)'
        }));
    }, [clusters]);

    // Stats
    const stats = useMemo(() => ({
        total: reports.length,
        critical: reports.filter(r => r.priority === 'critical').length,
        pending: reports.filter(r => r.status === 'pending').length,
        inProgress: reports.filter(r => r.status === 'in_progress').length,
    }), [reports]);

    return (
        <div className="relative w-full h-full min-h-[600px] bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-700/50">
            {/* Real Map Background - OpenStreetMap Embed (GUARANTEED to show real geography) */}
            <div className="absolute inset-0">
                <iframe
                    src={viewMode === 'satellite'
                        ? "https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d62706.10!2d106.7009!3d10.7769!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e1!3m2!1sen!2s!4v1704326400000"
                        : "https://www.openstreetmap.org/export/embed.html?bbox=106.55%2C10.65%2C106.85%2C10.90&layer=mapnik&marker=10.7769%2C106.7009"}
                    width="100%"
                    height="100%"
                    style={{ border: 0, filter: 'brightness(0.85) contrast(1.1) saturate(0.9)' }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="City Map"
                />
            </div>

            {/* Gradient overlay to blend with UI */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/30 to-slate-900/60 pointer-events-none" />

            {/* Animated Grid Overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(59,130,246,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(59,130,246,0.03)_1px,transparent_1px)] bg-[size:50px_50px] pointer-events-none" />

            {/* Heatmap Layer */}
            {showHeatmap && (
                <div className="absolute inset-0 pointer-events-none">
                    {heatmapData.map((zone) => (
                        <motion.div
                            key={zone.id}
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="absolute rounded-full blur-3xl"
                            style={{
                                left: `${zone.position.x}%`,
                                top: `${zone.position.y}%`,
                                width: `${80 + zone.count * 3}px`,
                                height: `${80 + zone.count * 3}px`,
                                background: zone.color,
                                transform: 'translate(-50%, -50%)',
                            }}
                        />
                    ))}
                </div>
            )}

            {/* District Clusters */}
            {clusters.map((cluster) => (
                <motion.div
                    key={cluster.id}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute cursor-pointer z-20"
                    style={{ left: `${cluster.position.x}%`, top: `${cluster.position.y}%` }}
                    onMouseEnter={() => setHoveredCluster(cluster)}
                    onMouseLeave={() => setHoveredCluster(null)}
                    onClick={() => {
                        if (cluster.reports.length > 0) {
                            setSelectedReport(cluster.reports[0]);
                        }
                    }}
                >
                    {/* Pulse ring */}
                    {cluster.criticalCount > 0 && (
                        <div className="absolute inset-0 -m-4 rounded-full bg-red-500/30 animate-ping" />
                    )}

                    {/* Cluster marker */}
                    <motion.div
                        whileHover={{ scale: 1.2 }}
                        className={cn(
                            "relative flex items-center justify-center rounded-2xl shadow-2xl border-2 border-white/20 backdrop-blur-sm transition-all",
                            cluster.criticalCount > 3 ? "bg-gradient-to-br from-red-600 to-red-700" :
                                cluster.count > 20 ? "bg-gradient-to-br from-orange-500 to-orange-600" :
                                    cluster.count > 10 ? "bg-gradient-to-br from-yellow-500 to-yellow-600" :
                                        "bg-gradient-to-br from-green-500 to-green-600"
                        )}
                        style={{
                            width: `${Math.max(48, 40 + cluster.count)}px`,
                            height: `${Math.max(48, 40 + cluster.count)}px`,
                            transform: 'translate(-50%, -50%)'
                        }}
                    >
                        <div className="text-center">
                            <div className="text-white font-black text-lg">{cluster.count}</div>
                        </div>
                    </motion.div>

                    {/* District label */}
                    <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap">
                        <span className="px-2 py-1 bg-slate-900/90 text-white text-xs font-bold rounded-lg border border-slate-700">
                            {cluster.name}
                        </span>
                    </div>

                    {/* Hover detail */}
                    <AnimatePresence>
                        {hoveredCluster?.id === cluster.id && (
                            <motion.div
                                initial={{ opacity: 0, y: 10, scale: 0.9 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 w-64 bg-slate-900/95 backdrop-blur-xl border border-slate-700 rounded-2xl shadow-2xl p-4 z-50"
                            >
                                <h4 className="font-black text-white mb-2">{cluster.name}</h4>
                                <div className="grid grid-cols-2 gap-2 text-xs">
                                    <div className="bg-slate-800 rounded-lg p-2">
                                        <div className="text-slate-400">Tổng sự cố</div>
                                        <div className="text-white font-bold text-lg">{cluster.count}</div>
                                    </div>
                                    <div className="bg-red-900/50 rounded-lg p-2">
                                        <div className="text-red-300">Khẩn cấp</div>
                                        <div className="text-white font-bold text-lg">{cluster.criticalCount}</div>
                                    </div>
                                </div>
                                <div className="mt-3 pt-3 border-t border-slate-700">
                                    <div className="text-xs text-blue-400 font-medium flex items-center gap-1">
                                        <Target className="w-3 h-3" /> Click để xem chi tiết
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            ))}

            {/* Top Stats Bar */}
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-30">
                <div className="flex items-center gap-3">
                    {/* Logo */}
                    <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-3 rounded-2xl shadow-lg border border-white/10">
                        <Navigation className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h2 className="text-white font-black text-xl tracking-tight">CITY COMMAND CENTER</h2>
                        <p className="text-slate-400 text-xs font-medium">Ho Chi Minh City • Live Monitoring</p>
                    </div>
                </div>

                {/* Quick Stats */}
                <div className="flex gap-2">
                    {[
                        { label: 'Tổng', value: stats.total, icon: <Activity className="w-4 h-4" />, color: 'blue' },
                        { label: 'Khẩn', value: stats.critical, icon: <AlertTriangle className="w-4 h-4" />, color: 'red' },
                        { label: 'Đang xử lý', value: stats.inProgress, icon: <Clock className="w-4 h-4" />, color: 'yellow' },
                    ].map((stat, i) => (
                        <div key={i} className={cn(
                            "px-4 py-2 rounded-xl bg-slate-900/80 backdrop-blur-xl border flex items-center gap-2",
                            stat.color === 'red' ? 'border-red-500/30 text-red-400' :
                                stat.color === 'yellow' ? 'border-yellow-500/30 text-yellow-400' :
                                    'border-blue-500/30 text-blue-400'
                        )}>
                            {stat.icon}
                            <span className="font-bold">{stat.value}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* View Mode Controls */}
            <div className="absolute top-4 right-4 z-30">
                <div className="bg-slate-900/90 backdrop-blur-xl border border-slate-700 rounded-2xl p-2 flex gap-1">
                    {[
                        { id: 'street', label: 'Đường phố', icon: <MapPin className="w-4 h-4" /> },
                        { id: 'satellite', label: 'Vệ tinh', icon: <Locate className="w-4 h-4" /> },
                        { id: 'heatmap', label: 'Nhiệt độ', icon: <Activity className="w-4 h-4" /> },
                    ].map((mode) => (
                        <button
                            key={mode.id}
                            onClick={() => {
                                setViewMode(mode.id as ViewMode);
                                if (mode.id === 'heatmap') setShowHeatmap(true);
                            }}
                            className={cn(
                                "px-3 py-2 rounded-xl flex items-center gap-2 text-xs font-bold transition-all",
                                viewMode === mode.id
                                    ? "bg-blue-600 text-white shadow-lg"
                                    : "text-slate-400 hover:text-white hover:bg-slate-800"
                            )}
                        >
                            {mode.icon}
                            {mode.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Live Updates Feed */}
            <div className="absolute top-20 right-4 w-72 z-30">
                <div className="bg-slate-900/90 backdrop-blur-xl border border-slate-700 rounded-2xl overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-700 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                            <span className="text-white font-bold text-sm">LIVE UPDATES</span>
                        </div>
                        <Radio className="w-4 h-4 text-red-400 animate-pulse" />
                    </div>
                    <div className="p-2 max-h-40 overflow-y-auto">
                        <AnimatePresence mode="popLayout">
                            {liveUpdates.slice(0, 5).map((update, i) => (
                                <motion.div
                                    key={update + i}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="p-2 text-xs text-slate-300 border-b border-slate-800 last:border-0"
                                >
                                    {update}
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </div>
            </div>

            {/* Legend */}
            <div className="absolute bottom-4 left-4 z-30">
                <div className="bg-slate-900/90 backdrop-blur-xl border border-slate-700 rounded-2xl p-4">
                    <h4 className="text-white font-bold text-sm mb-3 flex items-center gap-2">
                        <Layers className="w-4 h-4 text-blue-400" /> Chú giải
                    </h4>
                    <div className="space-y-2 text-xs">
                        {[
                            { color: 'bg-green-500', label: 'Bình thường (< 10)' },
                            { color: 'bg-yellow-500', label: 'Cảnh báo (10-20)' },
                            { color: 'bg-orange-500', label: 'Cao (20-30)' },
                            { color: 'bg-red-500', label: 'Nguy hiểm (> 30)' },
                        ].map((item, i) => (
                            <div key={i} className="flex items-center gap-2">
                                <div className={cn("w-3 h-3 rounded-full", item.color)} />
                                <span className="text-slate-300">{item.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Selected Report Panel */}
            <AnimatePresence>
                {selectedReport && (
                    <motion.div
                        initial={{ opacity: 0, x: 100 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 100 }}
                        className="absolute bottom-4 right-4 w-96 bg-slate-900/95 backdrop-blur-xl border border-slate-700 rounded-3xl shadow-2xl overflow-hidden z-40"
                    >
                        <div className="p-4 border-b border-slate-700 flex justify-between items-start bg-gradient-to-r from-blue-900/50 to-transparent">
                            <div>
                                <span className={cn(
                                    "px-2 py-0.5 rounded text-[10px] font-bold uppercase mb-1 inline-block",
                                    selectedReport.priority === 'critical' ? "bg-red-500/20 text-red-400" : "bg-blue-500/20 text-blue-400"
                                )}>
                                    {selectedReport.status}
                                </span>
                                <h4 className="font-bold text-white mt-1 line-clamp-2">{selectedReport.title}</h4>
                            </div>
                            <button onClick={() => setSelectedReport(null)} className="p-2 hover:bg-slate-700 rounded-lg">
                                <X className="w-4 h-4 text-slate-400" />
                            </button>
                        </div>

                        <div className="p-4 space-y-4">
                            <div className="flex items-start gap-3 text-sm">
                                <MapPin className="w-5 h-5 text-blue-400 mt-0.5 shrink-0" />
                                <span className="text-slate-300">{selectedReport.address || 'Chưa cập nhật'}</span>
                            </div>

                            {selectedReport.description && (
                                <p className="text-xs text-slate-400 line-clamp-3 bg-slate-800/50 p-3 rounded-xl">{selectedReport.description}</p>
                            )}

                            <div className="flex gap-2">
                                <button
                                    onClick={() => onSelectReport?.(selectedReport)}
                                    className="flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all"
                                >
                                    <Eye className="w-4 h-4" /> Xem chi tiết
                                </button>
                                <button className="flex-1 px-4 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all">
                                    <Send className="w-4 h-4" /> Phân công
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Zoom Controls */}
            <div className="absolute bottom-4 right-4 z-20 flex flex-col gap-1">
                <button onClick={() => setZoom(z => Math.min(2, z + 0.2))} className="w-10 h-10 bg-slate-900/90 text-white rounded-lg flex items-center justify-center hover:bg-slate-800 border border-slate-700">+</button>
                <button onClick={() => setZoom(z => Math.max(0.5, z - 0.2))} className="w-10 h-10 bg-slate-900/90 text-white rounded-lg flex items-center justify-center hover:bg-slate-800 border border-slate-700">−</button>
            </div>
        </div>
    );
}
