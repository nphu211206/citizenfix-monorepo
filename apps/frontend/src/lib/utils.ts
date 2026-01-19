/******************************************************************************
 * CitizenFix Frontend - Utility Functions
 * 
 * Common utility functions for the frontend
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// =============================================================================
// CLASS NAME UTILITIES
// =============================================================================

/**
 * Merge Tailwind classes with clsx
 */
export function cn(...inputs: ClassValue[]): string {
    return twMerge(clsx(inputs));
}

// =============================================================================
// FORMAT UTILITIES
// =============================================================================

/**
 * Format a date to Vietnamese locale
 */
export function formatDate(date: string | Date, options?: Intl.DateTimeFormatOptions): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString('vi-VN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        ...options,
    });
}

/**
 * Format relative time (e.g., "2 giờ trước")
 */
export function formatRelativeTime(date: string | Date): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffSeconds = Math.floor(diffMs / 1000);
    const diffMinutes = Math.floor(diffSeconds / 60);
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffSeconds < 60) {
        return 'Vừa xong';
    } else if (diffMinutes < 60) {
        return `${diffMinutes} phút trước`;
    } else if (diffHours < 24) {
        return `${diffHours} giờ trước`;
    } else if (diffDays < 7) {
        return `${diffDays} ngày trước`;
    } else {
        return formatDate(d);
    }
}

/**
 * Format file size
 */
export function formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

/**
 * Format number with thousand separators
 * Uses consistent formatting to avoid hydration mismatches
 */
export function formatNumber(num: number): string {
    // Use a consistent, locale-independent formatting to avoid hydration errors
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

// =============================================================================
// STATUS UTILITIES
// =============================================================================

export const STATUS_CONFIG = {
    pending: {
        label: 'Chờ xử lý',
        color: 'warning',
        bgClass: 'bg-warning-100 text-warning-700',
        dotClass: 'bg-warning-500',
    },
    confirmed: {
        label: 'Đã xác nhận',
        color: 'primary',
        bgClass: 'bg-primary-100 text-primary-700',
        dotClass: 'bg-primary-500',
    },
    in_progress: {
        label: 'Đang xử lý',
        color: 'accent',
        bgClass: 'bg-accent-100 text-accent-700',
        dotClass: 'bg-accent-500',
    },
    resolved: {
        label: 'Đã giải quyết',
        color: 'success',
        bgClass: 'bg-success-100 text-success-700',
        dotClass: 'bg-success-500',
    },
    rejected: {
        label: 'Từ chối',
        color: 'danger',
        bgClass: 'bg-danger-100 text-danger-700',
        dotClass: 'bg-danger-500',
    },
    closed: {
        label: 'Đã đóng',
        color: 'surface',
        bgClass: 'bg-surface-100 text-surface-700',
        dotClass: 'bg-surface-500',
    },
} as const;

export const PRIORITY_CONFIG = {
    low: {
        label: 'Thấp',
        color: 'surface',
        bgClass: 'bg-surface-100 text-surface-700',
    },
    medium: {
        label: 'Trung bình',
        color: 'warning',
        bgClass: 'bg-warning-100 text-warning-700',
    },
    high: {
        label: 'Cao',
        color: 'danger',
        bgClass: 'bg-danger-100 text-danger-700',
    },
    critical: {
        label: 'Khẩn cấp',
        color: 'danger',
        bgClass: 'bg-danger-500 text-white',
    },
} as const;

// =============================================================================
// VALIDATION UTILITIES
// =============================================================================

/**
 * Check if a string is a valid email
 */
export function isValidEmail(email: string): boolean {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

/**
 * Check if a string is a valid Vietnamese phone number
 */
export function isValidPhone(phone: string): boolean {
    const regex = /^(0|\+84)[0-9]{9,10}$/;
    return regex.test(phone.replace(/\s/g, ''));
}

// =============================================================================
// MISC UTILITIES
// =============================================================================

/**
 * Create a debounced function
 */
export function debounce<T extends (...args: any[]) => any>(
    fn: T,
    delay: number
): (...args: Parameters<T>) => void {
    let timeoutId: NodeJS.Timeout;

    return (...args: Parameters<T>) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => fn(...args), delay);
    };
}

/**
 * Sleep for a given number of milliseconds
 */
export function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Generate a random ID
 */
export function generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text;
    return `${text.substring(0, maxLength)}...`;
}

/**
 * Get image URL from API path
 */
export function getImageUrl(path: string | null | undefined): string {
    if (!path) return '/placeholder.jpg';
    if (path.startsWith('http')) return path;

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
    return `${apiUrl}${path}`;
}

/**
 * Check if we're on the client side
 */
export function isClient(): boolean {
    return typeof window !== 'undefined';
}

/**
 * Scroll to top of page
 */
export function scrollToTop(smooth = true): void {
    if (isClient()) {
        window.scrollTo({
            top: 0,
            behavior: smooth ? 'smooth' : 'auto',
        });
    }
}
