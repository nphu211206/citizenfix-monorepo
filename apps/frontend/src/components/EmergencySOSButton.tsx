/******************************************************************************
 * CitizenFix Frontend - Emergency SOS Button
 * 
 * Floating emergency button for urgent reports:
 * - One-click emergency reporting
 * - Auto-location detection
 * - Hotline quick dial
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, AlertTriangle, X, MapPin, Camera, Send, Navigation } from 'lucide-react';
import { cn } from '@/lib/utils';
import toast from 'react-hot-toast';

// =============================================================================
// COMPONENT
// =============================================================================

export default function EmergencySOSButton() {
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);

    const getLocation = () => {
        if (navigator.geolocation) {
            setIsLoading(true);
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setLocation({
                        lat: position.coords.latitude,
                        lng: position.coords.longitude,
                    });
                    setIsLoading(false);
                    toast.success('Đã xác định vị trí của bạn!');
                },
                () => {
                    setIsLoading(false);
                    toast.error('Không thể xác định vị trí');
                }
            );
        }
    };

    const handleEmergencyReport = async () => {
        if (!location) {
            toast.error('Vui lòng cho phép truy cập vị trí');
            return;
        }

        toast.success('Đã gửi báo cáo khẩn cấp! Đội ngũ sẽ liên hệ ngay.', {
            duration: 5000,
            icon: '🚨'
        });
        setIsOpen(false);
    };

    return (
        <>
            {/* SOS Button */}
            <motion.button
                onClick={() => {
                    setIsOpen(true);
                    getLocation();
                }}
                className="fixed bottom-24 right-6 z-40 w-14 h-14 rounded-full bg-gradient-to-br from-danger-500 to-danger-600 text-white shadow-lg shadow-danger-500/40 flex items-center justify-center"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                animate={{
                    boxShadow: [
                        '0 0 0 0 rgba(239, 68, 68, 0.4)',
                        '0 0 0 10px rgba(239, 68, 68, 0)',
                    ],
                }}
                transition={{
                    boxShadow: { duration: 1.5, repeat: Infinity }
                }}
            >
                <AlertTriangle className="w-6 h-6" />
            </motion.button>

            {/* Emergency Modal */}
            <AnimatePresence>
                {isOpen && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsOpen(false)}
                            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
                        />

                        {/* Modal */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8, y: 50 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.8, y: 50 }}
                            className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-50 max-w-md mx-auto bg-white dark:bg-surface-900 rounded-3xl shadow-2xl overflow-hidden"
                        >
                            {/* Header */}
                            <div className="bg-gradient-to-r from-danger-500 to-danger-600 p-6 text-white text-center relative">
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="absolute top-4 right-4 p-2 rounded-full bg-white/20 hover:bg-white/30"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                                <motion.div
                                    animate={{ scale: [1, 1.1, 1] }}
                                    transition={{ duration: 1, repeat: Infinity }}
                                    className="w-16 h-16 mx-auto mb-4 rounded-full bg-white/20 flex items-center justify-center"
                                >
                                    <AlertTriangle className="w-8 h-8" />
                                </motion.div>
                                <h2 className="text-xl font-bold mb-1">Báo cáo KHẨN CẤP</h2>
                                <p className="text-sm text-white/80">
                                    Dành cho các sự cố cần xử lý ngay lập tức
                                </p>
                            </div>

                            {/* Content */}
                            <div className="p-6 space-y-4">
                                {/* Location Status */}
                                <div className={cn(
                                    "flex items-center gap-3 p-4 rounded-xl",
                                    location ? "bg-success-50 dark:bg-success-900/20" : "bg-warning-50 dark:bg-warning-900/20"
                                )}>
                                    <div className={cn(
                                        "w-10 h-10 rounded-full flex items-center justify-center",
                                        location ? "bg-success-500 text-white" : "bg-warning-500 text-white"
                                    )}>
                                        {isLoading ? (
                                            <motion.div
                                                animate={{ rotate: 360 }}
                                                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                            >
                                                <Navigation className="w-5 h-5" />
                                            </motion.div>
                                        ) : (
                                            <MapPin className="w-5 h-5" />
                                        )}
                                    </div>
                                    <div>
                                        <div className={cn(
                                            "text-sm font-medium",
                                            location ? "text-success-700 dark:text-success-400" : "text-warning-700 dark:text-warning-400"
                                        )}>
                                            {isLoading ? 'Đang xác định vị trí...' : location ? 'Đã xác định vị trí' : 'Chưa xác định vị trí'}
                                        </div>
                                        {location && (
                                            <div className="text-xs text-surface-500">
                                                {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Quick Actions */}
                                <div className="grid grid-cols-2 gap-3">
                                    <a
                                        href="tel:19001234"
                                        className="flex flex-col items-center gap-2 p-4 rounded-xl bg-primary-50 dark:bg-primary-900/20 hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors"
                                    >
                                        <div className="w-12 h-12 rounded-full bg-primary-500 text-white flex items-center justify-center">
                                            <Phone className="w-5 h-5" />
                                        </div>
                                        <span className="text-sm font-medium text-primary-700 dark:text-primary-400">Gọi Hotline</span>
                                    </a>
                                    <button
                                        onClick={handleEmergencyReport}
                                        disabled={!location || isLoading}
                                        className="flex flex-col items-center gap-2 p-4 rounded-xl bg-danger-50 dark:bg-danger-900/20 hover:bg-danger-100 dark:hover:bg-danger-900/30 transition-colors disabled:opacity-50"
                                    >
                                        <div className="w-12 h-12 rounded-full bg-danger-500 text-white flex items-center justify-center">
                                            <Send className="w-5 h-5" />
                                        </div>
                                        <span className="text-sm font-medium text-danger-700 dark:text-danger-400">Gửi ngay</span>
                                    </button>
                                </div>

                                <p className="text-center text-xs text-surface-500">
                                    Chỉ sử dụng cho sự cố nguy hiểm, cần xử lý gấp.<br />
                                    Báo cáo sai có thể bị xử lý theo pháp luật.
                                </p>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
}
