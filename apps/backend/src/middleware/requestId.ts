/******************************************************************************
 * CitizenFix Backend - Request ID Middleware
 * 
 * Adds unique request ID to each request for tracing and logging
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';

declare global {
    namespace Express {
        interface Request {
            requestId: string;
        }
    }
}

/**
 * Middleware to add request ID to each request
 */
export function requestIdMiddleware(
    req: Request,
    res: Response,
    next: NextFunction
): void {
    // Use existing request ID from header or generate new one
    const requestId = (req.headers['x-request-id'] as string) || uuidv4();

    // Attach to request object
    req.requestId = requestId;

    // Add to response headers
    res.setHeader('X-Request-ID', requestId);

    next();
}
