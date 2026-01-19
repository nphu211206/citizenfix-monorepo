/******************************************************************************
 * CitizenFix Frontend - Statistics Dashboard with Charts
 * 
 * Interactive statistics page with:
 * - Animated counters
 * - Category distribution chart
 * - Monthly trends
 * - Heat map visualization
 * - Real-time stats
 * 
 * Author: CitizenFix Team
 * Version: 2.0.0
 *****************************************************************************/

'use client';

import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { motion } from 'framer-motion';
import {
    BarChart3,
    TrendingUp,
    MapPin,
    CheckCircle2,
    Clock,
    AlertTriangle,
    Users,
    Activity,
    Zap,
    Calendar,
    ArrowUpRight,
    ArrowDownRight,
    PieChart,
    Loader2
} from 'lucide-react';
import { Layout } from '@/components';
import { cn, formatNumber } from '@/lib/utils';
import useSWR from 'swr';
import { reportsApi, categoriesApi } from '@/lib/api';
import {
    GlowingOrbs,
    GlassCard,
    AnimatedGradientText,
    ScrollReveal,
} from '@/components/effects';

// =============================================================================
// ANIMATED COUNTER
// =============================================================================

function AnimatedCounter({ value, duration = 2000 }: { value: number; duration?: number }) {
    const [count, setCount] = useState(0);

    useEffect(() => {
        let startTime: number;
        let animationFrame: number;

        const animate = (timestamp: number) => {
            if (!startTime) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / duration, 1);
            setCount(Math.floor(progress * value));

            if (progress < 1) {
                animationFrame = requestAnimationFrame(animate);
            }
        };

        animationFrame = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(animationFrame);
    }, [value, duration]);

    return <span>{formatNumber(count)}</span>;
}

// Type interfaces for API data
interface CategoryStat {
    name: string;
    value: number;
    color: string;
    percentage: number;
}

interface MonthlyStat {
    month: string;
    reports: number;
    resolved: number;
}

interface DistrictStat {
    name: string;
    reports: number;
    lat: number;
    lng: number;
}

// Default mock data (fallback while loading)
const defaultCategoryData: CategoryStat[] = [
    { name: 'Đường xá', value: 0, color: '#10B981', percentage: 0 },
    { name: 'Chiếu sáng', value: 0, color: '#F59E0B', percentage: 0 },
];

const defaultMonthlyData: MonthlyStat[] = [
    { month: 'T1', reports: 0, resolved: 0 },
    { month: 'T2', reports: 0, resolved: 0 },
    { month: 'T3', reports: 0, resolved: 0 },
    { month: 'T4', reports: 0, resolved: 0 },
    { month: 'T5', reports: 0, resolved: 0 },
    { month: 'T6', reports: 0, resolved: 0 },
    { month: 'T7', reports: 0, resolved: 0 },
    { month: 'T8', reports: 0, resolved: 0 },
    { month: 'T9', reports: 0, resolved: 0 },
    { month: 'T10', reports: 0, resolved: 0 },
    { month: 'T11', reports: 0, resolved: 0 },
    { month: 'T12', reports: 0, resolved: 0 },
];

const defaultDistrictData: DistrictStat[] = [
    { name: 'Đang tải...', reports: 0, lat: 10.7769, lng: 106.7009 },
];

// =============================================================================
// COMPONENT
// =============================================================================

