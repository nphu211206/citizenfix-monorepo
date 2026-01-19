import React from 'react';
import { useRouter } from 'next/router';
import useSWR from 'swr';
import { reportsApi } from '@/lib/api';
import { Layout, ReportCard } from '@/components';
import { motion } from 'framer-motion';
import { ArrowLeft, MapPin, Calendar, User, Tag, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import Link from 'next/link';
import { formatRelativeTime } from '@/lib/utils';

export default function ReportDetailPage() {
    const router = useRouter();
    const { id } = router.query;

    const { data: reportData, error } = useSWR(
        id ? `/reports/${id}` : null,
        () => reportsApi.getById(id as string).then(res => res.data.data)
    );

    const loading = !reportData && !error;

    if (loading) {
        return (
            <Layout>
                <div className="flex items-center justify-center min-h-[60vh]">
                    <div className="animate-spin w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full" />
                </div>
            </Layout>
        );
    }

    if (error || !reportData) {
        return (
            <Layout>
                <div className="text-center py-20">
                    <h2 className="text-2xl font-bold text-surface-900 dark:text-white mb-4">
                        Không tìm thấy báo cáo
                    </h2>
                    <p className="text-surface-600 dark:text-surface-400 mb-8">
                        Báo cáo này không tồn tại hoặc đã bị xóa.
                    </p>
                    <Link href="/reports">
                        <button className="px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors">
                            Quay lại danh sách
                        </button>
                    </Link>
                </div>
            </Layout>
        );
    }

    const { title, description, category, location, status, priority, photos, stats, createdAt, reporter } = reportData;

    return (
        <Layout>
            <div className="max-w-4xl mx-auto">
                <Link href="/reports" className="inline-flex items-center gap-2 text-surface-600 mb-6 hover:text-primary-600 transition-colors">
                    <ArrowLeft className="w-5 h-5" />
                    Quay lại danh sách
                </Link>

                <div className="grid md:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="md:col-span-2 space-y-8">
                        {/* Header */}
                        <div>
                            <div className="flex items-center gap-3 mb-4">
                                <span className={`px-3 py-1 rounded-full text-sm font-medium bg-${category.color}-100 text-${category.color}-700`}>
                                    {category.name}
                                </span>
                                <span className={`px-3 py-1 rounded-full text-sm font-medium ${priority === 'critical' ? 'bg-danger-100 text-danger-700' :
                                        priority === 'high' ? 'bg-warning-100 text-warning-700' :
                                            'bg-primary-100 text-primary-700'
                                    }`}>
                                    {priority === 'critical' ? 'Khẩn cấp' : priority === 'high' ? 'Cao' : 'Thường'}
                                </span>
                            </div>
                            <h1 className="text-3xl md:text-4xl font-bold text-surface-900 dark:text-white mb-4">
                                {title}
                            </h1>
                            <div className="flex items-center gap-4 text-surface-500 text-sm">
                                <div className="flex items-center gap-1">
                                    <Clock className="w-4 h-4" />
                                    {formatRelativeTime(createdAt)}
                                </div>
                                <div className="flex items-center gap-1">
                                    <MapPin className="w-4 h-4" />
                                    {location.address}, {location.ward}
                                </div>
                            </div>
                        </div>

                        {/* Images */}
                        {photos && photos.length > 0 && (
                            <div className="space-y-4">
                                <div className="rounded-2xl overflow-hidden border border-surface-200 dark:border-surface-700 shadow-sm">
                                    <img
                                        src={photos[0].url}
                                        alt="Primary evidence"
                                        className="w-full h-auto object-cover max-h-[500px]"
                                    />
                                </div>
                                {photos.length > 1 && (
                                    <div className="grid grid-cols-4 gap-4">
                                        {photos.slice(1).map((photo: any) => (
                                            <div key={photo.id} className="rounded-xl overflow-hidden aspect-square border border-surface-200 dark:border-surface-700">
                                                <img
                                                    src={photo.url}
                                                    alt="Evidence"
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Description */}
                        <div className="bg-white dark:bg-surface-900 p-6 rounded-2xl border border-surface-200 dark:border-surface-800 shadow-sm">
                            <h3 className="text-xl font-bold mb-4 text-surface-900 dark:text-white">Chi tiết sự cố</h3>
                            <p className="text-surface-600 dark:text-surface-300 whitespace-pre-line leading-relaxed">
                                {description}
                            </p>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Status Card */}
                        <div className="bg-white dark:bg-surface-900 p-6 rounded-2xl border border-surface-200 dark:border-surface-800 shadow-sm sticky top-24">
                            <h3 className="font-bold text-surface-900 dark:text-white mb-4">Trạng thái xử lý</h3>

                            <div className="space-y-6 relative">
                                {/* Vertical Line */}
                                <div className="absolute top-2 left-3 bottom-2 w-0.5 bg-surface-200 dark:bg-surface-700 -z-10" />

                                {/* Timeline Items */}
                                <div className="flex gap-4">
                                    <div className="w-6 h-6 rounded-full bg-success-500 border-4 border-white dark:border-surface-900 shrink-0" />
                                    <div>
                                        <div className="font-bold text-surface-900 dark:text-white">Đã tiếp nhận</div>
                                        <div className="text-xs text-surface-500">{formatRelativeTime(createdAt)}</div>
                                        <div className="text-sm text-surface-600 mt-1">Hệ thống đã ghi nhận báo cáo.</div>
                                    </div>
                                </div>

                                <div className="flex gap-4 opacity-50">
                                    <div className="w-6 h-6 rounded-full bg-surface-300 border-4 border-white dark:border-surface-900 shrink-0" />
                                    <div>
                                        <div className="font-bold text-surface-900 dark:text-white">Đang xử lý</div>
                                        <div className="text-sm text-surface-600 mt-1">Đơn vị thi công đang khắc phục.</div>
                                    </div>
                                </div>

                                <div className="flex gap-4 opacity-50">
                                    <div className="w-6 h-6 rounded-full bg-surface-300 border-4 border-white dark:border-surface-900 shrink-0" />
                                    <div>
                                        <div className="font-bold text-surface-900 dark:text-white">Hoàn thành</div>
                                        <div className="text-sm text-surface-600 mt-1">Sự cố đã được giải quyết.</div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-6 pt-6 border-t border-surface-200 dark:border-surface-800">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                                        <User className="w-5 h-5 text-primary-600" />
                                    </div>
                                    <div>
                                        <div className="text-sm font-medium text-surface-900 dark:text-white">Người báo cáo</div>
                                        <div className="text-xs text-surface-500">
                                            {reporter.isAnonymous ? 'Ẩn danh' : reporter.name}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
