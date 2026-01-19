/******************************************************************************
 * CitizenFix Backend - Main Server Entry Point
 * 
 * Express server with:
 *   - CORS, Helmet security
 *   - Morgan logging
 *   - Rate limiting
 *   - Swagger API documentation
 *   - Static file serving for uploads
 *   - Error handling
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'path';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Import modules
import { logger, stream } from './utils/logger';
import { getPool, closePool } from './db/pool';
import { errorHandler, notFoundHandler, requestIdMiddleware } from './middleware';
import apiRoutes, { healthRoutes } from './routes';

// =============================================================================
// CONFIGURATION
// =============================================================================

const PORT = parseInt(process.env.PORT || '4000', 10);
const HOST = process.env.HOST || '0.0.0.0';
const NODE_ENV = process.env.NODE_ENV || 'development';
const CORS_ORIGINS = (process.env.CORS_ORIGINS || 'http://localhost:3000').split(',');

// =============================================================================
// SWAGGER CONFIGURATION
// =============================================================================

const swaggerOptions: swaggerJsdoc.Options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'CitizenFix API',
            version: '1.0.0',
            description: `
# CitizenFix API Documentation

**Nền tảng báo cáo sự cố hạ tầng đô thị**

API này cung cấp các endpoint để:
- Quản lý báo cáo sự cố (CRUD)
- Upload hình ảnh
- Quản lý danh mục
- Thống kê và báo cáo

## Authentication
Hiện tại API công khai. Trong tương lai sẽ hỗ trợ JWT Bearer token.

## Rate Limiting
- 100 requests per 15 minutes per IP

## Error Format
\`\`\`json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "details": {}
  }
}
\`\`\`
`,
            contact: {
                name: 'CitizenFix Team',
                email: 'api@citizenfix.vn',
            },
            license: {
                name: 'MIT',
                url: 'https://opensource.org/licenses/MIT',
            },
        },
        servers: [
            {
                url: `http://localhost:${PORT}`,
                description: 'Development server',
            },
        ],
        tags: [
            { name: 'Health', description: 'Health check endpoints' },
            { name: 'Reports', description: 'Report management' },
            { name: 'Categories', description: 'Category management' },
        ],
    },
    apis: ['./src/routes/*.ts'],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

// =============================================================================
// EXPRESS APP SETUP
// =============================================================================

const app: Express = express();

// Trust proxy (for rate limiting behind reverse proxy)
app.set('trust proxy', 1);

// =============================================================================
// MIDDLEWARE
// =============================================================================

// Request ID for tracing
app.use(requestIdMiddleware);

// Security headers
app.use(
    helmet({
        crossOriginResourcePolicy: { policy: 'cross-origin' },
        contentSecurityPolicy: NODE_ENV === 'production',
    })
);

// CORS
app.use(
    cors({
        origin: (origin, callback) => {
            // Allow requests with no origin (mobile apps, curl, etc)
            if (!origin) return callback(null, true);

            if (CORS_ORIGINS.includes(origin)) {
                callback(null, true);
            } else if (NODE_ENV === 'development') {
                // Allow all origins in development
                callback(null, true);
            } else {
                callback(new Error('CORS not allowed'));
            }
        },
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
    })
);

// Rate limiting - disabled in development for easier testing
const limiter = rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 minutes
    max: NODE_ENV === 'development' ? 10000 : parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '1000', 10),
    message: {
        success: false,
        error: {
            code: 'RATE_LIMIT_EXCEEDED',
            message: 'Quá nhiều request. Vui lòng thử lại sau.',
        },
    },
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => NODE_ENV === 'development', // Skip rate limiting in development
});
app.use(limiter);

// Request logging
app.use(
    morgan(NODE_ENV === 'development' ? 'dev' : 'combined', {
        stream,
        skip: (req) => req.url === '/health' || req.url === '/health/live',
    })
);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files - serve uploads
app.use(
    '/uploads',
    express.static(path.join(process.cwd(), 'uploads'), {
        maxAge: '1d',
        etag: true,
    })
);

// =============================================================================
// ROUTES
// =============================================================================

// Swagger UI
app.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, {
        customCss: '.swagger-ui .topbar { display: none }',
        customSiteTitle: 'CitizenFix API Docs',
    })
);

// Swagger JSON
app.get('/api-docs.json', (_req: Request, res: Response) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
});

// Health routes (outside /api prefix)
app.use('/health', healthRoutes);

// API routes
app.use('/api', apiRoutes);

// Root endpoint
app.get('/', (_req: Request, res: Response) => {
    res.json({
        name: 'CitizenFix API',
        version: '1.0.0',
        description: 'Nền tảng báo cáo sự cố hạ tầng đô thị',
        documentation: '/api-docs',
        health: '/health',
        api: '/api',
    });
});

// =============================================================================
// ERROR HANDLING
// =============================================================================

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

// =============================================================================
// SERVER STARTUP
// =============================================================================

async function startServer(): Promise<void> {
    try {
        // Test database connection
        logger.info('Connecting to database...');
        await getPool();
        logger.info('✅ Database connected');

        // Start server
        app.listen(PORT, HOST, () => {
            logger.info('═'.repeat(50));
            logger.info(`🚀 CitizenFix API Server Started`);
            logger.info(`   Environment: ${NODE_ENV}`);
            logger.info(`   URL: http://${HOST}:${PORT}`);
            logger.info(`   API Docs: http://localhost:${PORT}/api-docs`);
            logger.info(`   Health: http://localhost:${PORT}/health`);
            logger.info('═'.repeat(50));
        });
    } catch (error) {
        logger.error('Failed to start server:', error);
        process.exit(1);
    }
}

// =============================================================================
// GRACEFUL SHUTDOWN
// =============================================================================

async function shutdown(signal: string): Promise<void> {
    logger.info(`\n${signal} received. Shutting down gracefully...`);

    try {
        await closePool();
        logger.info('Database connection closed');
        process.exit(0);
    } catch (error) {
        logger.error('Error during shutdown:', error);
        process.exit(1);
    }
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
    logger.error('Uncaught Exception:', error);
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Start the server
startServer();

export default app;
