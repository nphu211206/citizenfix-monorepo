/******************************************************************************
 * CitizenFix Frontend - Reports List Page
 * 
 * Display all reports with filtering and pagination
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';
import {
    Plus,
    Search,
    Filter,
    SlidersHorizontal,
    ChevronLeft,
    ChevronRight,
    Loader2,
    AlertCircle
} from 'lucide-react';
import useSWR from 'swr';
import { Layout, AnimatedButton, ReportCard } from '@/components';
import { fetcher, reportsApi, categoriesApi } from '@/lib/api';
import { cn, STATUS_CONFIG, PRIORITY_CONFIG, debounce } from '@/lib/utils';
import {
    GlowingOrbs,
    GlassCard,
    AnimatedGradientText,
    MagneticButton,
} from '@/components/effects';

// =============================================================================
// COMPONENT
// =============================================================================

export default function ReportsListPage() {
    const router = useRouter();
    const [showFilters, setShowFilters] = useState(false);

    // Filter state
    const [filters, setFilters] = useState({
        page: 1,
        limit: 12,
        status: '',
        priority: '',
        categoryId: '',
        search: '',
    });

    // Build query string
    const queryString = Object.entries(filters)
        .filter(([_, value]) => value !== '')
        .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
        .join('&');

    // Fetch reports
    const { data, error, isLoading, mutate } = useSWR(
        `/reports?${queryString}`,
        fetcher
    );

    // Fetch categories
    const { data: categoriesData } = useSWR('/categories?activeOnly=true', fetcher);

    const reports = data?.data || [];
    const pagination = data?.pagination || { page: 1, totalPages: 1, total: 0 };
    const categories = categoriesData?.data || [];

    // Handle search with debounce
    const handleSearch = debounce((value: string) => {
        setFilters((prev) => ({ ...prev, search: value, page: 1 }));
    }, 300);

    // Handle filter change
    const handleFilterChange = (key: string, value: string) => {
        setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
    };

    // Handle page change
    const handlePageChange = (newPage: number) => {
        setFilters((prev) => ({ ...prev, page: newPage }));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <Layout>
            {/* Background Effects */}
            <div className="fixed inset-0 -z-10">
                <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-cyan-50/30 to-blue-50/20 dark:from-slate-950 dark:via-slate-900 dark:to-blue-950/20" />
                <GlowingOrbs variant="subtle" />
            </div>

            <div className="space-y-8 relative">
                {/* Ultra Pro Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <div className="flex items-center gap-3 mb-2">
                            <motion.div
                                className="p-3 rounded-2xl bg-gradient-to-br from-cyan-500 via-blue-500 to-purple-500 shadow-lg shadow-blue-500/30"
                                whileHover={{ scale: 1.05, rotate: 5 }}
                            >
                                <Search className="w-7 h-7 text-white" />
                            </motion.div>
                            <h1 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold">
                                <AnimatedGradientText gradient="ocean" as="span">
                                    Danh sách báo cáo
                                </AnimatedGradientText>
                            </h1>
                        </div>
                        <p className="text-surface-600 dark:text-surface-400 text-lg ml-16">
                            <motion.span
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="inline-flex items-center gap-2"
                            >
                                <span className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                                    {pagination.total}
                                </span>
                                báo cáo được tìm thấy
                            </motion.span>
                        </p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <Link href="/reports/create">
                            <MagneticButton variant="primary" size="lg" glowOnHover>
                                <Plus className="w-5 h-5" />
                                Tạo báo cáo
                            </MagneticButton>
                        </Link>
                    </motion.div>
                </div>

                {/* Search & Filters - Premium Glass */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    <GlassCard glowColor="cyan" tilt={false} className="p-4 md:p-6">
                        <div className="flex flex-col md:flex-row gap-4">
                            {/* Search with Glow Effect */}
                            <div className="flex-1 relative group">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400 group-focus-within:text-primary-500 transition-colors" />
                                <input
                                    type="text"
                                    placeholder="Tìm kiếm báo cáo..."
                                    defaultValue={filters.search}
                                    onChange={(e) => handleSearch(e.target.value)}
                                    className="w-full pl-12 pr-4 py-3 rounded-xl bg-white/50 dark:bg-slate-800/50 border border-surface-200/50 dark:border-surface-700/50 text-surface-900 dark:text-white placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50 transition-all backdrop-blur-sm"
                                />
                            </div>

                            {/* Filter Toggle with Animation */}
                            <motion.button
                                className={cn(
                                    "inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all",
                                    showFilters
                                        ? "bg-gradient-to-r from-primary-500 to-purple-500 text-white shadow-lg shadow-primary-500/30"
                                        : "bg-white/50 dark:bg-slate-800/50 text-surface-700 dark:text-surface-300 border border-surface-200/50 dark:border-surface-700/50"
                                )}
                                onClick={() => setShowFilters(!showFilters)}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                <SlidersHorizontal className="w-5 h-5" />
                                Bộ lọc
                            </motion.button>
                        </div>

                        {/* Filter Panel */}
                        {showFilters && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="grid md:grid-cols-3 gap-4 mt-4 pt-4 border-t border-surface-100 dark:border-surface-700"
                            >
                                {/* Status Filter */}
                                <div>
                                    <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">
                                        Trạng thái
                                    </label>
                                    <select
                                        value={filters.status}
                                        onChange={(e) => handleFilterChange('status', e.target.value)}
                                        className="input"
                                    >
                                        <option value="">Tất cả</option>
                                        {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                                            <option key={key} value={key}>
                                                {config.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Priority Filter */}
                                <div>
                                    <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">
                                        Mức độ ưu tiên
                                    </label>
                                    <select
                                        value={filters.priority}
                                        onChange={(e) => handleFilterChange('priority', e.target.value)}
                                        className="input"
                                    >
                                        <option value="">Tất cả</option>
                                        {Object.entries(PRIORITY_CONFIG).map(([key, config]) => (
                                            <option key={key} value={key}>
                                                {config.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Category Filter */}
                                <div>
                                    <label className="block text-sm font-medium text-surface-700 dark:text-surface-300 mb-2">
                                        Danh mục
                                    </label>
                                    <select
                                        value={filters.categoryId}
                                        onChange={(e) => handleFilterChange('categoryId', e.target.value)}
                                        className="input"
                                    >
                                        <option value="">Tất cả</option>
                                        {categories.map((cat: any) => (
                                            <option key={cat.id} value={cat.id}>
                                                {cat.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </motion.div>
                        )}
                    </GlassCard>
                </motion.div>

                {/* Reports Grid */}
                {isLoading ? (
                    <div className="flex items-center justify-center py-20">
                        <Loader2 className="w-8 h-8 text-primary-500 animate-spin" />
                    </div>
                ) : error ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <AlertCircle className="w-12 h-12 text-danger-500 mb-4" />
                        <h3 className="text-lg font-semibold text-surface-900 dark:text-white mb-2">
                            Có lỗi xảy ra
                        </h3>
                        <p className="text-surface-600 dark:text-surface-400 mb-4">
                            Không thể tải danh sách báo cáo
                        </p>
                        <AnimatedButton variant="primary" onClick={() => mutate()}>
                            Thử lại
                        </AnimatedButton>
                    </div>
                ) : reports.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <div className="w-20 h-20 rounded-2xl bg-surface-100 dark:bg-surface-800 flex items-center justify-center mb-4">
                            <Search className="w-10 h-10 text-surface-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-surface-900 dark:text-white mb-2">
                            Không tìm thấy báo cáo
                        </h3>
                        <p className="text-surface-600 dark:text-surface-400 mb-4">
                            Thử thay đổi bộ lọc hoặc tạo báo cáo mới
                        </p>
                        <Link href="/reports/create">
                            <AnimatedButton variant="primary" icon={<Plus className="w-5 h-5" />}>
                                Tạo báo cáo mới
                            </AnimatedButton>
                        </Link>
                    </div>
                ) : (
                    <>
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {reports.map((report: any, index: number) => (
                                <ReportCard key={report.id} report={report} index={index} />
                            ))}
                        </div>

                        {/* Pagination */}
                        {pagination.totalPages > 1 && (
                            <div className="flex items-center justify-center gap-2 mt-8">
                                <AnimatedButton
                                    variant="secondary"
                                    size="sm"
                                    icon={<ChevronLeft className="w-4 h-4" />}
                                    onClick={() => handlePageChange(pagination.page - 1)}
                                    disabled={pagination.page === 1}
                                >
                                    Trước
                                </AnimatedButton>

                                <div className="flex items-center gap-1">
                                    {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                                        let pageNum;
                                        if (pagination.totalPages <= 5) {
                                            pageNum = i + 1;
                                        } else if (pagination.page <= 3) {
                                            pageNum = i + 1;
                                        } else if (pagination.page >= pagination.totalPages - 2) {
                                            pageNum = pagination.totalPages - 4 + i;
                                        } else {
                                            pageNum = pagination.page - 2 + i;
                                        }

                                        return (
                                            <button
                                                key={pageNum}
                                                onClick={() => handlePageChange(pageNum)}
                                                className={cn(
                                                    'w-10 h-10 rounded-xl text-sm font-medium transition-all',
                                                    pageNum === pagination.page
                                                        ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                                                        : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400 hover:bg-surface-200 dark:hover:bg-surface-700'
                                                )}
                                            >
                                                {pageNum}
                                            </button>
                                        );
                                    })}
                                </div>

                                <AnimatedButton
                                    variant="secondary"
                                    size="sm"
                                    icon={<ChevronRight className="w-4 h-4" />}
                                    iconPosition="right"
                                    onClick={() => handlePageChange(pagination.page + 1)}
                                    disabled={pagination.page === pagination.totalPages}
                                >
                                    Sau
                                </AnimatedButton>
                            </div>
                        )}
                    </>
                )}
            </div>
        </Layout>
    );
}
