/******************************************************************************
 * CitizenFix Database - Shared Types
 * 
 * This package contains shared TypeScript types used across the monorepo
 * for database entities and API contracts.
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

// =============================================================================
// ENUMS
// =============================================================================

export enum UserRole {
    CITIZEN = 'citizen',
    STAFF = 'staff',
    ADMIN = 'admin',
}

export enum ReportStatus {
    PENDING = 'pending',
    CONFIRMED = 'confirmed',
    IN_PROGRESS = 'in_progress',
    RESOLVED = 'resolved',
    REJECTED = 'rejected',
    CLOSED = 'closed',
}

export enum ReportPriority {
    LOW = 'low',
    MEDIUM = 'medium',
    HIGH = 'high',
    CRITICAL = 'critical',
}

export enum ReportSource {
    WEB = 'web',
    MOBILE = 'mobile',
    API = 'api',
    PHONE = 'phone',
    EMAIL = 'email',
    WALK_IN = 'walk-in',
}

export enum CommentType {
    COMMENT = 'comment',
    STATUS_UPDATE = 'status_update',
    INTERNAL = 'internal',
}

// =============================================================================
// DATABASE ENTITY TYPES
// =============================================================================

export interface User {
    id: string;
    email: string;
    passwordHash: string;
    fullName: string;
    phone?: string;
    avatarUrl?: string;
    role: UserRole;
    isActive: boolean;
    isVerified: boolean;
    verificationToken?: string;
    resetToken?: string;
    resetTokenExpires?: Date;
    refreshToken?: string;
    refreshTokenExpires?: Date;
    reportsCount: number;
    resolvedCount: number;
    lastLoginAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}

export interface Category {
    id: number;
    name: string;
    nameEn?: string;
    description?: string;
    icon?: string;
    color?: string;
    displayOrder: number;
    isActive: boolean;
    reportsCount: number;
    createdAt: Date;
    updatedAt: Date;
}

export interface Report {
    id: string;
    reportNumber: string;
    title: string;
    description: string;
    categoryId: number;
    userId?: string;
    reporterName?: string;
    reporterPhone?: string;
    reporterEmail?: string;
    latitude?: number;
    longitude?: number;
    address?: string;
    ward?: string;
    district?: string;
    city?: string;
    status: ReportStatus;
    priority: ReportPriority;
    assignedTo?: string;
    assignedAt?: Date;
    department?: string;
    resolutionNotes?: string;
    resolvedAt?: Date;
    resolvedBy?: string;
    isAnonymous: boolean;
    isPublic: boolean;
    viewCount: number;
    upvoteCount: number;
    source: ReportSource;
    createdAt: Date;
    updatedAt: Date;
}

export interface Photo {
    id: string;
    reportId: string;
    filePath: string;
    fileName: string;
    originalName: string;
    fileSize: number;
    mimeType: string;
    width?: number;
    height?: number;
    thumbnailPath?: string;
    displayOrder: number;
    caption?: string;
    isPrimary: boolean;
    isProcessed: boolean;
    uploadedAt: Date;
}

export interface Comment {
    id: string;
    reportId: string;
    userId: string;
    content: string;
    commentType: CommentType;
    isOfficial: boolean;
    isEdited: boolean;
    isDeleted: boolean;
    oldStatus?: ReportStatus;
    newStatus?: ReportStatus;
    createdAt: Date;
    updatedAt: Date;
}

export interface AuditLog {
    id: number;
    tableName: string;
    recordId: string;
    action: 'INSERT' | 'UPDATE' | 'DELETE';
    oldValues?: Record<string, unknown>;
    newValues?: Record<string, unknown>;
    changedFields?: string[];
    userId?: string;
    userEmail?: string;
    ipAddress?: string;
    userAgent?: string;
    requestId?: string;
    createdAt: Date;
}

export interface Notification {
    id: string;
    userId: string;
    title: string;
    message: string;
    notificationType: string;
    referenceId?: string;
    referenceType?: string;
    actionUrl?: string;
    isRead: boolean;
    readAt?: Date;
    createdAt: Date;
}

// =============================================================================
// VIEW TYPES
// =============================================================================

export interface ReportWithDetails extends Report {
    categoryName: string;
    categoryNameEn?: string;
    categoryIcon?: string;
    categoryColor?: string;
    reporterDisplayName: string;
    assignedToName?: string;
    photoCount: number;
    commentCount: number;
    primaryPhoto?: string;
}

export interface DashboardStats {
    totalReports: number;
    pendingReports: number;
    confirmedReports: number;
    inProgressReports: number;
    resolvedReports: number;
    rejectedReports: number;
    criticalReports: number;
    highPriorityReports: number;
    totalCitizens: number;
    totalStaff: number;
    reportsLast7Days: number;
    reportsLast30Days: number;
    avgResolutionHours: number;
}

// =============================================================================
// API REQUEST/RESPONSE TYPES
// =============================================================================

export interface CreateReportRequest {
    title: string;
    description: string;
    categoryId: number;
    latitude?: number;
    longitude?: number;
    address?: string;
    ward?: string;
    district?: string;
    city?: string;
    priority?: ReportPriority;
    isAnonymous?: boolean;
    reporterName?: string;
    reporterPhone?: string;
    reporterEmail?: string;
}

export interface UpdateReportRequest {
    title?: string;
    description?: string;
    categoryId?: number;
    status?: ReportStatus;
    priority?: ReportPriority;
    assignedTo?: string;
    department?: string;
    resolutionNotes?: string;
}

export interface CreateCommentRequest {
    content: string;
    commentType?: CommentType;
}

export interface PaginationParams {
    page: number;
    limit: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}

export interface ReportFilterParams extends PaginationParams {
    status?: ReportStatus | ReportStatus[];
    priority?: ReportPriority | ReportPriority[];
    categoryId?: number;
    userId?: string;
    assignedTo?: string;
    city?: string;
    district?: string;
    ward?: string;
    fromDate?: Date;
    toDate?: Date;
    search?: string;
}

export interface PaginatedResponse<T> {
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        hasMore: boolean;
    };
}

export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: {
        code: string;
        message: string;
        details?: unknown;
    };
    meta?: {
        requestId?: string;
        timestamp: string;
    };
}

// =============================================================================
// UTILITY TYPES
// =============================================================================

export type UserWithoutPassword = Omit<User, 'passwordHash' | 'refreshToken' | 'verificationToken' | 'resetToken'>;

export type CreateUser = Omit<User, 'id' | 'createdAt' | 'updatedAt' | 'reportsCount' | 'resolvedCount'>;

export type PublicReport = Omit<Report, 'reporterPhone' | 'reporterEmail'>;

// Status color mapping for UI
export const STATUS_COLORS: Record<ReportStatus, string> = {
    [ReportStatus.PENDING]: '#FFA726',      // Orange
    [ReportStatus.CONFIRMED]: '#42A5F5',    // Blue
    [ReportStatus.IN_PROGRESS]: '#AB47BC',  // Purple
    [ReportStatus.RESOLVED]: '#66BB6A',     // Green
    [ReportStatus.REJECTED]: '#EF5350',     // Red
    [ReportStatus.CLOSED]: '#78909C',       // Grey
};

// Priority color mapping for UI
export const PRIORITY_COLORS: Record<ReportPriority, string> = {
    [ReportPriority.LOW]: '#78909C',       // Grey
    [ReportPriority.MEDIUM]: '#FFA726',    // Orange
    [ReportPriority.HIGH]: '#EF5350',      // Red
    [ReportPriority.CRITICAL]: '#D32F2F',  // Dark Red
};

// Status labels in Vietnamese
export const STATUS_LABELS: Record<ReportStatus, string> = {
    [ReportStatus.PENDING]: 'Chờ xử lý',
    [ReportStatus.CONFIRMED]: 'Đã xác nhận',
    [ReportStatus.IN_PROGRESS]: 'Đang xử lý',
    [ReportStatus.RESOLVED]: 'Đã giải quyết',
    [ReportStatus.REJECTED]: 'Từ chối',
    [ReportStatus.CLOSED]: 'Đã đóng',
};

// Priority labels in Vietnamese
export const PRIORITY_LABELS: Record<ReportPriority, string> = {
    [ReportPriority.LOW]: 'Thấp',
    [ReportPriority.MEDIUM]: 'Trung bình',
    [ReportPriority.HIGH]: 'Cao',
    [ReportPriority.CRITICAL]: 'Khẩn cấp',
};
