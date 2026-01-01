/******************************************************************************
 * CitizenFix Backend - Validation Middleware
 * 
 * Express middleware for validating request data with Zod schemas
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';

// =============================================================================
// VALIDATION MIDDLEWARE FACTORY
// =============================================================================

type RequestPart = 'body' | 'query' | 'params';

interface ValidateOptions {
    /**
     * Which part of the request to validate
     * @default 'body'
     */
    source?: RequestPart;

    /**
     * Whether to strip unknown keys from the validated data
     * @default true
     */
    stripUnknown?: boolean;
}

/**
 * Create validation middleware for a Zod schema
 */
export function validate<T>(
    schema: ZodSchema<T>,
    options: ValidateOptions = {}
) {
    const { source = 'body', stripUnknown = true } = options;

    return async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
        try {
            // Get the data to validate
            const data = req[source];

            // Parse and validate
            const parsed = await schema.parseAsync(data);

            // Replace request data with validated/transformed data
            if (stripUnknown) {
                req[source] = parsed as any;
            }

            next();
        } catch (error) {
            if (error instanceof ZodError) {
                // Format Zod errors for response
                const formattedErrors = error.errors.map((err) => ({
                    field: err.path.join('.'),
                    message: err.message,
                    code: err.code,
                }));

                res.status(400).json({
                    success: false,
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Dữ liệu không hợp lệ',
                        details: formattedErrors,
                    },
                    meta: {
                        timestamp: new Date().toISOString(),
                    },
                });
                return;
            }

            // Pass other errors to error handler
            next(error);
        }
    };
}

/**
 * Validate request body
 */
export function validateBody<T>(schema: ZodSchema<T>) {
    return validate(schema, { source: 'body' });
}

/**
 * Validate query parameters
 */
export function validateQuery<T>(schema: ZodSchema<T>) {
    return validate(schema, { source: 'query' });
}

/**
 * Validate route parameters
 */
export function validateParams<T>(schema: ZodSchema<T>) {
    return validate(schema, { source: 'params' });
}

/**
 * Validate multiple parts of the request
 */
export function validateRequest(schemas: {
    body?: ZodSchema;
    query?: ZodSchema;
    params?: ZodSchema;
}) {
    return async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
        const errors: Array<{ source: string; field: string; message: string }> = [];

        for (const [source, schema] of Object.entries(schemas)) {
            if (!schema) continue;

            try {
                const data = req[source as RequestPart];
                const parsed = await schema.parseAsync(data);
                req[source as RequestPart] = parsed as any;
            } catch (error) {
                if (error instanceof ZodError) {
                    error.errors.forEach((err) => {
                        errors.push({
                            source,
                            field: err.path.join('.'),
                            message: err.message,
                        });
                    });
                }
            }
        }

        if (errors.length > 0) {
            res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Dữ liệu không hợp lệ',
                    details: errors,
                },
                meta: {
                    timestamp: new Date().toISOString(),
                },
            });
            return;
        }

        next();
    };
}
