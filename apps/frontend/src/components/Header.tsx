/******************************************************************************
 * CitizenFix Frontend - Header Component
 * 
 * Responsive navigation header with glassmorphism and animations
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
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
    Moon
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
// COMPONENT
// =============================================================================

export default function Header() {
    const router = useRouter();
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isDark, setIsDark] = useState(false);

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

    // Close mobile menu on route change
    useEffect(() => {
        setIsMobileMenuOpen(false);
    }, [router.pathname]);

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
                            {/* Logo Icon */}
                            <motion.div
                                className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-lg shadow-primary-500/30"
                                whileHover={{ scale: 1.05, rotate: 5 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <span className="text-white font-bold text-lg">CF</span>
                                {/* Animated ring */}
                                <motion.div
                                    className="absolute inset-0 rounded-xl border-2 border-primary-400"
                                    animate={{ scale: [1, 1.2, 1], opacity: [1, 0, 1] }}
                                    transition={{ duration: 2, repeat: Infinity }}
                                />
                            </motion.div>

                            {/* Logo Text */}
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

                                        {/* Active indicator */}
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
