/******************************************************************************
 * CitizenFix Frontend - Homepage
 * 
 * Stunning landing page with hero section, stats, and call-to-action
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
    ArrowRight,
    MapPin,
    Users,
    CheckCircle2,
    Clock,
    TrendingUp,
    Shield,
    Zap,
    Star
} from 'lucide-react';
import { Layout, AnimatedButton, ReportCard } from '@/components';
import useSWR from 'swr';
import { fetcher, reportsApi } from '@/lib/api';
import { formatNumber } from '@/lib/utils';

// =============================================================================
// MOCK DATA FOR DEMO
// =============================================================================

const mockRecentReports = [
    {
        id: '1',
        reportNumber: 'CF-2026-001234',
        title: 'Đèn đường hư hỏng tại ngã tư Phạm Văn Đồng',
        category: { id: 2, name: 'Chiếu sáng', icon: 'lightbulb', color: '#FFC107' },
        location: { ward: 'Phường 1', district: 'Gò Vấp', city: 'TP.HCM' },
        status: 'in_progress' as const,
        priority: 'high' as const,
        stats: { viewCount: 234, upvoteCount: 45, photoCount: 3 },
        primaryPhoto: undefined,
        createdAt: new Date().toISOString(),
    },
    {
        id: '2',
        reportNumber: 'CF-2026-001235',
        title: 'Hố ga mất nắp trên đường Nguyễn Kiệm',
        category: { id: 1, name: 'Đường xá', icon: 'road', color: '#4CAF50' },
        location: { ward: 'Phường 3', district: 'Phú Nhuận', city: 'TP.HCM' },
        status: 'pending' as const,
        priority: 'critical' as const,
        stats: { viewCount: 567, upvoteCount: 89, photoCount: 2 },
        primaryPhoto: undefined,
        createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
        id: '3',
        reportNumber: 'CF-2026-001236',
        title: 'Ngập nước kéo dài tại khu vực',
        category: { id: 3, name: 'Thoát nước', icon: 'droplet', color: '#2196F3' },
        location: { ward: 'Phường 5', district: 'Quận 7', city: 'TP.HCM' },
        status: 'resolved' as const,
        priority: 'medium' as const,
        stats: { viewCount: 123, upvoteCount: 23, photoCount: 5 },
        primaryPhoto: undefined,
        createdAt: new Date(Date.now() - 172800000).toISOString(),
    },
];

const stats = [
    { label: 'Báo cáo tiếp nhận', value: 12450, icon: MapPin, color: 'primary' },
    { label: 'Đã giải quyết', value: 10234, icon: CheckCircle2, color: 'success' },
    { label: 'Người dùng', value: 45678, icon: Users, color: 'accent' },
    { label: 'Thời gian TB giải quyết', value: '48h', icon: Clock, color: 'warning' },
];

const features = [
    {
        icon: Zap,
        title: 'Báo cáo nhanh chóng',
        description: 'Chỉ cần vài thao tác đơn giản để gửi báo cáo sự cố với hình ảnh và vị trí.',
        color: 'primary',
    },
    {
        icon: TrendingUp,
        title: 'Theo dõi tiến độ',
        description: 'Cập nhật trạng thái xử lý theo thời gian thực, minh bạch và rõ ràng.',
        color: 'accent',
    },
    {
        icon: Shield,
        title: 'An toàn & Bảo mật',
        description: 'Thông tin của bạn được bảo vệ. Hỗ trợ báo cáo ẩn danh.',
        color: 'success',
    },
];

// =============================================================================
// COMPONENT
// =============================================================================

export default function HomePage() {
    return (
        <Layout noPadding fullWidth>
            {/* Hero Section */}
            <section className="relative overflow-hidden">
                {/* Background */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-white to-accent-50 dark:from-surface-950 dark:via-surface-900 dark:to-surface-950" />

                {/* Animated Blobs */}
                <div className="absolute inset-0 overflow-hidden">
                    <motion.div
                        className="absolute w-[500px] h-[500px] rounded-full bg-primary-400/20 blur-3xl"
                        animate={{
                            x: [0, 100, 0],
                            y: [0, -50, 0],
                        }}
                        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                        style={{ top: '-20%', left: '10%' }}
                    />
                    <motion.div
                        className="absolute w-[400px] h-[400px] rounded-full bg-accent-400/20 blur-3xl"
                        animate={{
                            x: [0, -80, 0],
                            y: [0, 60, 0],
                        }}
                        transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
                        style={{ top: '30%', right: '10%' }}
                    />
                </div>

                <div className="relative container-app py-20 md:py-32 lg:py-40">
                    <div className="max-w-4xl mx-auto text-center">
                        {/* Badge */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 text-sm font-medium mb-8"
                        >
                            <Star className="w-4 h-4 fill-current" />
                            Nền tảng civic-tech hàng đầu Việt Nam
                        </motion.div>

                        {/* Main Heading */}
                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="text-5xl md:text-6xl lg:text-7xl font-display font-bold mb-6"
                        >
                            <span className="text-surface-900 dark:text-white">Cùng nhau </span>
                            <span className="gradient-text-hero">xây dựng</span>
                            <br />
                            <span className="text-surface-900 dark:text-white">thành phố tốt đẹp hơn</span>
                        </motion.h1>

                        {/* Description */}
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="text-lg md:text-xl text-surface-600 dark:text-surface-300 mb-10 max-w-2xl mx-auto"
                        >
                            Báo cáo sự cố hạ tầng đô thị chỉ trong vài giây. Theo dõi tiến độ xử lý
                            minh bạch. Kết nối người dân và chính quyền.
                        </motion.p>

                        {/* CTA Buttons */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                            className="flex flex-col sm:flex-row items-center justify-center gap-4"
                        >
                            <Link href="/reports/create">
                                <AnimatedButton
                                    variant="primary"
                                    size="xl"
                                    icon={<ArrowRight className="w-5 h-5" />}
                                    iconPosition="right"
                                    glow
                                >
                                    Báo cáo sự cố ngay
                                </AnimatedButton>
                            </Link>
                            <Link href="/reports">
                                <AnimatedButton variant="secondary" size="xl">
                                    Xem các báo cáo
                                </AnimatedButton>
                            </Link>
                        </motion.div>

                        {/* Trust Badge */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.6 }}
                            className="mt-12 flex items-center justify-center gap-6 text-sm text-surface-500"
                        >
                            <span className="flex items-center gap-2">
                                <CheckCircle2 className="w-4 h-4 text-success-500" />
                                Miễn phí hoàn toàn
                            </span>
                            <span className="flex items-center gap-2">
                                <CheckCircle2 className="w-4 h-4 text-success-500" />
                                Không cần đăng ký
                            </span>
                            <span className="flex items-center gap-2">
                                <CheckCircle2 className="w-4 h-4 text-success-500" />
                                Bảo mật thông tin
                            </span>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="py-16 md:py-20 bg-white dark:bg-surface-900 border-y border-surface-100 dark:border-surface-800">
                <div className="container-app">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        {stats.map((stat, index) => {
                            const Icon = stat.icon;
                            return (
                                <motion.div
                                    key={stat.label}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.1 }}
                                    className="text-center"
                                >
                                    <div className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-${stat.color}-100 dark:bg-${stat.color}-900/30 mb-4`}>
                                        <Icon className={`w-7 h-7 text-${stat.color}-500`} />
                                    </div>
                                    <div className="text-3xl md:text-4xl font-bold text-surface-900 dark:text-white mb-1">
                                        {typeof stat.value === 'number' ? formatNumber(stat.value) : stat.value}
                                    </div>
                                    <div className="text-sm text-surface-500 dark:text-surface-400">
                                        {stat.label}
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="section bg-surface-50 dark:bg-surface-950">
                <div className="container-app">
                    <div className="text-center mb-16">
                        <motion.h2
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="text-3xl md:text-4xl font-display font-bold text-surface-900 dark:text-white mb-4"
                        >
                            Tại sao chọn <span className="gradient-text">CitizenFix</span>?
                        </motion.h2>
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.1 }}
                            className="text-lg text-surface-600 dark:text-surface-300 max-w-2xl mx-auto"
                        >
                            Nền tảng được thiết kế để mang lại trải nghiệm tốt nhất cho người dùng
                        </motion.p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {features.map((feature, index) => {
                            const Icon = feature.icon;
                            return (
                                <motion.div
                                    key={feature.title}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.1 }}
                                    className="group"
                                >
                                    <div className="card p-8 h-full hover:border-primary-200 dark:hover:border-primary-700">
                                        <div className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-${feature.color}-100 dark:bg-${feature.color}-900/30 mb-6 group-hover:scale-110 transition-transform`}>
                                            <Icon className={`w-7 h-7 text-${feature.color}-500`} />
                                        </div>
                                        <h3 className="text-xl font-semibold text-surface-900 dark:text-white mb-3">
                                            {feature.title}
                                        </h3>
                                        <p className="text-surface-600 dark:text-surface-400">
                                            {feature.description}
                                        </p>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Recent Reports Section */}
            <section className="section">
                <div className="container-app">
                    <div className="flex items-center justify-between mb-12">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                        >
                            <h2 className="text-3xl md:text-4xl font-display font-bold text-surface-900 dark:text-white mb-2">
                                Báo cáo gần đây
                            </h2>
                            <p className="text-surface-600 dark:text-surface-400">
                                Các sự cố mới được báo cáo bởi cộng đồng
                            </p>
                        </motion.div>
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                        >
                            <Link href="/reports">
                                <AnimatedButton
                                    variant="ghost"
                                    icon={<ArrowRight className="w-4 h-4" />}
                                    iconPosition="right"
                                >
                                    Xem tất cả
                                </AnimatedButton>
                            </Link>
                        </motion.div>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {mockRecentReports.map((report, index) => (
                            <ReportCard key={report.id} report={report} index={index} />
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 md:py-32 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-primary-600 to-accent-600" />
                <div className="absolute inset-0 bg-[url('/pattern.svg')] opacity-10" />

                <div className="container-app relative">
                    <div className="max-w-3xl mx-auto text-center">
                        <motion.h2
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="text-3xl md:text-5xl font-display font-bold text-white mb-6"
                        >
                            Bạn phát hiện sự cố?<br />
                            Báo cáo ngay hôm nay!
                        </motion.h2>
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.1 }}
                            className="text-lg text-white/80 mb-10"
                        >
                            Mỗi báo cáo của bạn góp phần xây dựng thành phố an toàn và văn minh hơn
                        </motion.p>
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.2 }}
                        >
                            <Link href="/reports/create">
                                <button className="inline-flex items-center gap-3 px-8 py-4 text-lg font-semibold bg-white text-primary-600 rounded-2xl shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
                                    Tạo báo cáo miễn phí
                                    <ArrowRight className="w-5 h-5" />
                                </button>
                            </Link>
                        </motion.div>
                    </div>
                </div>
            </section>
        </Layout>
    );
}
