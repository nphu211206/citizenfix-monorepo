/******************************************************************************
 * CitizenFix Backend - Zod Validation Schemas
 * 
 * Validation schemas for API requests using Zod with custom error messages
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

import { z } from 'zod';

// =============================================================================
// COMMON SCHEMAS
// =============================================================================

export const uuidSchema = z.string().uuid({ message: 'ID không hợp lệ' });

export const paginationSchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    sortBy: z.string().optional(),
    sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

// =============================================================================
// REPORT SCHEMAS
// =============================================================================

export const createReportSchema = z.object({
    title: z
        .string({ required_error: 'Tiêu đề là bắt buộc' })
        .min(5, 'Tiêu đề phải có ít nhất 5 ký tự')
        .max(200, 'Tiêu đề không được vượt quá 200 ký tự')
        .trim(),

    description: z
        .string({ required_error: 'Mô tả là bắt buộc' })
        .min(10, 'Mô tả phải có ít nhất 10 ký tự')
        .max(5000, 'Mô tả không được vượt quá 5000 ký tự')
        .trim(),

    categoryId: z.coerce
        .number({ required_error: 'Danh mục là bắt buộc' })
        .int('Danh mục không hợp lệ')
        .positive('Danh mục không hợp lệ'),

    latitude: z.coerce
        .number()
        .min(-90, 'Vĩ độ không hợp lệ')
        .max(90, 'Vĩ độ không hợp lệ')
        .optional()
        .nullable(),

    longitude: z.coerce
        .number()
        .min(-180, 'Kinh độ không hợp lệ')
        .max(180, 'Kinh độ không hợp lệ')
        .optional()
        .nullable(),

    address: z
        .string()
        .max(500, 'Địa chỉ không được vượt quá 500 ký tự')
        .trim()
        .optional()
        .nullable(),

    ward: z
        .string()
        .max(100, 'Phường/Xã không được vượt quá 100 ký tự')
        .trim()
        .optional()
        .nullable(),

    district: z
        .string()
        .max(100, 'Quận/Huyện không được vượt quá 100 ký tự')
        .trim()
        .optional()
        .nullable(),

    city: z
        .string()
        .max(100, 'Thành phố/Tỉnh không được vượt quá 100 ký tự')
        .trim()
        .optional()
        .nullable(),

    priority: z
        .enum(['low', 'medium', 'high', 'critical'], {
            errorMap: () => ({ message: 'Mức độ ưu tiên không hợp lệ' }),
        })
        .optional()
        .default('medium'),

    isAnonymous: z.coerce.boolean().optional().default(false),

    // For anonymous reports
    reporterName: z
        .string()
        .max(100, 'Tên không được vượt quá 100 ký tự')
        .trim()
        .optional()
        .nullable(),

    reporterPhone: z
        .string()
        .regex(/^[0-9+\-\s()]*$/, 'Số điện thoại không hợp lệ')
        .max(20, 'Số điện thoại không được vượt quá 20 ký tự')
        .optional()
        .nullable(),

    reporterEmail: z.string().email('Email không hợp lệ').optional().nullable(),
});

export const updateReportSchema = z.object({
    title: z
        .string()
        .min(5, 'Tiêu đề phải có ít nhất 5 ký tự')
        .max(200, 'Tiêu đề không được vượt quá 200 ký tự')
        .trim()
        .optional(),

    description: z
        .string()
        .min(10, 'Mô tả phải có ít nhất 10 ký tự')
        .max(5000, 'Mô tả không được vượt quá 5000 ký tự')
        .trim()
        .optional(),

    categoryId: z.coerce.number().int().positive().optional(),

    status: z
        .enum(['pending', 'confirmed', 'in_progress', 'resolved', 'rejected', 'closed'], {
            errorMap: () => ({ message: 'Trạng thái không hợp lệ' }),
        })
        .optional(),

    priority: z
        .enum(['low', 'medium', 'high', 'critical'], {
            errorMap: () => ({ message: 'Mức độ ưu tiên không hợp lệ' }),
        })
        .optional(),

    assignedTo: z.string().uuid().optional().nullable(),
    department: z.string().max(100).trim().optional().nullable(),
    resolutionNotes: z.string().max(5000).trim().optional().nullable(),
});

export const reportFilterSchema = paginationSchema.extend({
    status: z
        .union([
            z.enum(['pending', 'confirmed', 'in_progress', 'resolved', 'rejected', 'closed']),
            z.array(z.enum(['pending', 'confirmed', 'in_progress', 'resolved', 'rejected', 'closed'])),
        ])
        .optional(),

    priority: z
        .union([
            z.enum(['low', 'medium', 'high', 'critical']),
            z.array(z.enum(['low', 'medium', 'high', 'critical'])),
        ])
        .optional(),

    categoryId: z.coerce.number().int().positive().optional(),
    city: z.string().optional(),
    district: z.string().optional(),
    ward: z.string().optional(),
    fromDate: z.coerce.date().optional(),
    toDate: z.coerce.date().optional(),
    search: z.string().max(100).optional(),
    organizationId: z.coerce.number().int().positive().optional(),
});

// =============================================================================
// COMMENT SCHEMAS
// =============================================================================

export const createCommentSchema = z.object({
    content: z
        .string({ required_error: 'Nội dung là bắt buộc' })
        .min(1, 'Nội dung không được để trống')
        .max(2000, 'Nội dung không được vượt quá 2000 ký tự')
        .trim(),

    commentType: z
        .enum(['comment', 'status_update', 'internal'])
        .optional()
        .default('comment'),
});

// =============================================================================
// CATEGORY SCHEMAS
// =============================================================================

export const createCategorySchema = z.object({
    name: z
        .string({ required_error: 'Tên danh mục là bắt buộc' })
        .min(2, 'Tên phải có ít nhất 2 ký tự')
        .max(100, 'Tên không được vượt quá 100 ký tự')
        .trim(),

    nameEn: z.string().max(100).trim().optional().nullable(),
    description: z.string().max(500).trim().optional().nullable(),
    icon: z.string().max(50).optional().nullable(),
    color: z
        .string()
        .regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, 'Mã màu không hợp lệ')
        .optional()
        .nullable(),
    displayOrder: z.coerce.number().int().min(0).optional().default(0),
    isActive: z.coerce.boolean().optional().default(true),
});

export const updateCategorySchema = createCategorySchema.partial();

// =============================================================================
// USER SCHEMAS
// =============================================================================

export const registerUserSchema = z
    .object({
        email: z
            .string({ required_error: 'Email là bắt buộc' })
            .email('Email không hợp lệ')
            .max(255)
            .toLowerCase()
            .trim(),

        password: z
            .string({ required_error: 'Mật khẩu là bắt buộc' })
            .min(8, 'Mật khẩu phải có ít nhất 8 ký tự')
            .max(100, 'Mật khẩu không được vượt quá 100 ký tự')
            .regex(
                /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                'Mật khẩu phải chứa ít nhất 1 chữ hoa, 1 chữ thường và 1 số'
            ),

        confirmPassword: z.string({ required_error: 'Xác nhận mật khẩu là bắt buộc' }),

        fullName: z
            .string({ required_error: 'Họ tên là bắt buộc' })
            .min(2, 'Họ tên phải có ít nhất 2 ký tự')
            .max(100, 'Họ tên không được vượt quá 100 ký tự')
            .trim(),

        phone: z
            .string()
            .regex(/^[0-9+\-\s()]*$/, 'Số điện thoại không hợp lệ')
            .max(20)
            .optional()
            .nullable(),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: 'Mật khẩu xác nhận không khớp',
        path: ['confirmPassword'],
    });

export const loginSchema = z.object({
    email: z
        .string({ required_error: 'Email là bắt buộc' })
        .email('Email không hợp lệ')
        .toLowerCase()
        .trim(),

    password: z.string({ required_error: 'Mật khẩu là bắt buộc' }),
});

// =============================================================================
// TYPE EXPORTS
// =============================================================================

export type CreateReportInput = z.infer<typeof createReportSchema>;
export type UpdateReportInput = z.infer<typeof updateReportSchema>;
export type ReportFilterInput = z.infer<typeof reportFilterSchema>;
export type CreateCommentInput = z.infer<typeof createCommentSchema>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type RegisterUserInput = z.infer<typeof registerUserSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
