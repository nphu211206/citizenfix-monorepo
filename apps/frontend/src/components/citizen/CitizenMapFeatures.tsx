'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Map, Layers, Navigation, Maximize2, Filter,
    AlertTriangle, CheckCircle, Clock, Flame,
    Eye, ChevronRight, X, Locate
} from 'lucide-react';

// =============================================================================
// LIVE CITY MAP WITH HEATMAP
// =============================================================================

interface MapMarker {
    id: string;
    lat: number;
    lng: number;
    title: string;
    category: string;
    status: 'pending' | 'in_progress' | 'resolved';
    priority: 'low' | 'medium' | 'high' | 'critical';
    upvotes: number;
}

export function LiveCityMap() {
    const [viewMode, setViewMode] = useState<'map' | 'satellite' | 'heatmap'>('map');
    const [selectedMarker, setSelectedMarker] = useState<MapMarker | null>(null);
    const [filter, setFilter] = useState<string>('all');
    const [isFullscreen, setIsFullscreen] = useState(false);

    const markers: MapMarker[] = [
        { id: '1', lat: 10.82, lng: 106.63, title: 'Đèn đường hỏng', category: 'Chiếu sáng', status: 'pending', priority: 'high', upvotes: 45 },
        { id: '2', lat: 10.78, lng: 106.70, title: 'Ổ gà lớn', category: 'Đường xá', status: 'in_progress', priority: 'critical', upvotes: 89 },
        { id: '3', lat: 10.75, lng: 106.65, title: 'Ngập nước', category: 'Thoát nước', status: 'resolved', priority: 'medium', upvotes: 23 },
        { id: '4', lat: 10.80, lng: 106.68, title: 'Cây đổ', category: 'Cây xanh', status: 'pending', priority: 'high', upvotes: 67 },
        { id: '5', lat: 10.77, lng: 106.72, title: 'Rác thải', category: 'Môi trường', status: 'in_progress', priority: 'medium', upvotes: 34 },
    ];

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'resolved': return <CheckCircle className="w-4 h-4 text-green-400" />;
            case 'in_progress': return <Clock className="w-4 h-4 text-yellow-400" />;
            default: return <AlertTriangle className="w-4 h-4 text-red-400" />;
        }
    };

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'critical': return '#FF0000';
            case 'high': return '#FF6B00';
            case 'medium': return '#FFD700';
            default: return '#00FF00';
        }
    };

    const filteredMarkers = filter === 'all'
        ? markers
        : markers.filter(m => m.status === filter);

    return (
        <motion.div
            layout
            className={`relative rounded-2xl overflow-hidden bg-slate-900/90 border border-white/10 ${isFullscreen ? 'fixed inset-4 z-50' : 'h-[500px]'
                }`}
        >
            {/* Map Container */}
            <div className="absolute inset-0">
                {/* Real Map Background using iframe */}
                <iframe
                    src="https://www.openstreetmap.org/export/embed.html?bbox=106.5%2C10.7%2C106.8%2C10.9&layer=mapnik"
                    className="w-full h-full border-0"
                    style={{ filter: viewMode === 'satellite' ? 'saturate(1.2)' : 'none' }}
                />

                {/* Heatmap Overlay */}
                {viewMode === 'heatmap' && (
                    <div className="absolute inset-0 pointer-events-none">
                        {markers.map((marker, i) => (
                            <motion.div
                                key={marker.id}
                                className="absolute rounded-full"
                                style={{
                                    left: `${20 + i * 15}%`,
                                    top: `${30 + (i % 3) * 20}%`,
                                    width: `${50 + marker.upvotes}px`,
                                    height: `${50 + marker.upvotes}px`,
                                    background: `radial-gradient(circle, ${getPriorityColor(marker.priority)}80 0%, transparent 70%)`,
                                }}
                                animate={{
                                    scale: [1, 1.2, 1],
                                    opacity: [0.6, 0.8, 0.6],
                                }}
                                transition={{
                                    duration: 2,
                                    repeat: Infinity,
                                    delay: i * 0.3,
                                }}
                            />
                        ))}
                    </div>
                )}

                {/* Map Markers */}
                <div className="absolute inset-0 pointer-events-none">
                    {filteredMarkers.map((marker, i) => (
                        <motion.button
                            key={marker.id}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            whileHover={{ scale: 1.2 }}
                            className="absolute pointer-events-auto cursor-pointer"
                            style={{
                                left: `${20 + i * 15}%`,
                                top: `${35 + (i % 3) * 18}%`,
                            }}
                            onClick={() => setSelectedMarker(marker)}
                        >
                            <div
                                className="relative w-10 h-10 rounded-full flex items-center justify-center shadow-lg"
                                style={{ backgroundColor: getPriorityColor(marker.priority) }}
                            >
                                {getStatusIcon(marker.status)}
                                {marker.priority === 'critical' && (
                                    <motion.div
                                        className="absolute inset-0 rounded-full border-2 border-red-500"
                                        animate={{ scale: [1, 1.5], opacity: [1, 0] }}
                                        transition={{ duration: 1, repeat: Infinity }}
                                    />
                                )}
                            </div>
                            {marker.upvotes > 50 && (
                                <div className="absolute -top-1 -right-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                                    <Flame className="w-3 h-3" />
                                </div>
                            )}
                        </motion.button>
                    ))}
                </div>
            </div>

            {/* Controls */}
            <div className="absolute top-4 left-4 right-4 flex justify-between z-10">
                {/* View Mode Toggle */}
                <div className="flex gap-1 p-1 rounded-xl bg-black/50 backdrop-blur-lg">
                    {(['map', 'satellite', 'heatmap'] as const).map((mode) => (
                        <button
                            key={mode}
                            onClick={() => setViewMode(mode)}
                            className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${viewMode === mode
                                    ? 'bg-white text-black'
                                    : 'text-white/70 hover:text-white'
                                }`}
                        >
                            {mode === 'map' ? 'Bản đồ' : mode === 'satellite' ? 'Vệ tinh' : 'Heatmap'}
                        </button>
                    ))}
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                    <button className="p-2 rounded-xl bg-black/50 backdrop-blur-lg text-white hover:bg-black/70 transition-colors">
                        <Locate className="w-5 h-5" />
                    </button>
                    <button
                        onClick={() => setIsFullscreen(!isFullscreen)}
                        className="p-2 rounded-xl bg-black/50 backdrop-blur-lg text-white hover:bg-black/70 transition-colors"
                    >
                        <Maximize2 className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Filter Pills */}
            <div className="absolute bottom-4 left-4 flex gap-2 z-10">
                {[
                    { value: 'all', label: 'Tất cả', count: markers.length },
                    { value: 'pending', label: 'Chờ xử lý', count: markers.filter(m => m.status === 'pending').length },
                    { value: 'in_progress', label: 'Đang xử lý', count: markers.filter(m => m.status === 'in_progress').length },
                    { value: 'resolved', label: 'Đã xong', count: markers.filter(m => m.status === 'resolved').length },
                ].map((f) => (
                    <button
                        key={f.value}
                        onClick={() => setFilter(f.value)}
                        className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${filter === f.value
                                ? 'bg-blue-500 text-white'
                                : 'bg-black/50 backdrop-blur-lg text-white/70 hover:text-white'
                            }`}
                    >
                        {f.label} ({f.count})
                    </button>
                ))}
            </div>

            {/* Live Stats */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-black/50 backdrop-blur-lg z-10">
                <div className="flex items-center gap-3 text-white text-sm">
                    <span className="flex items-center gap-1">
                        <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                        Live
                    </span>
                    <span className="text-white/50">|</span>
                    <span>{markers.length} sự cố</span>
                    <span className="text-white/50">|</span>
                    <span className="text-yellow-400">{markers.filter(m => m.priority === 'critical').length} khẩn cấp</span>
                </div>
            </div>

            {/* Marker Detail Panel */}
            <AnimatePresence>
                {selectedMarker && (
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        className="absolute right-0 top-0 bottom-0 w-80 bg-slate-900/95 backdrop-blur-xl border-l border-white/10 p-4 z-20"
                    >
                        <button
                            onClick={() => setSelectedMarker(null)}
                            className="absolute top-4 right-4 p-2 rounded-lg hover:bg-white/10 text-white/60 hover:text-white"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="mt-8">
                            <div
                                className="inline-flex px-3 py-1 rounded-full text-sm font-medium mb-3"
                                style={{ backgroundColor: getPriorityColor(selectedMarker.priority), color: 'white' }}
                            >
                                {selectedMarker.priority === 'critical' ? 'Khẩn cấp' : selectedMarker.priority.toUpperCase()}
                            </div>

                            <h3 className="text-xl font-bold text-white mb-2">{selectedMarker.title}</h3>
                            <p className="text-white/60 text-sm mb-4">{selectedMarker.category}</p>

                            <div className="space-y-3">
                                <div className="flex items-center justify-between p-3 rounded-xl bg-white/5">
                                    <span className="text-white/60">Trạng thái</span>
                                    <span className="flex items-center gap-2 text-white">
                                        {getStatusIcon(selectedMarker.status)}
                                        {selectedMarker.status === 'resolved' ? 'Đã xong' :
                                            selectedMarker.status === 'in_progress' ? 'Đang xử lý' : 'Chờ xử lý'}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between p-3 rounded-xl bg-white/5">
                                    <span className="text-white/60">Ủng hộ</span>
                                    <span className="text-white font-bold">{selectedMarker.upvotes} người</span>
                                </div>
                            </div>

                            <div className="mt-6 space-y-2">
                                <button className="w-full py-3 rounded-xl bg-blue-500 text-white font-medium hover:bg-blue-600 transition-colors">
                                    Ủng hộ báo cáo này
                                </button>
                                <button className="w-full py-3 rounded-xl bg-white/10 text-white font-medium hover:bg-white/20 transition-colors flex items-center justify-center gap-2">
                                    Xem chi tiết <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}

// =============================================================================
// AR PREVIEW COMPONENT
// =============================================================================

export function ARPreview() {
    const [isActive, setIsActive] = useState(false);
    const [nearbyIssues, setNearbyIssues] = useState([
        { id: '1', title: 'Đèn đường hỏng', distance: '15m', direction: 'phía trước' },
        { id: '2', title: 'Ổ gà', distance: '30m', direction: 'bên phải' },
    ]);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-blue-900/90 to-purple-900/90 border border-white/10 p-6"
        >
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <Eye className="w-6 h-6 text-cyan-400" />
                    Xem Thực Tế Ảo (AR)
                </h3>
                <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-400 text-sm">
                    Beta
                </span>
            </div>

            <p className="text-white/60 mb-4">
                Hướng camera điện thoại vào xung quanh để xem các sự cố gần bạn trong không gian thực.
            </p>

            {/* AR Preview Box */}
            <div className="relative h-48 rounded-xl bg-black/50 overflow-hidden mb-4">
                {isActive ? (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center">
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                                className="w-16 h-16 mx-auto mb-4 rounded-full border-4 border-cyan-500 border-t-transparent"
                            />
                            <p className="text-white">Đang quét khu vực...</p>
                        </div>
                    </div>
                ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center">
                            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-white/10 flex items-center justify-center">
                                <Eye className="w-10 h-10 text-white/40" />
                            </div>
                            <p className="text-white/60">Nhấn để bật AR</p>
                        </div>
                    </div>
                )}

                {/* AR Markers (simulated) */}
                {isActive && nearbyIssues.map((issue, i) => (
                    <motion.div
                        key={issue.id}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 1 + i * 0.5 }}
                        className="absolute"
                        style={{
                            left: `${30 + i * 25}%`,
                            top: `${40 + i * 10}%`,
                        }}
                    >
                        <div className="px-3 py-2 rounded-lg bg-red-500/90 text-white text-sm">
                            <div className="font-medium">{issue.title}</div>
                            <div className="text-white/80 text-xs">{issue.distance} - {issue.direction}</div>
                        </div>
                    </motion.div>
                ))}
            </div>

            <button
                onClick={() => setIsActive(!isActive)}
                className={`w-full py-3 rounded-xl font-medium transition-all ${isActive
                        ? 'bg-red-500 text-white hover:bg-red-600'
                        : 'bg-cyan-500 text-white hover:bg-cyan-600'
                    }`}
            >
                {isActive ? 'Tắt AR' : 'Bật xem AR'}
            </button>

            {/* Nearby Issues List */}
            {isActive && (
                <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-4 space-y-2"
                >
                    <p className="text-white/60 text-sm">Sự cố gần bạn:</p>
                    {nearbyIssues.map((issue) => (
                        <div
                            key={issue.id}
                            className="flex items-center justify-between p-3 rounded-xl bg-white/5"
                        >
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center">
                                    <AlertTriangle className="w-4 h-4 text-red-400" />
                                </div>
                                <div>
                                    <div className="text-white text-sm font-medium">{issue.title}</div>
                                    <div className="text-white/40 text-xs">{issue.direction}</div>
                                </div>
                            </div>
                            <span className="text-cyan-400 font-medium">{issue.distance}</span>
                        </div>
                    ))}
                </motion.div>
            )}
        </motion.div>
    );
}

export default { LiveCityMap, ARPreview };
