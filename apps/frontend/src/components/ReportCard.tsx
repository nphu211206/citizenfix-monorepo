/******************************************************************************
 * CitizenFix Frontend - Report Card Component
 * 
 * Animated card displaying report summary with status, priority, and image
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
    MapPin,
    Clock,
    Eye,
    ThumbsUp,
    ChevronRight,
    ImageIcon
} from 'lucide-react';
import { cn, formatRelativeTime, STATUS_CONFIG, PRIORITY_CONFIG, getImageUrl } from '@/lib/utils';

// =============================================================================
// TYPES
// =============================================================================

interface ReportCardProps {
    report: {
        id: string;
        reportNumber: string;
        title: string;
        description?: string;
        category: {
            id: number;
            name: string;
            icon?: string;
            color?: string;
        };
        location: {
            address?: string;
            ward?: string;
            district?: string;
            city?: string;
        };
        status: keyof typeof STATUS_CONFIG;
        priority: keyof typeof PRIORITY_CONFIG;
        stats: {
            viewCount: number;
            upvoteCount: number;
            photoCount: number;
        };
        primaryPhoto?: string;
        createdAt: string;
    };
    index?: number;
    className?: string;
}

// =============================================================================
// COMPONENT
// =============================================================================

export default function ReportCard({ report, index = 0, className }: ReportCardProps) {
    const statusConfig = STATUS_CONFIG[report.status] || STATUS_CONFIG.pending;
    const priorityConfig = PRIORITY_CONFIG[report.priority] || PRIORITY_CONFIG.medium;

    const [formattedTime, setFormattedTime] = React.useState<string>('');

    React.useEffect(() => {
        setFormattedTime(formatRelativeTime(report.createdAt));
    }, [report.createdAt]);

    const locationText = [report.location.ward, report.location.district, report.location.city]
        .filter(Boolean)
        .join(', ');

    return (
        <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
                delay: index * 0.08,
                duration: 0.5,
                ease: [0.22, 1, 0.36, 1],
            }}
            whileHover={{ y: -8, scale: 1.02 }}
            className={cn('group', className)}
        >
            <Link href={`/reports/${report.id}`}>
                <article className={cn(
                    'relative overflow-hidden',
                    'bg-white/80 dark:bg-slate-900/80',
                    'backdrop-blur-xl',
                    'rounded-2xl',
                    'border border-white/20 dark:border-slate-700/50',
                    'shadow-lg hover:shadow-2xl',
                    'transition-all duration-500',
                    'hover:border-primary-300/50 dark:hover:border-primary-600/50',
                    // Animated gradient border effect
                    'before:absolute before:inset-0 before:rounded-2xl before:p-[1px]',
                    'before:bg-gradient-to-r before:from-transparent before:via-primary-500/20 before:to-transparent',
                    'before:opacity-0 hover:before:opacity-100 before:transition-opacity before:duration-500'
                )}>
                    {/* Image */}
                    <div className="relative aspect-[16/9] overflow-hidden bg-surface-100 dark:bg-surface-700">
                        {report.primaryPhoto ? (
                            <Image
                                src={getImageUrl(report.primaryPhoto)}
                                alt={report.title}
                                fill
                                className="object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                        ) : (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <ImageIcon className="w-12 h-12 text-surface-300 dark:text-surface-600" />
                            </div>
                        )}

                        {/* Category Badge */}
                        <div
                            className="absolute top-3 left-3 px-3 py-1.5 rounded-full text-xs font-medium text-white backdrop-blur-md"
                            style={{ backgroundColor: report.category.color || '#64748b' }}
                        >
                            {report.category.name}
                        </div>

                        {/* Photo Count */}
                        {report.stats.photoCount > 1 && (
                            <div className="absolute bottom-3 right-3 px-2 py-1 rounded-lg bg-black/50 backdrop-blur-md text-white text-xs font-medium flex items-center gap-1">
                                <ImageIcon className="w-3 h-3" />
                                {report.stats.photoCount}
                            </div>
                        )}

                        {/* Gradient Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>

                    {/* Content */}
                    <div className="p-5">
                        {/* Status & Priority */}
                        <div className="flex items-center gap-2 mb-3">
                            {/* Status Badge */}
                            <span className={cn(
                                'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium',
                                statusConfig.bgClass
                            )}>
                                <span className={cn('w-1.5 h-1.5 rounded-full', statusConfig.dotClass)} />
                                {statusConfig.label}
                            </span>

                            {/* Priority Badge (only for high/critical) */}
                            {(report.priority === 'high' || report.priority === 'critical') && (
                                <span className={cn(
                                    'px-2 py-1 rounded-full text-xs font-medium',
                                    priorityConfig.bgClass
                                )}>
                                    {priorityConfig.label}
                                </span>
                            )}
                        </div>

                        {/* Report Number & Title */}
                        <div className="mb-3">
                            <span className="text-xs text-surface-400 dark:text-surface-500 font-mono">
                                {report.reportNumber}
                            </span>
                            <h3 className="text-lg font-semibold text-surface-900 dark:text-surface-100 line-clamp-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                                {report.title}
                            </h3>
                        </div>

                        {/* Location */}
                        {locationText && (
                            <div className="flex items-start gap-2 text-sm text-surface-500 dark:text-surface-400 mb-4">
                                <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5" />
                                <span className="line-clamp-1">{locationText}</span>
                            </div>
                        )}

                        {/* Footer */}
                        <div className="flex items-center justify-between pt-4 border-t border-surface-100 dark:border-surface-700">
                            {/* Stats */}
                            <div className="flex items-center gap-4 text-sm text-surface-400">
                                <span className="flex items-center gap-1">
                                    <Eye className="w-4 h-4" />
                                    {report.stats.viewCount}
                                </span>
                                <span className="flex items-center gap-1">
                                    <ThumbsUp className="w-4 h-4" />
                                    {report.stats.upvoteCount}
                                </span>
                            </div>

                            {/* Time */}
                            <div className="flex items-center gap-1 text-sm text-surface-400">
                                <Clock className="w-4 h-4" />
                                <span>{formattedTime}</span>
                            </div>
                        </div>
                    </div>

                    {/* Hover Arrow */}
                    <motion.div
                        className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 group-hover:translate-x-0 -translate-x-2 transition-all duration-300"
                        initial={false}
                    >
                        <div className="w-8 h-8 rounded-full bg-primary-500 text-white flex items-center justify-center shadow-lg shadow-primary-500/30">
                            <ChevronRight className="w-5 h-5" />
                        </div>
                    </motion.div>
                </article>
            </Link>
        </motion.div>
    );
}
