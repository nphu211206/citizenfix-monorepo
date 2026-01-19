import { useState } from 'react';
import Head from 'next/head';
import { motion, AnimatePresence } from 'framer-motion';
import { Save, Bell, Lock, Globe, Moon, Sun, Monitor, Cpu, Database, Shield, Mail, Smartphone, Key } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'react-hot-toast';
import { api } from '@/lib/api';

export default function SettingsPage() {
    const [activeTab, setActiveTab] = useState('general');

    const tabs = [
        { id: 'general', icon: <Globe className="w-5 h-5" />, label: 'Chung' },
        { id: 'notifications', icon: <Bell className="w-5 h-5" />, label: 'Thông báo' },
        { id: 'security', icon: <Lock className="w-5 h-5" />, label: 'Bảo mật' },
        { id: 'ai', icon: <Cpu className="w-5 h-5" />, label: 'Cấu hình AI' },
    ];

    return (
        <div className="min-h-screen bg-surface-50 dark:bg-slate-950 p-8">
            <Head>
                <title>Cài đặt hệ thống - CitizenFix Admin</title>
            </Head>

            <header className="mb-8">
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Cài đặt hệ thống</h1>
                <p className="text-slate-500">Tùy chỉnh giao diện, thông báo và cấu hình AI.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Sidebar */}
                <div className="lg:col-span-1 space-y-2">
                    {tabs.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={cn(
                                "w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all text-left",
                                activeTab === item.id
                                    ? "bg-blue-600 text-white shadow-lg shadow-blue-500/30"
                                    : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                            )}
                        >
                            {item.icon}
                            {item.label}
                        </button>
                    ))}
                </div>

                {/* Content */}
                <div className="lg:col-span-3">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                            className="space-y-6"
                        >
                            {activeTab === 'general' && (
                                <>
                                    {/* Appearance */}
                                    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                                            <Monitor className="w-5 h-5 text-blue-500" /> Giao diện
                                        </h3>
                                        <div className="grid grid-cols-3 gap-4">
                                            {[
                                                { id: 'light', label: 'Sáng', icon: <Sun className="w-6 h-6" /> },
                                                { id: 'dark', label: 'Tối', icon: <Moon className="w-6 h-6" /> },
                                                { id: 'system', label: 'Hệ thống', icon: <Monitor className="w-6 h-6" /> },
                                            ].map((theme) => (
                                                <button
                                                    key={theme.id}
                                                    onClick={() => {
                                                        if (theme.id === 'dark') {
                                                            document.documentElement.classList.add('dark');
                                                            localStorage.setItem('theme', 'dark');
                                                        } else if (theme.id === 'light') {
                                                            document.documentElement.classList.remove('dark');
                                                            localStorage.setItem('theme', 'light');
                                                        } else {
                                                            localStorage.removeItem('theme');
                                                            if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
                                                                document.documentElement.classList.add('dark');
                                                            } else {
                                                                document.documentElement.classList.remove('dark');
                                                            }
                                                        }
                                                        toast.success(`Đã chuyển sang chế độ ${theme.label}`);
                                                    }}
                                                    className="flex flex-col items-center gap-2 p-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all focus:ring-2 focus:ring-blue-500"
                                                >
                                                    {theme.icon}
                                                    <span className="text-sm font-medium dark:text-slate-300">{theme.label}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* System Data */}
                                    <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 shadow-xl border border-slate-100 dark:border-slate-800">
                                        <div className="flex items-center gap-4 mb-6">
                                            <div className="p-3 bg-red-100 dark:bg-red-900/20 text-red-600 rounded-2xl">
                                                <Database className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <h2 className="text-xl font-bold dark:text-white">Dữ liệu hệ thống</h2>
                                                <p className="text-slate-500 text-sm">Quản lý dữ liệu mẫu và sao lưu</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl">
                                            <div>
                                                <h3 className="font-bold dark:text-white">Khởi tạo dữ liệu mẫu</h3>
                                                <p className="text-sm text-slate-500 mt-1">Tạo 50 báo cáo ngẫu nhiên để kiểm tra hệ thống</p>
                                            </div>
                                            <button
                                                onClick={() => {
                                                    const promise = api.post('/admin/seed');
                                                    toast.promise(promise, {
                                                        loading: 'Đang khởi tạo dữ liệu...',
                                                        success: 'Đã tạo thành công 50 báo cáo!',
                                                        error: 'Lỗi khi tạo dữ liệu'
                                                    });
                                                }}
                                                className="px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-bold hover:opacity-90 active:scale-95 transition-all shadow-lg"
                                            >
                                                Tạo dữ liệu
                                            </button>
                                        </div>
                                    </div>
                                </>
                            )}

                            {activeTab === 'notifications' && (
                                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                                        <Bell className="w-5 h-5 text-yellow-500" /> Cấu hình thông báo
                                    </h3>
                                    <div className="space-y-4">
                                        {[
                                            { title: 'Thông báo qua Email', desc: 'Nhận email khi có báo cáo mới', icon: <Mail className="w-5 h-5" /> },
                                            { title: 'Thông báo đẩy', desc: 'Nhận thông báo trên trình duyệt', icon: <Bell className="w-5 h-5" /> },
                                            { title: 'Thông báo qua SMS', desc: 'Nhận tin nhắn khẩn cấp', icon: <Smartphone className="w-5 h-5" /> }
                                        ].map((item, idx) => (
                                            <div key={idx} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-xl">
                                                <div className="flex items-center gap-4">
                                                    <div className="p-2 bg-yellow-100 dark:bg-yellow-900/20 text-yellow-600 rounded-lg">
                                                        {item.icon}
                                                    </div>
                                                    <div>
                                                        <div className="font-bold dark:text-white">{item.title}</div>
                                                        <div className="text-xs text-slate-500">{item.desc}</div>
                                                    </div>
                                                </div>
                                                <div className="w-12 h-6 bg-blue-600 rounded-full relative cursor-pointer">
                                                    <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm" />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {activeTab === 'security' && (
                                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                                        <Shield className="w-5 h-5 text-green-500" /> Bảo mật & Quyền riêng tư
                                    </h3>
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-xl">
                                            <div className="flex items-center gap-4">
                                                <div className="p-2 bg-green-100 dark:bg-green-900/20 text-green-600 rounded-lg">
                                                    <Key className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <div className="font-bold dark:text-white">Xác thực 2 lớp (2FA)</div>
                                                    <div className="text-xs text-slate-500">Tăng cường bảo mật cho tài khoản quản trị</div>
                                                </div>
                                            </div>
                                            <button className="px-3 py-1 bg-slate-200 dark:bg-slate-700 rounded-lg text-sm font-medium">Cấu hình</button>
                                        </div>
                                        <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl">
                                            <div className="font-bold dark:text-white mb-2">Phiên đăng nhập gần đây</div>
                                            <div className="text-sm text-slate-500">Windows 11 - Chrome • Vừa truy cập</div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'ai' && (
                                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                                        <Cpu className="w-5 h-5 text-purple-500" /> Cấu hình Gemini AI
                                    </h3>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">API Key</label>
                                            <input
                                                type="password"
                                                value="AIzaSyC1TEFsBSww8WsjPCRo8p5s7459hEiHW-g"
                                                readOnly
                                                className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-sm text-slate-500"
                                            />
                                        </div>
                                        <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-xl">
                                            <div>
                                                <div className="font-medium dark:text-white">Tự động phân tích ảnh</div>
                                                <div className="text-xs text-slate-500">Sử dụng Vision API để phát hiện sự cố</div>
                                            </div>
                                            <div className="w-12 h-6 bg-blue-600 rounded-full relative cursor-pointer">
                                                <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="flex justify-end pt-4">
                                <button className="px-6 py-2 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5" onClick={() => toast.success('Đã lưu cấu hình!')}>
                                    <Save className="w-4 h-4" /> Lưu thay đổi
                                </button>
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}