export default function DashboardPage() {
    const [selectedPeriod, setSelectedPeriod] = useState('year');

    // Fetch real statistics from API
    const { data: statsData, isLoading: statsLoading } = useSWR('/api/reports/stats', async () => {
        try {
            const res = await reportsApi.getStats();
            return res.data.data;
        } catch (error) {
            console.error('Failed to fetch stats:', error);
            return null;
        }
    });

    // Fetch category statistics
    const { data: categoryData } = useSWR('/api/reports/stats/categories', async () => {
        try {
            const res = await reportsApi.getCategoryStats();
            return res.data.data || defaultCategoryData;
        } catch {
            return defaultCategoryData;
        }
    });

    // Fetch monthly statistics
    const { data: monthlyData } = useSWR('/api/reports/stats/monthly', async () => {
        try {
            const res = await reportsApi.getMonthlyStats();
            return res.data.data || defaultMonthlyData;
        } catch {
            return defaultMonthlyData;
        }
    });

    // Fetch district statistics  
    const { data: districtHeatData } = useSWR('/api/reports/stats/districts', async () => {
        try {
            const res = await reportsApi.getDistrictStats();
            return res.data.data || defaultDistrictData;
        } catch {
            return defaultDistrictData;
        }
    });

    const maxReports = Math.max(...(monthlyData || defaultMonthlyData).map((d: { reports: number }) => d.reports), 1);

    // Generate overview stats from real API data
    const overviewStats = statsData ? [
        {
            label: 'Tổng báo cáo',
            value: statsData.totalReports || 0,
            icon: BarChart3,
            color: 'primary',
            change: statsData.recentActivity?.last7Days || 0,
            trend: 'up' as const
        },
        {
            label: 'Đã xử lý',
            value: statsData.byStatus?.resolved || 0,
            icon: CheckCircle2,
            color: 'success',
            change: 0,
            trend: 'up' as const
        },
        {
            label: 'Đang xử lý',
            value: (statsData.byStatus?.inProgress || 0) + (statsData.byStatus?.confirmed || 0),
            icon: Clock,
            color: 'warning',
            change: 0,
            trend: 'down' as const
        },
        {
            label: 'Chờ xử lý',
            value: statsData.byStatus?.pending || 0,
            icon: AlertTriangle,
            color: 'danger',
            change: 0,
            trend: 'down' as const
        },
    ] : [
        { label: 'Tổng báo cáo', value: 0, icon: BarChart3, color: 'primary', change: 0, trend: 'up' as const },
        { label: 'Đã xử lý', value: 0, icon: CheckCircle2, color: 'success', change: 0, trend: 'up' as const },
        { label: 'Đang xử lý', value: 0, icon: Clock, color: 'warning', change: 0, trend: 'down' as const },
        { label: 'Chờ xử lý', value: 0, icon: AlertTriangle, color: 'danger', change: 0, trend: 'down' as const },
    ];

    return (
        <>
            <Head>
                <title>Thống kê | CitizenFix</title>
            </Head>

            <Layout>
                {/* Background Effects */}
                <div className="fixed inset-0 -z-10">
                    <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-blue-50/50 to-purple-50/30 dark:from-slate-950 dark:via-slate-900 dark:to-purple-950/20" />
                    <GlowingOrbs variant="subtle" />
                </div>

                <div className="space-y-8 relative">
                    {/* Ultra Pro Header */}
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                        className="relative"
                    >
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-3 rounded-2xl bg-gradient-to-br from-primary-500 via-purple-500 to-pink-500 shadow-lg shadow-primary-500/30">
                                <BarChart3 className="w-7 h-7 text-white" />
                            </div>
                            <div>
                                <h1 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold">
                                    <AnimatedGradientText gradient="ocean" as="span">
                                        Thống kê & Phân tích
                                    </AnimatedGradientText>
                                </h1>
                            </div>
                        </div>
                        <p className="text-surface-600 dark:text-surface-400 text-lg ml-16">
                            Dữ liệu tổng hợp về báo cáo sự cố thời gian thực
                            {statsLoading && <Loader2 className="inline-block w-4 h-4 ml-2 animate-spin" />}
                        </p>
                    </motion.div>

                    {/* Overview Stats - Premium Glass Cards */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                        {overviewStats.map((stat, index) => (
                            <motion.div
                                key={stat.label}
                                initial={{ opacity: 0, y: 30, scale: 0.9 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                transition={{ delay: index * 0.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                            >
                                <GlassCard
                                    glowColor={stat.color === 'primary' ? 'blue' : stat.color === 'success' ? 'green' : stat.color === 'warning' ? 'orange' : 'pink'}
                                    tilt
                                    hoverLift
                                    className="p-6 group"
                                >
                                    <div className="flex items-start justify-between mb-4">
                                        <motion.div
                                            className={cn(
                                                "w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg",
                                                stat.color === 'primary' && 'bg-gradient-to-br from-blue-500 to-cyan-500 shadow-blue-500/30',
                                                stat.color === 'success' && 'bg-gradient-to-br from-green-500 to-emerald-500 shadow-green-500/30',
                                                stat.color === 'warning' && 'bg-gradient-to-br from-orange-500 to-amber-500 shadow-orange-500/30',
                                                stat.color === 'danger' && 'bg-gradient-to-br from-red-500 to-pink-500 shadow-red-500/30'
                                            )}
                                            whileHover={{ scale: 1.1, rotate: 5 }}
                                            transition={{ type: 'spring', stiffness: 300 }}
                                        >
                                            <stat.icon className="w-7 h-7 text-white" />
                                        </motion.div>
                                        {stat.change > 0 && (
                                            <motion.div
                                                className={cn(
                                                    "flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-full",
                                                    stat.trend === 'up' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700'
                                                )}
                                                initial={{ scale: 0 }}
                                                animate={{ scale: 1 }}
                                                transition={{ delay: 0.5 + index * 0.1 }}
                                            >
                                                {stat.trend === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                                                +{stat.change}
                                            </motion.div>
                                        )}
                                    </div>
                                    <div className="text-3xl md:text-4xl font-black text-surface-900 dark:text-white mb-2">
                                        {statsLoading ? <Loader2 className="w-8 h-8 animate-spin" /> : <AnimatedCounter value={stat.value} />}
                                    </div>
                                    <div className="text-sm font-medium text-surface-500 dark:text-surface-400">{stat.label}</div>

                                    {/* Decorative line */}
                                    <motion.div
                                        className={cn(
                                            "absolute bottom-0 left-0 h-1 rounded-full",
                                            stat.color === 'primary' && 'bg-gradient-to-r from-blue-500 to-cyan-500',
                                            stat.color === 'success' && 'bg-gradient-to-r from-green-500 to-emerald-500',
                                            stat.color === 'warning' && 'bg-gradient-to-r from-orange-500 to-amber-500',
                                            stat.color === 'danger' && 'bg-gradient-to-r from-red-500 to-pink-500'
                                        )}
                                        initial={{ width: 0 }}
                                        animate={{ width: '100%' }}
                                        transition={{ delay: 0.5 + index * 0.15, duration: 0.8 }}
                                    />
                                </GlassCard>
                            </motion.div>
                        ))}
                    </div>

                    {/* Charts Grid */}
                    <div className="grid lg:grid-cols-2 gap-6">
                        {/* Monthly Trend */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                            className="card p-6"
                        >
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h3 className="text-lg font-semibold text-surface-900 dark:text-white">Xu hướng hàng tháng</h3>
                                    <p className="text-sm text-surface-500">Báo cáo vs Đã xử lý</p>
                                </div>
                                <TrendingUp className="w-5 h-5 text-primary-500" />
                            </div>

                            {/* Bar Chart */}
                            <div className="h-64 flex items-end gap-1.5">
                                {(monthlyData || defaultMonthlyData).map((item: MonthlyStat, index: number) => (
                                    <div key={item.month} className="flex-1 flex flex-col items-center gap-1">
                                        <div className="w-full flex gap-0.5 items-end h-48">
                                            <motion.div
                                                initial={{ height: 0 }}
                                                animate={{ height: `${(item.reports / maxReports) * 100}%` }}
                                                transition={{ delay: 0.5 + index * 0.05, duration: 0.5 }}
                                                className="flex-1 bg-primary-500 rounded-t-sm opacity-80"
                                            />
                                            <motion.div
                                                initial={{ height: 0 }}
                                                animate={{ height: `${(item.resolved / maxReports) * 100}%` }}
                                                transition={{ delay: 0.6 + index * 0.05, duration: 0.5 }}
                                                className="flex-1 bg-success-500 rounded-t-sm"
                                            />
                                        </div>
                                        <span className="text-xs text-surface-500">{item.month}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="flex justify-center gap-6 mt-4">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-primary-500 opacity-80" />
                                    <span className="text-sm text-surface-600 dark:text-surface-400">Báo cáo</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-success-500" />
                                    <span className="text-sm text-surface-600 dark:text-surface-400">Đã xử lý</span>
                                </div>
                            </div>
                        </motion.div>

                        {/* Category Distribution */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                            className="card p-6"
                        >
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h3 className="text-lg font-semibold text-surface-900 dark:text-white">Phân bố danh mục</h3>
                                    <p className="text-sm text-surface-500">Theo loại sự cố</p>
                                </div>
                                <PieChart className="w-5 h-5 text-primary-500" />
                            </div>

                            <div className="space-y-3">
                                {(categoryData || defaultCategoryData).map((cat: CategoryStat, index: number) => (
                                    <motion.div
                                        key={cat.name}
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.6 + index * 0.1 }}
                                        className="flex items-center gap-4"
                                    >
                                        <div
                                            className="w-3 h-3 rounded-full flex-shrink-0"
                                            style={{ backgroundColor: cat.color }}
                                        />
                                        <div className="flex-1">
                                            <div className="flex justify-between text-sm mb-1">
                                                <span className="font-medium text-surface-700 dark:text-surface-300">{cat.name}</span>
                                                <span className="text-surface-500">{formatNumber(cat.value)}</span>
                                            </div>
                                            <div className="h-2 bg-surface-100 dark:bg-surface-800 rounded-full overflow-hidden">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${cat.percentage}%` }}
                                                    transition={{ delay: 0.8 + index * 0.1, duration: 0.5 }}
                                                    className="h-full rounded-full"
                                                    style={{ backgroundColor: cat.color }}
                                                />
                                            </div>
                                        </div>
                                        <span className="text-sm font-semibold text-surface-900 dark:text-white w-10 text-right">
                                            {cat.percentage}%
                                        </span>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>
                    </div>

                    {/* District Heat Map (Simplified) */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.7 }}
                        className="card p-6"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h3 className="text-lg font-semibold text-surface-900 dark:text-white">Phân bố theo khu vực</h3>
                                <p className="text-sm text-surface-500">Số lượng báo cáo theo quận/huyện</p>
                            </div>
                            <MapPin className="w-5 h-5 text-primary-500" />
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {[...(districtHeatData || defaultDistrictData)].sort((a: DistrictStat, b: DistrictStat) => b.reports - a.reports).map((district: DistrictStat, index: number) => {
                                const maxVal = (districtHeatData || defaultDistrictData)[0]?.reports || 1;
                                const intensity = district.reports / maxVal;
                                return (
                                    <motion.div
                                        key={district.name}
                                        initial={{ opacity: 0, scale: 0.8 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: 0.8 + index * 0.05 }}
                                        className="relative p-4 rounded-xl overflow-hidden group cursor-pointer"
                                        style={{
                                            background: `linear-gradient(135deg, 
                                                rgba(239, 68, 68, ${intensity * 0.3}) 0%, 
                                                rgba(249, 115, 22, ${intensity * 0.2}) 100%)`
                                        }}
                                    >
                                        <div className="absolute inset-0 bg-gradient-to-br from-transparent to-black/5" />
                                        <div className="relative">
                                            <div className="text-2xl font-bold text-surface-900 dark:text-white mb-1">
                                                {formatNumber(district.reports)}
                                            </div>
                                            <div className="text-sm text-surface-600 dark:text-surface-400">{district.name}</div>
                                        </div>
                                        <div
                                            className="absolute top-2 right-2 w-2 h-2 rounded-full"
                                            style={{
                                                backgroundColor: intensity > 0.7 ? '#EF4444' : intensity > 0.4 ? '#F59E0B' : '#10B981'
                                            }}
                                        />
                                    </motion.div>
                                );
                            })}
                        </div>
                    </motion.div>

                    {/* Quick Stats */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.9 }}
                        className="grid md:grid-cols-3 gap-4"
                    >
                        <div className="card p-5 flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white">
                                <Users className="w-6 h-6" />
                            </div>
                            <div>
                                <div className="text-2xl font-bold text-surface-900 dark:text-white">
                                    <AnimatedCounter value={45678} />
                                </div>
                                <div className="text-sm text-surface-500">Người dùng tham gia</div>
                            </div>
                        </div>

                        <div className="card p-5 flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-warning-500 to-danger-500 flex items-center justify-center text-white">
                                <Activity className="w-6 h-6" />
                            </div>
                            <div>
                                <div className="text-2xl font-bold text-surface-900 dark:text-white">48h</div>
                                <div className="text-sm text-surface-500">Thời gian xử lý TB</div>
                            </div>
                        </div>

                        <div className="card p-5 flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-success-500 to-primary-500 flex items-center justify-center text-white">
                                <Zap className="w-6 h-6" />
                            </div>
                            <div>
                                <div className="text-2xl font-bold text-surface-900 dark:text-white">82%</div>
                                <div className="text-sm text-surface-500">Tỷ lệ hoàn thành</div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </Layout>
        </>
    );
}
