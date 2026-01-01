/******************************************************************************
 * CitizenFix Backend - Error Handler Middleware
 * 
 * Centralized error handling with consistent response format
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { logger } from '../utils/logger';

// =============================================================================
// CUSTOM ERROR CLASS
// =============================================================================

export class AppError extends Error {
    public statusCode: number;
    public code: string;
    public isOperational: boolean;
    public details?: unknown;

    constructor(
        message: string,
        statusCode: number = 500,
        code: string = 'INTERNAL_ERROR',
        details?: unknown
    ) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.isOperational = true;
        this.details = details;

        Error.captureStackTrace(this, this.constructor);
    }
}

// =============================================================================
// COMMON ERROR TYPES
// =============================================================================

export class NotFoundError extends AppError {
    constructor(resource: string = 'Resource') {
        super(`${resource} không tìm thấy`, 404, 'NOT_FOUND');
    }
}

export class ValidationError extends AppError {
    constructor(message: string, details?: unknown) {
        super(message, 400, 'VALIDATION_ERROR', details);
    }
}

export class UnauthorizedError extends AppError {
    constructor(message: string = 'Không có quyền truy cập') {
        super(message, 401, 'UNAUTHORIZED');
    }
}

export class ForbiddenError extends AppError {
    constructor(message: string = 'Truy cập bị từ chối') {
        super(message, 403, 'FORBIDDEN');
    }
}

export class ConflictError extends AppError {
    constructor(message: string = 'Dữ liệu đã tồn tại') {
        super(message, 409, 'CONFLICT');
    }
}

export class BadRequestError extends AppError {
    constructor(message: string = 'Yêu cầu không hợp lệ', details?: unknown) {
        super(message, 400, 'BAD_REQUEST', details);
    }
}

// =============================================================================
// ERROR RESPONSE INTERFACE
// =============================================================================

interface ErrorResponse {
    success: false;
    error: {
        code: string;
        message: string;
        details?: unknown;
        stack?: string;
    };
    meta: {
        timestamp: string;
        requestId?: string;
    };
}

// =============================================================================
// ERROR HANDLER MIDDLEWARE
// =============================================================================

export function errorHandler(
    err: Error,
    req: Request,
    res: Response,
    _next: NextFunction
): void {
    // Log the error
    logger.error('Error occurred:', {
        message: err.message,
        stack: err.stack,
        path: req.path,
        method: req.method,
        query: req.query,
        body: req.body,
        requestId: req.headers['x-request-id'],
    });

    // Default error response
    const response: ErrorResponse = {
        success: false,
        error: {
            code: 'INTERNAL_ERROR',
            message: 'Đã xảy ra lỗi. Vui lòng thử lại sau.',
        },
        meta: {
            timestamp: new Date().toISOString(),
            requestId: req.headers['x-request-id'] as string,
        },
    };

    let statusCode = 500;

    // Handle Zod validation errors
    if (err instanceof ZodError) {
        statusCode = 400;
        response.error.code = 'VALIDATION_ERROR';
        response.error.message = 'Dữ liệu không hợp lệ';
        response.error.details = err.errors.map((e) => ({
            field: e.path.join('.'),
            message: e.message,
        }));
    }
    // Handle custom AppError
    else if (err instanceof AppError) {
        statusCode = err.statusCode;
        response.error.code = err.code;
        response.error.message = err.message;
        response.error.details = err.details;
    }
    // Handle Multer errors
    else if (err.name === 'MulterError') {
        statusCode = 400;
        response.error.code = 'FILE_UPLOAD_ERROR';

        const multerErr = err as any;
        switch (multerErr.code) {
            case 'LIMIT_FILE_SIZE':
                response.error.message = 'File quá lớn. Kích thước tối đa là 10MB.';
                break;
            case 'LIMIT_FILE_COUNT':
                response.error.message = 'Số lượng file vượt quá giới hạn cho phép.';
                break;
            case 'LIMIT_UNEXPECTED_FILE':
                response.error.message = 'Field upload không hợp lệ.';
                break;
            default:
                response.error.message = 'Lỗi upload file.';
        }
    }
    // Handle SQL errors
    else if (err.name === 'RequestError' || err.name === 'ConnectionError') {
        statusCode = 503;
        response.error.code = 'DATABASE_ERROR';
        response.error.message = 'Lỗi kết nối cơ sở dữ liệu. Vui lòng thử lại sau.';
    }
    // Handle JSON parsing errors
    else if (err instanceof SyntaxError && 'body' in err) {
        statusCode = 400;
        response.error.code = 'INVALID_JSON';
        response.error.message = 'Body request không phải JSON hợp lệ.';
    }

    // Include stack trace in development
    if (process.env.NODE_ENV === 'development') {
        response.error.stack = err.stack;
    }

    res.status(statusCode).json(response);
}

// =============================================================================
// NOT FOUND HANDLER
// =============================================================================

export function notFoundHandler(req: Request, res: Response): void {
    res.status(404).json({
        success: false,
        error: {
            code: 'NOT_FOUND',
            message: `Route ${req.method} ${req.path} không tồn tại`,
        },
        meta: {
            timestamp: new Date().toISOString(),
        },
    });
}

// =============================================================================
// ASYNC HANDLER WRAPPER
// =============================================================================

type AsyncHandler = (
    req: Request,
    res: Response,
    next: NextFunction
) => Promise<any>;

export function asyncHandler(fn: AsyncHandler) {
    return (req: Request, res: Response, next: NextFunction) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
}
