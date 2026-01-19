import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Layers, Eye, Send, X, AlertTriangle, CheckCircle, Clock, Zap, Building2, Filter } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Report {
    id: string;
    title: string;
    description?: string;
    address?: string;
    status: string;
    priority: string;
    location?: {
        latitude?: number;
        longitude?: number;
    };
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

type ViewMode = '2d' | '3d' | 'hologram';
type FilterStatus = 'all' | 'pending' | 'in_progress' | 'resolved' | 'critical';

export default function Map3DViewer({ reports, onSelectReport }: MapProps) {
    const [viewMode, setViewMode] = useState<ViewMode>('3d');
    const [selectedReport, setSelectedReport] = useState<Report | null>(null);
    const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');

    // Filter reports
    const filteredReports = useMemo(() => {
        if (filterStatus === 'all') return reports;
        if (filterStatus === 'critical') return reports.filter(r => r.priority === 'critical');
        return reports.filter(r => r.status === filterStatus);
    }, [reports, filterStatus]);

    // Calculate position based on actual coordinates or distribute evenly
    const getMarkerPosition = (report: Report, index: number) => {
        const lat = report.location?.latitude;
        const lng = report.location?.longitude;

        if (lat && lng) {
            // Normalize to viewport (assuming HCM area: 10.7-10.9, 106.6-106.8)
            const top = ((lat - 10.65) / 0.25) * 100;
            const left = ((lng - 106.55) / 0.25) * 100;
            return {
                top: `${Math.max(10, Math.min(85, top))}%`,
                left: `${Math.max(10, Math.min(85, left))}%`
            };
        }

        // Fallback: distribute in a pattern
        const row = Math.floor(index / 5);
        const col = index % 5;
        return {
            top: `${20 + row * 15}%`,
            left: `${15 + col * 15}%`
        };
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'resolved': return <CheckCircle className="w-3 h-3" />;
            case 'in_progress': return <Clock className="w-3 h-3" />;
            default: return <AlertTriangle className="w-3 h-3" />;
        }
    };

    const handleMarkerClick = (report: Report) => {
        setSelectedReport(report);
        onSelectReport?.(report);
    };

    return (
        <div className="relative w-full h-full min-h-[500px] bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-700/50 group">
            {/* Background Effects based on Mode */}
            <div className={cn(
                "absolute inset-0 transition-all duration-1000",
                viewMode === 'hologram'
                    ? "bg-[radial-gradient(ellipse_at_center,rgba(6,182,212,0.15),transparent_70%)]"
                    : "bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.08),transparent_70%)]"
            )} />

            {/* Grid */}
            <div className={cn(
                "absolute inset-0 transition-all duration-1000",
                viewMode === 'hologram'
                    ? "bg-[linear-gradient(rgba(6,182,212,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.1)_1px,transparent_1px)] bg-[size:30px_30px] animate-pulse"
                    : "bg-[linear-gradient(rgba(30,41,59,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(30,41,59,0.5)_1px,transparent_1px)] bg-[size:40px_40px] opacity-30"
            )} />

            {/* Simulated City Base (Street Map) */}
            <div className={cn(
                "absolute inset-0 transition-all duration-1000 opacity-40",
                viewMode === '3d' ? "transform perspective-[1000px] rotateX(45deg) scale-[1.3] translate-y-[15%]" : "",
                viewMode === 'hologram' ? "opacity-20" : ""
            )}>
                {/* Simulated streets */}
                <div className="absolute top-[30%] left-0 right-0 h-1 bg-slate-600/30 transform -rotate-3" />
                <div className="absolute top-[50%] left-0 right-0 h-1.5 bg-slate-500/40" />
                <div className="absolute top-[70%] left-0 right-0 h-0.5 bg-slate-600/30 transform rotate-2" />
                <div className="absolute left-[25%] top-0 bottom-0 w-0.5 bg-slate-600/30" />
                <div className="absolute left-[50%] top-0 bottom-0 w-1 bg-slate-500/40" />
                <div className="absolute left-[75%] top-0 bottom-0 w-0.5 bg-slate-600/30" />
            </div>

            {/* 3D Buildings (only in 3D/Hologram mode) */}
            {(viewMode === '3d' || viewMode === 'hologram') && (
                <div className="absolute inset-0 pointer-events-none overflow-hidden">
                    {[...Array(8)].map((_, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, scaleY: 0 }}
                            animate={{ opacity: viewMode === 'hologram' ? 0.8 : 0.5, scaleY: 1 }}
                            transition={{ delay: i * 0.1, duration: 0.8 }}
                            className={cn(
                                "absolute origin-bottom",
                                viewMode === 'hologram'
                                    ? "bg-gradient-to-t from-cyan-500/30 to-cyan-400/5 border border-cyan-400/30"
                                    : "bg-gradient-to-t from-blue-500/20 to-blue-400/5 border border-blue-400/20"
                            )}
                            style={{
                                left: `${15 + (i * 11)}%`,
                                bottom: `${25 + (i % 3) * 8}%`,
                                width: `${25 + (i % 3) * 10}px`,
                                height: `${40 + (i * 12)}px`,
                                boxShadow: viewMode === 'hologram'
                                    ? '0 0 20px rgba(6, 182, 212, 0.3)'
                                    : '0 0 15px rgba(59, 130, 246, 0.15)'
                            }}
                        />
                    ))}
                </div>
            )}

            {/* Report Markers */}
            <div className="absolute inset-0">
                {filteredReports.slice(0, 20).map((report, i) => {
                    const pos = getMarkerPosition(report, i);
                    const isSelected = selectedReport?.id === report.id;
                    const isCritical = report.priority === 'critical';

                    return (
                        <motion.div
                            key={report.id}
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: i * 0.05, type: 'spring' }}
                            className="absolute cursor-pointer z-10"
                            style={{ top: pos.top, left: pos.left }}
                            onClick={() => handleMarkerClick(report)}
                        >
                            {/* Pulse ring */}
                            <div className={cn(
                                "absolute -inset-3 rounded-full animate-ping",
                                isCritical ? "bg-red-500/50" : "bg-blue-500/30",
                                isSelected && "animate-none bg-yellow-500/50"
                            )} />

                            {/* Core marker */}
                            <motion.div
                                whileHover={{ scale: 1.3 }}
                                className={cn(
                                    "relative w-4 h-4 rounded-full border-2 border-white shadow-lg transition-all",
                                    isCritical ? "bg-red-500 shadow-red-500/50" :
                                        report.status === 'resolved' ? "bg-green-500 shadow-green-500/50" :
                                            report.status === 'in_progress' ? "bg-purple-500 shadow-purple-500/50" :
                                                "bg-blue-500 shadow-blue-500/50",
                                    isSelected && "ring-2 ring-yellow-400 ring-offset-2 ring-offset-slate-900 scale-125"
                                )}
                            >
                                {/* Hologram beam */}
                                {viewMode === 'hologram' && (
                                    <div className={cn(
                                        "absolute bottom-full left-1/2 -translate-x-1/2 w-0.5 h-8 mb-1",
                                        isCritical ? "bg-gradient-to-t from-red-500 to-transparent" : "bg-gradient-to-t from-cyan-400 to-transparent"
                                    )} />
                                )}
                            </motion.div>

                            {/* Hover tooltip */}
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 w-56 bg-slate-900/95 backdrop-blur-xl border border-slate-700 p-3 rounded-xl shadow-2xl opacity-0 hover:opacity-100 transition-all pointer-events-none z-50 translate-y-2 hover:translate-y-0">
                                <div className="flex justify-between items-start mb-2">
                                    <h4 className="font-bold text-white text-xs line-clamp-1 flex-1 mr-2">{report.title}</h4>
                                    <span className={cn(
                                        "text-[9px] px-1.5 py-0.5 rounded font-bold uppercase flex items-center gap-1",
                                        isCritical ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/20 text-blue-400'
                                    )}>
                                        {getStatusIcon(report.status)} {report.status}
                                    </span>
                                </div>
                                <p className="text-[10px] text-slate-400 line-clamp-2">{report.address || 'Chưa có địa chỉ'}</p>
                                <div className="mt-2 pt-2 border-t border-slate-700 flex justify-between text-[10px]">
                                    <span className="text-slate-500">{report.category?.name || 'Chung'}</span>
                                    <span className="text-cyan-400 font-medium">Click để xem →</span>
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {/* Control Panel - Top Right */}
            <div className="absolute top-4 right-4 flex flex-col gap-2 z-20">
                {/* View Mode Switcher */}
                <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-700 rounded-xl p-1 flex flex-col gap-1">
                    {(['2d', '3d', 'hologram'] as ViewMode[]).map((mode) => (
                        <button
                            key={mode}
                            onClick={() => setViewMode(mode)}
                            className={cn(
                                "px-3 py-2 rounded-lg text-xs font-bold uppercase transition-all flex items-center gap-2",
                                viewMode === mode
                                    ? mode === 'hologram'
                                        ? "bg-cyan-600 text-white shadow-lg shadow-cyan-500/30"
                                        : "bg-blue-600 text-white shadow-lg shadow-blue-500/30"
                                    : "text-slate-400 hover:text-white hover:bg-slate-800"
                            )}
                        >
                            <Layers className="w-4 h-4" />
                            {mode === 'hologram' ? 'Holo' : mode.toUpperCase()}
                        </button>
                    ))}
                </div>
            </div>

            {/* Filter Buttons - Top Left */}
            <div className="absolute top-4 left-4 z-20">
                <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-700 rounded-xl p-2 flex gap-2 flex-wrap max-w-xs">
                    {[
                        { key: 'all', label: 'Tất cả', color: 'blue' },
                        { key: 'pending', label: 'Chờ', color: 'orange' },
                        { key: 'in_progress', label: 'Đang xử lý', color: 'purple' },
                        { key: 'critical', label: 'Khẩn', color: 'red' },
                    ].map((f) => (
                        <button
                            key={f.key}
                            onClick={() => setFilterStatus(f.key as FilterStatus)}
                            className={cn(
                                "px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase transition-all",
                                filterStatus === f.key
                                    ? `bg-${f.color}-600 text-white`
                                    : "text-slate-400 hover:text-white bg-slate-800/50"
                            )}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Status Bar - Bottom Left */}
            <div className="absolute bottom-4 left-4 p-4 bg-slate-900/90 backdrop-blur-xl border-l-4 border-cyan-500 rounded-r-xl shadow-2xl z-20">
                <h3 className={cn(
                    "font-bold flex items-center gap-2 text-lg tracking-wide uppercase",
                    viewMode === 'hologram' ? "text-cyan-400" : "text-blue-400"
                )}>
                    <Zap className="w-5 h-5 animate-pulse" />
                    {viewMode === 'hologram' ? 'HOLOGRAM MODE' : 'INCIDENT MATRIX'}
                </h3>
                <p className="text-slate-400 text-xs mt-1 font-mono">
                    Tracking {filteredReports.length} nodes • Mode: {viewMode.toUpperCase()}
                </p>
            </div>

            {/* Selected Report Detail Panel - Bottom Right */}
            <AnimatePresence>
                {selectedReport && (
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 50 }}
                        className="absolute bottom-4 right-4 w-80 bg-slate-900/95 backdrop-blur-xl border border-slate-700 rounded-2xl shadow-2xl overflow-hidden z-30"
                    >
                        <div className="p-4 border-b border-slate-700 flex justify-between items-start">
                            <div>
                                <span className={cn(
                                    "px-2 py-0.5 rounded text-[10px] font-bold uppercase mb-1 inline-block",
                                    selectedReport.priority === 'critical' ? "bg-red-500/20 text-red-400" : "bg-blue-500/20 text-blue-400"
                                )}>
                                    {selectedReport.status}
                                </span>
                                <h4 className="font-bold text-white mt-1 line-clamp-2">{selectedReport.title}</h4>
                            </div>
                            <button
                                onClick={() => setSelectedReport(null)}
                                className="p-1.5 hover:bg-slate-700 rounded-lg transition-colors"
                            >
                                <X className="w-4 h-4 text-slate-400" />
                            </button>
                        </div>

                        <div className="p-4 space-y-3">
                            <div className="flex items-start gap-2 text-sm">
                                <MapPin className="w-4 h-4 text-slate-500 mt-0.5 shrink-0" />
                                <span className="text-slate-300">{selectedReport.address || 'Chưa cập nhật'}</span>
                            </div>

                            {selectedReport.description && (
                                <p className="text-xs text-slate-400 line-clamp-3">{selectedReport.description}</p>
                            )}

                            <div className="flex gap-2 pt-2">
                                <button
                                    onClick={() => onSelectReport?.(selectedReport)}
                                    className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                                >
                                    <Eye className="w-3.5 h-3.5" /> Chi tiết
                                </button>
                                <button className="flex-1 px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all">
                                    <Send className="w-3.5 h-3.5" /> Phân công
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
