/******************************************************************************
 * CitizenFix Frontend - Header Component
 * 
 * Responsive navigation header with:
 * - Auth state (Login/Register buttons OR User menu)
 * - Glassmorphism and animations
 * - Dark mode toggle
 * - Mobile responsive menu
 * 
 * Author: CitizenFix Team
 * Version: 2.0.0
 *****************************************************************************/

'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Menu,
    X,
    Plus,
    List,
    BarChart3,
    Home,
    Sun,
    Moon,
    User,
    LogIn,
    UserPlus,
    LogOut,
    Settings,
    Shield,
    Building2,
    ChevronDown
} from 'lucide-react';
import { cn } from '@/lib/utils';
import AnimatedButton from './AnimatedButton';

// =============================================================================
// NAVIGATION ITEMS
// =============================================================================

const navItems = [
    { href: '/', label: 'Trang chủ', icon: Home },
    { href: '/reports', label: 'Báo cáo', icon: List },
    { href: '/dashboard', label: 'Thống kê', icon: BarChart3 },
];

// =============================================================================
// USER TYPE
// =============================================================================

interface UserData {
    id: string;
    email: string;
    fullName: string;
    role: 'citizen' | 'staff' | 'admin';
    organizationCode?: string;
}

// =============================================================================
// COMPONENT
// =============================================================================

