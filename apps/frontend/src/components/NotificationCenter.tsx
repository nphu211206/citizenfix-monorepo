import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    X, Bell, AlertTriangle, CheckCircle, Clock, Info, Trash2,
    MessageSquare, FileText, Building2, Filter, Settings
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Notification {
    id: string;
    type: 'critical' | 'success' | 'warning' | 'info';
    title: string;
    message: string;
    time: string;
    read: boolean;
    action?: string;
}

interface NotificationCenterProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function NotificationCenter({ isOpen, onClose }: NotificationCenterProps) {
    const [notifications, setNotifications] = useState<Notification[]>([
        { id: '1', type: 'critical', title: '🚨 Sự cố khẩn cấp', message: 'Cháy lớn tại 123 Nguyễn Huệ, Quận 1', time: '2 phút trước', read: false, action: 'Xem ngay' },
        { id: '2', type: 'success', title: '✅ Hoàn thành xuất sắc', message: 'Báo cáo #12345 đã được giải quyết trong 2h', time: '15 phút trước', read: false },
        { id: '3', type: 'warning', title: '⚠️ Cảnh báo AI', message: 'Dự báo ngập nước Quận 7 trong 24h tới', time: '1 giờ trước', read: true },
        { id: '4', type: 'info', title: '📊 Báo cáo tuần', message: 'Đã xử lý 156 sự cố, tăng 23% so với tuần trước', time: '3 giờ trước', read: true },
        { id: '5', type: 'success', title: '🏆 Thành tựu mới', message: 'Công dân Nguyễn Văn A đạt cấp Diamond', time: '5 giờ trước', read: true },
    ]);
    const [filter, setFilter] = useState<'all' | 'unread'>('all');

    const unreadCount = notifications.filter(n => !n.read).length;
    const filteredNotifications = filter === 'unread'
        ? notifications.filter(n => !n.read)
        : notifications;

    const markAsRead = (id: string) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    };

    const markAllAsRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    };

    const deleteNotification = (id: string) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    };

    const clearAll = () => {
        setNotifications([]);
    };

    const getIcon = (type: string) => {
        switch (type) {
            case 'critical': return <AlertTriangle className="w-5 h-5 text-red-500" />;
            case 'success': return <CheckCircle className="w-5 h-5 text-green-500" />;
            case 'warning': return <Clock className="w-5 h-5 text-yellow-500" />;
            default: return <Info className="w-5 h-5 text-blue-500" />;
        }
    };

    const getBgColor = (type: string, read: boolean) => {
        if (read) return 'bg-slate-50 dark:bg-slate-800/50';
        switch (type) {
            case 'critical': return 'bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500';
            case 'success': return 'bg-green-50 dark:bg-green-900/20 border-l-4 border-green-500';
            case 'warning': return 'bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-500';
            default: return 'bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500';
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm"
                    />

                    {/* Panel */}
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed top-0 right-0 bottom-0 w-[450px] z-50 bg-white dark:bg-slate-900 shadow-2xl flex flex-col"
                    >
                        {/* Header */}
                        <div className="p-6 border-b border-slate-100 dark:border-slate-800">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
                                        <Bell className="w-5 h-5 text-white" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg text-slate-900 dark:text-white">Thông báo</h3>
                                        <p className="text-xs text-slate-500">{unreadCount} chưa đọc</p>
                                    </div>
                                </div>
                                <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center justify-between">
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setFilter('all')}
                                        className={cn(
                                            "px-3 py-1.5 rounded-lg text-sm font-bold transition-all",
                                            filter === 'all' ? "bg-blue-100 text-blue-700" : "text-slate-500 hover:bg-slate-100"
                                        )}
                                    >
                                        Tất cả
                                    </button>
                                    <button
                                        onClick={() => setFilter('unread')}
                                        className={cn(
                                            "px-3 py-1.5 rounded-lg text-sm font-bold transition-all",
                                            filter === 'unread' ? "bg-blue-100 text-blue-700" : "text-slate-500 hover:bg-slate-100"
                                        )}
                                    >
                                        Chưa đọc ({unreadCount})
                                    </button>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={markAllAsRead} className="text-xs text-blue-600 hover:underline">
                                        Đánh dấu đã đọc
                                    </button>
                                    <button onClick={clearAll} className="text-xs text-red-500 hover:underline">
                                        Xóa tất cả
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Notifications List */}
                        <div className="flex-1 overflow-y-auto">
                            <AnimatePresence>
                                {filteredNotifications.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                                        <Bell className="w-12 h-12 mb-3 opacity-50" />
                                        <p>Không có thông báo</p>
                                    </div>
                                ) : (
                                    filteredNotifications.map((notification, i) => (
                                        <motion.div
                                            key={notification.id}
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: -20 }}
                                            transition={{ delay: i * 0.05 }}
                                            onClick={() => markAsRead(notification.id)}
                                            className={cn(
                                                "p-4 border-b border-slate-100 dark:border-slate-800 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all group",
                                                getBgColor(notification.type, notification.read)
                                            )}
                                        >
                                            <div className="flex gap-3">
                                                <div className="shrink-0 mt-1">
                                                    {getIcon(notification.type)}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-start justify-between gap-2">
                                                        <h4 className={cn(
                                                            "font-bold text-sm",
                                                            notification.read ? "text-slate-600 dark:text-slate-400" : "text-slate-900 dark:text-white"
                                                        )}>
                                                            {notification.title}
                                                        </h4>
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); deleteNotification(notification.id); }}
                                                            className="opacity-0 group-hover:opacity-100 p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded transition-all"
                                                        >
                                                            <Trash2 className="w-3 h-3 text-slate-400" />
                                                        </button>
                                                    </div>
                                                    <p className="text-sm text-slate-500 mt-1 line-clamp-2">
                                                        {notification.message}
                                                    </p>
                                                    <div className="flex items-center justify-between mt-2">
                                                        <span className="text-xs text-slate-400">{notification.time}</span>
                                                        {notification.action && (
                                                            <button className="text-xs font-bold text-blue-600 hover:underline">
                                                                {notification.action}
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Footer */}
                        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
                            <button className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-blue-500/30 hover:opacity-90 transition-opacity">
                                ⚙️ Cài đặt thông báo
                            </button>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
