/******************************************************************************
 * CitizenFix Backend - Winston Logger
 * 
 * Configures Winston logger with:
 *   - Console output with colors
 *   - File output for errors and combined logs
 *   - Custom formatting
 *   - Request ID tracking
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

import winston from 'winston';
import path from 'path';
import fs from 'fs';

// =============================================================================
// CONFIGURATION
// =============================================================================

const LOG_LEVEL = process.env.LOG_LEVEL || 'debug';
const LOG_DIR = process.env.LOG_DIR || 'logs';
const NODE_ENV = process.env.NODE_ENV || 'development';

// Ensure log directory exists
const logDir = path.resolve(process.cwd(), LOG_DIR);
if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
}

// =============================================================================
// CUSTOM FORMATS
// =============================================================================

// Custom format for console output
const consoleFormat = winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.colorize({ all: true }),
    winston.format.printf(({ timestamp, level, message, stack, ...meta }) => {
        let log = `${timestamp} [${level}]: ${message}`;

        // Add meta data if present
        if (Object.keys(meta).length > 0) {
            log += ` ${JSON.stringify(meta)}`;
        }

        // Add stack trace for errors
        if (stack) {
            log += `\n${stack}`;
        }

        return log;
    })
);

// Custom format for file output
const fileFormat = winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.json()
);

// =============================================================================
// TRANSPORTS
// =============================================================================

const transports: winston.transport[] = [];

// Console transport (always enabled in development)
if (NODE_ENV === 'development') {
    transports.push(
        new winston.transports.Console({
            format: consoleFormat,
            level: LOG_LEVEL,
        })
    );
} else {
    // In production, use simpler console format
    transports.push(
        new winston.transports.Console({
            format: winston.format.combine(
                winston.format.timestamp(),
                winston.format.json()
            ),
            level: 'info',
        })
    );
}

// File transports
transports.push(
    // Error logs
    new winston.transports.File({
        filename: path.join(logDir, 'error.log'),
        level: 'error',
        format: fileFormat,
        maxsize: 5242880, // 5MB
        maxFiles: 5,
    }),
    // Combined logs
    new winston.transports.File({
        filename: path.join(logDir, 'combined.log'),
        format: fileFormat,
        maxsize: 5242880, // 5MB
        maxFiles: 5,
    })
);

// =============================================================================
// LOGGER INSTANCE
// =============================================================================

export const logger = winston.createLogger({
    level: LOG_LEVEL,
    defaultMeta: { service: 'citizenfix-api' },
    transports,
    // Don't exit on handled exceptions
    exitOnError: false,
});

// =============================================================================
// REQUEST LOGGER (for Morgan integration)
// =============================================================================

export const stream = {
    write: (message: string) => {
        // Remove newline from Morgan's message
        logger.http(message.trim());
    },
};

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Log with request context
 */
export function logWithContext(
    level: 'info' | 'warn' | 'error' | 'debug',
    message: string,
    context: {
        requestId?: string;
        userId?: string;
        [key: string]: any;
    }
): void {
    logger.log(level, message, context);
}

/**
 * Create a child logger with bound context
 */
export function childLogger(meta: Record<string, any>): winston.Logger {
    return logger.child(meta);
}

// =============================================================================
// STARTUP LOG
// =============================================================================

if (NODE_ENV === 'development') {
    logger.debug('Logger initialized', {
        level: LOG_LEVEL,
        logDir,
        environment: NODE_ENV,
    });
}