export default function Header() {
    const router = useRouter();
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const [isDark, setIsDark] = useState(false);
    const [user, setUser] = useState<UserData | null>(null);

    // Load user from localStorage
    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            try {
                setUser(JSON.parse(storedUser));
            } catch {
                setUser(null);
            }
        }
    }, []);

    // Handle scroll effect
    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 10);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Handle dark mode
    useEffect(() => {
        const isDarkMode = localStorage.getItem('theme') === 'dark' ||
            (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
        setIsDark(isDarkMode);
        document.documentElement.classList.toggle('dark', isDarkMode);
    }, []);

    const toggleDarkMode = () => {
        const newDark = !isDark;
        setIsDark(newDark);
        document.documentElement.classList.toggle('dark', newDark);
        localStorage.setItem('theme', newDark ? 'dark' : 'light');
    };

    const handleLogout = () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        setUser(null);
        setIsUserMenuOpen(false);
        router.push('/');
    };

    // Close menus on route change
    useEffect(() => {
        setIsMobileMenuOpen(false);
        setIsUserMenuOpen(false);
    }, [router.pathname]);

    const getRoleInfo = (role: string) => {
        switch (role) {
            case 'admin':
                return { label: 'Quản trị viên', icon: Shield, color: 'text-warning-500', href: '/admin' };
            case 'staff':
                return { label: 'Đơn vị xử lý', icon: Building2, color: 'text-accent-500', href: '/agency' };
            default:
                return { label: 'Công dân', icon: User, color: 'text-primary-500', href: '/profile' };
        }
    };

    return (
        <>
            <motion.header
                className={cn(
                    'fixed top-0 left-0 right-0 z-50',
                    'transition-all duration-300',
                    isScrolled
                        ? 'bg-white/80 dark:bg-surface-900/80 backdrop-blur-xl shadow-soft border-b border-surface-100 dark:border-surface-800'
                        : 'bg-transparent'
                )}
                initial={{ y: -100 }}
                animate={{ y: 0 }}
                transition={{ type: 'spring', stiffness: 100, damping: 20 }}
            >
                <div className="container-app">
                    <nav className="flex items-center justify-between h-16 md:h-20">
                        {/* Logo */}
                        <Link href="/" className="flex items-center gap-3 group">
                            <motion.div
                                className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-lg shadow-primary-500/30"
                                whileHover={{ scale: 1.05, rotate: 5 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <span className="text-white font-bold text-lg">CF</span>
                                <motion.div
                                    className="absolute inset-0 rounded-xl border-2 border-primary-400"
                                    animate={{ scale: [1, 1.2, 1], opacity: [1, 0, 1] }}
                                    transition={{ duration: 2, repeat: Infinity }}
                                />
                            </motion.div>

                            <div className="hidden sm:block">
                                <span className="text-xl font-display font-bold gradient-text">
                                    CitizenFix
                                </span>
                                <p className="text-xs text-surface-500 dark:text-surface-400 -mt-0.5">
                                    Báo cáo sự cố hạ tầng
                                </p>
                            </div>
                        </Link>

                        {/* Desktop Navigation */}
                        <div className="hidden md:flex items-center gap-1">
                            {navItems.map((item) => {
                                const isActive = router.pathname === item.href ||
                                    (item.href !== '/' && router.pathname.startsWith(item.href));
                                const Icon = item.icon;

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={cn(
                                            'relative px-4 py-2 rounded-xl',
                                            'flex items-center gap-2',
                                            'text-sm font-medium',
                                            'transition-colors duration-200',
                                            isActive
                                                ? 'text-primary-600 dark:text-primary-400'
                                                : 'text-surface-600 dark:text-surface-300 hover:text-primary-600 dark:hover:text-primary-400'
                                        )}
                                    >
                                        <Icon className="w-4 h-4" />
                                        {item.label}

                                        {isActive && (
                                            <motion.div
                                                className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary-500"
                                                layoutId="navIndicator"
                                                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                                            />
                                        )}
                                    </Link>
                                );
                            })}
                        </div>

                        {/* Right Actions */}
                        <div className="flex items-center gap-3">
                            {/* Dark Mode Toggle */}
                            <motion.button
                                onClick={toggleDarkMode}
                                className={cn(
                                    'p-2 rounded-xl',
                                    'text-surface-600 dark:text-surface-300',
                                    'hover:bg-surface-100 dark:hover:bg-surface-800',
                                    'transition-colors'
                                )}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                            </motion.button>

                            {/* Auth Buttons or User Menu */}
                            {user ? (
                                <div className="relative hidden sm:block">
                                    <motion.button
                                        onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                                        className="flex items-center gap-2 p-2 pr-3 rounded-xl bg-surface-100 dark:bg-surface-800 hover:bg-surface-200 dark:hover:bg-surface-700 transition-colors"
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                    >
                                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-bold text-sm">
                                            {user.fullName?.charAt(0) || 'U'}
                                        </div>
                                        <span className="text-sm font-medium text-surface-700 dark:text-surface-200 max-w-[100px] truncate">
                                            {user.fullName?.split(' ').pop()}
                                        </span>
                                        <ChevronDown className={cn(
                                            "w-4 h-4 text-surface-500 transition-transform",
                                            isUserMenuOpen && "rotate-180"
                                        )} />
                                    </motion.button>

                                    {/* User Dropdown */}
                                    <AnimatePresence>
                                        {isUserMenuOpen && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                                className="absolute right-0 top-full mt-2 w-64 bg-white dark:bg-surface-900 rounded-2xl shadow-xl border border-surface-200 dark:border-surface-700 overflow-hidden"
                                            >
                                                {/* User Info */}
                                                <div className="p-4 border-b border-surface-100 dark:border-surface-800">
                                                    <div className="font-semibold text-surface-900 dark:text-white">
                                                        {user.fullName}
                                                    </div>
                                                    <div className="text-xs text-surface-500">{user.email}</div>
                                                    <div className={cn(
                                                        "text-xs font-medium mt-1",
                                                        getRoleInfo(user.role).color
                                                    )}>
                                                        {getRoleInfo(user.role).label}
                                                    </div>
                                                </div>

                                                {/* Menu Items */}
                                                <div className="p-2">
                                                    {user.role !== 'citizen' && (
                                                        <Link
                                                            href={getRoleInfo(user.role).href}
                                                            className="flex items-center gap-3 px-3 py-2 rounded-xl text-surface-600 dark:text-surface-300 hover:bg-surface-50 dark:hover:bg-surface-800"
                                                        >
                                                            {React.createElement(getRoleInfo(user.role).icon, { className: "w-4 h-4" })}
                                                            Dashboard
                                                        </Link>
                                                    )}
                                                    <Link
                                                        href="/profile"
                                                        className="flex items-center gap-3 px-3 py-2 rounded-xl text-surface-600 dark:text-surface-300 hover:bg-surface-50 dark:hover:bg-surface-800"
                                                    >
                                                        <Settings className="w-4 h-4" />
                                                        Cài đặt tài khoản
                                                    </Link>
                                                    <button
                                                        onClick={handleLogout}
                                                        className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-danger-600 hover:bg-danger-50 dark:hover:bg-danger-900/20"
                                                    >
                                                        <LogOut className="w-4 h-4" />
                                                        Đăng xuất
                                                    </button>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            ) : (
                                <div className="hidden sm:flex items-center gap-2">
                                    <Link href="/login">
                                        <motion.button
                                            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-surface-600 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                        >
                                            <LogIn className="w-4 h-4" />
                                            Đăng nhập
                                        </motion.button>
                                    </Link>
                                    <Link href="/register">
                                        <AnimatedButton variant="secondary" size="sm" icon={<UserPlus className="w-4 h-4" />}>
                                            Đăng ký
                                        </AnimatedButton>
                                    </Link>
                                </div>
                            )}

                            {/* Create Report Button */}
                            <div className="hidden sm:block">
                                <Link href="/reports/create">
                                    <AnimatedButton
                                        variant="primary"
                                        size="md"
                                        icon={<Plus className="w-4 h-4" />}
                                    >
                                        Báo cáo
                                    </AnimatedButton>
                                </Link>
                            </div>

                            {/* Mobile Menu Button */}
                            <motion.button
                                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                                className={cn(
                                    'md:hidden p-2 rounded-xl',
                                    'text-surface-600 dark:text-surface-300',
                                    'hover:bg-surface-100 dark:hover:bg-surface-800'
                                )}
                                whileTap={{ scale: 0.95 }}
                            >
                                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                            </motion.button>
                        </div>
                    </nav>
                </div>
            </motion.header>

            {/* Mobile Menu */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsMobileMenuOpen(false)}
                        />

                        {/* Menu Panel */}
                        <motion.div
                            className="fixed top-16 left-0 right-0 z-40 bg-white dark:bg-surface-900 shadow-xl md:hidden"
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                        >
                            <div className="container-app py-4">
                                <div className="space-y-1">
                                    {navItems.map((item, index) => {
                                        const isActive = router.pathname === item.href;
                                        const Icon = item.icon;

                                        return (
                                            <motion.div
                                                key={item.href}
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: index * 0.1 }}
                                            >
                                                <Link
                                                    href={item.href}
                                                    className={cn(
                                                        'flex items-center gap-3 px-4 py-3 rounded-xl',
                                                        'transition-colors',
                                                        isActive
                                                            ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400'
                                                            : 'text-surface-600 dark:text-surface-300 hover:bg-surface-50 dark:hover:bg-surface-800'
                                                    )}
                                                >
                                                    <Icon className="w-5 h-5" />
                                                    <span className="font-medium">{item.label}</span>
                                                </Link>
                                            </motion.div>
                                        );
                                    })}
                                </div>

                                {/* Mobile Auth Buttons */}
                                {!user && (
                                    <div className="mt-4 pt-4 border-t border-surface-100 dark:border-surface-800 flex gap-2">
                                        <Link href="/login" className="flex-1">
                                            <AnimatedButton variant="outline" size="md" fullWidth icon={<LogIn className="w-4 h-4" />}>
                                                Đăng nhập
                                            </AnimatedButton>
                                        </Link>
                                        <Link href="/register" className="flex-1">
                                            <AnimatedButton variant="secondary" size="md" fullWidth icon={<UserPlus className="w-4 h-4" />}>
                                                Đăng ký
                                            </AnimatedButton>
                                        </Link>
                                    </div>
                                )}

                                {/* Mobile Create Button */}
                                <div className="mt-4 pt-4 border-t border-surface-100 dark:border-surface-800">
                                    <Link href="/reports/create">
                                        <AnimatedButton
                                            variant="primary"
                                            size="lg"
                                            icon={<Plus className="w-5 h-5" />}
                                            fullWidth
                                        >
                                            Tạo báo cáo mới
                                        </AnimatedButton>
                                    </Link>
                                </div>

                                {/* Mobile User Info */}
                                {user && (
                                    <div className="mt-4 pt-4 border-t border-surface-100 dark:border-surface-800">
                                        <div className="flex items-center gap-3 px-4 py-3">
                                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-bold">
                                                {user.fullName?.charAt(0)}
                                            </div>
                                            <div>
                                                <div className="font-medium text-surface-900 dark:text-white">{user.fullName}</div>
                                                <div className="text-xs text-surface-500">{user.email}</div>
                                            </div>
                                        </div>
                                        <button
                                            onClick={handleLogout}
                                            className="w-full flex items-center gap-3 px-4 py-3 text-danger-600"
                                        >
                                            <LogOut className="w-5 h-5" />
                                            Đăng xuất
                                        </button>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Spacer */}
            <div className="h-16 md:h-20" />
        </>
    );
}
