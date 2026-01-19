import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/router';
import {
    Search, Command, FileText, Users, Building2, Settings, AlertTriangle,
    Map, BarChart3, Bell, PlusCircle, Zap, ChevronRight, Hash, Sparkles
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface CommandItem {
    id: string;
    label: string;
    description: string;
    icon: React.ReactNode;
    category: 'navigation' | 'action' | 'search' | 'ai';
    shortcut?: string;
    action: () => void;
}

interface CommandPaletteProps {
    stats?: {
        pendingReports: number;
        totalUsers: number;
    };
}

export default function CommandPalette({ stats }: CommandPaletteProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [selectedIndex, setSelectedIndex] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);
    const router = useRouter();

    // Commands list
    const commands: CommandItem[] = [
        // Navigation
        { id: 'dashboard', label: 'Dashboard', description: 'Về trang tổng quan', icon: <BarChart3 className="w-4 h-4" />, category: 'navigation', shortcut: 'D', action: () => router.push('/admin') },
        { id: 'reports', label: 'Quản lý Báo cáo', description: 'Xem tất cả báo cáo', icon: <FileText className="w-4 h-4" />, category: 'navigation', shortcut: 'R', action: () => router.push('/reports') },
        { id: 'users', label: 'Quản lý Người dùng', description: 'Quản lý tài khoản công dân', icon: <Users className="w-4 h-4" />, category: 'navigation', shortcut: 'U', action: () => router.push('/admin/users') },
        { id: 'orgs', label: 'Quản lý Tổ chức', description: 'Xem các đơn vị xử lý', icon: <Building2 className="w-4 h-4" />, category: 'navigation', shortcut: 'O', action: () => router.push('/admin/organizations') },
        { id: 'map', label: 'Bản đồ Thành phố', description: 'City Command Center', icon: <Map className="w-4 h-4" />, category: 'navigation', shortcut: 'M', action: () => { setIsOpen(false); /* scroll to map */ } },
        { id: 'settings', label: 'Cài đặt', description: 'Cấu hình hệ thống', icon: <Settings className="w-4 h-4" />, category: 'navigation', shortcut: 'S', action: () => router.push('/admin/settings') },

        // Actions
        { id: 'new-report', label: 'Tạo Báo cáo Mới', description: 'Thêm báo cáo thủ công', icon: <PlusCircle className="w-4 h-4" />, category: 'action', shortcut: 'N', action: () => router.push('/reports/create') },
        { id: 'critical', label: `Xem Báo cáo Khẩn (${stats?.pendingReports || 0})`, description: 'Các sự cố ưu tiên cao', icon: <AlertTriangle className="w-4 h-4" />, category: 'action', action: () => router.push('/reports?priority=critical') },
        { id: 'notifications', label: 'Thông báo', description: 'Xem tất cả thông báo', icon: <Bell className="w-4 h-4" />, category: 'action', action: () => { } },

        // AI Commands
        { id: 'ai-analyze', label: 'AI Phân tích Xu hướng', description: 'Phân tích AI về dữ liệu hiện tại', icon: <Sparkles className="w-4 h-4" />, category: 'ai', action: () => { } },
        { id: 'ai-predict', label: 'AI Dự đoán Sự cố', description: 'Xem các dự báo từ AI', icon: <Zap className="w-4 h-4" />, category: 'ai', action: () => { } },
    ];

    // Filter commands based on query
    const filteredCommands = query
        ? commands.filter(cmd =>
            cmd.label.toLowerCase().includes(query.toLowerCase()) ||
            cmd.description.toLowerCase().includes(query.toLowerCase())
        )
        : commands;

    // Group commands by category
    const groupedCommands = filteredCommands.reduce((acc, cmd) => {
        if (!acc[cmd.category]) acc[cmd.category] = [];
        acc[cmd.category].push(cmd);
        return acc;
    }, {} as Record<string, CommandItem[]>);

    const categoryLabels = {
        navigation: 'Điều hướng',
        action: 'Hành động',
        search: 'Tìm kiếm',
        ai: 'AI Commands'
    };

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Open with Ctrl+K or Cmd+K
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                setIsOpen(prev => !prev);
            }

            if (!isOpen) return;

            // Close with Escape
            if (e.key === 'Escape') {
                setIsOpen(false);
            }

            // Navigate with arrows
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex(i => Math.min(i + 1, filteredCommands.length - 1));
            }
            if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex(i => Math.max(i - 1, 0));
            }

            // Execute with Enter
            if (e.key === 'Enter' && filteredCommands[selectedIndex]) {
                e.preventDefault();
                filteredCommands[selectedIndex].action();
                setIsOpen(false);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, selectedIndex, filteredCommands]);

    // Focus input when opened
    useEffect(() => {
        if (isOpen) {
            inputRef.current?.focus();
            setQuery('');
            setSelectedIndex(0);
        }
    }, [isOpen]);

    return (
        <>
            {/* Trigger Button (visible in header) */}
            <button
                onClick={() => setIsOpen(true)}
                className="hidden md:flex items-center gap-3 px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl text-sm text-slate-500 transition-all"
            >
                <Search className="w-4 h-4" />
                <span>Tìm kiếm nhanh...</span>
                <kbd className="px-2 py-0.5 bg-white dark:bg-slate-700 rounded text-xs font-mono border border-slate-200 dark:border-slate-600">
                    ⌘K
                </kbd>
            </button>

            {/* Command Palette Modal */}
            <AnimatePresence>
                {isOpen && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsOpen(false)}
                            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
                        />

                        {/* Palette */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: -20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: -20 }}
                            className="fixed top-[20%] left-1/2 -translate-x-1/2 z-50 w-full max-w-2xl"
                        >
                            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                                {/* Search Input */}
                                <div className="flex items-center gap-3 px-5 border-b border-slate-100 dark:border-slate-800">
                                    <Command className="w-5 h-5 text-slate-400" />
                                    <input
                                        ref={inputRef}
                                        type="text"
                                        value={query}
                                        onChange={(e) => { setQuery(e.target.value); setSelectedIndex(0); }}
                                        placeholder="Nhập lệnh hoặc tìm kiếm..."
                                        className="flex-1 py-4 bg-transparent text-slate-900 dark:text-white placeholder:text-slate-400 outline-none text-lg"
                                    />
                                    <kbd className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded text-xs text-slate-500 font-mono">
                                        ESC
                                    </kbd>
                                </div>

                                {/* Commands List */}
                                <div className="max-h-[400px] overflow-y-auto p-2">
                                    {Object.entries(groupedCommands).map(([category, items]) => (
                                        <div key={category} className="mb-3">
                                            <div className="px-3 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                                                <Hash className="w-3 h-3" />
                                                {categoryLabels[category as keyof typeof categoryLabels]}
                                            </div>
                                            {items.map((cmd, i) => {
                                                const globalIndex = filteredCommands.findIndex(c => c.id === cmd.id);
                                                return (
                                                    <button
                                                        key={cmd.id}
                                                        onClick={() => { cmd.action(); setIsOpen(false); }}
                                                        onMouseEnter={() => setSelectedIndex(globalIndex)}
                                                        className={cn(
                                                            "w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all",
                                                            selectedIndex === globalIndex
                                                                ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                                                                : "hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300"
                                                        )}
                                                    >
                                                        <div className={cn(
                                                            "p-2 rounded-lg",
                                                            selectedIndex === globalIndex
                                                                ? "bg-blue-100 dark:bg-blue-900/50"
                                                                : "bg-slate-100 dark:bg-slate-800"
                                                        )}>
                                                            {cmd.icon}
                                                        </div>
                                                        <div className="flex-1 text-left">
                                                            <div className="font-medium">{cmd.label}</div>
                                                            <div className="text-xs text-slate-400">{cmd.description}</div>
                                                        </div>
                                                        {cmd.shortcut && (
                                                            <kbd className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded text-xs font-mono text-slate-500">
                                                                {cmd.shortcut}
                                                            </kbd>
                                                        )}
                                                        <ChevronRight className="w-4 h-4 text-slate-300" />
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    ))}

                                    {filteredCommands.length === 0 && (
                                        <div className="py-12 text-center text-slate-400">
                                            <Search className="w-8 h-8 mx-auto mb-3 opacity-50" />
                                            <p>Không tìm thấy kết quả cho "{query}"</p>
                                        </div>
                                    )}
                                </div>

                                {/* Footer */}
                                <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-400">
                                    <div className="flex items-center gap-4">
                                        <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 rounded font-mono">↑</kbd><kbd className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 rounded font-mono">↓</kbd> để di chuyển</span>
                                        <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 rounded font-mono">↵</kbd> để chọn</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Sparkles className="w-3 h-3 text-purple-400" />
                                        <span>Powered by CitizenFix AI</span>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
}
