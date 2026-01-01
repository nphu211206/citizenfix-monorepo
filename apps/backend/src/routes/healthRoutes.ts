/******************************************************************************
 * CitizenFix Backend - Health Routes
 * 
 * Health check endpoints for monitoring
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

import { Router, Request, Response } from 'express';
import { checkHealth } from '../db/pool';

const router = Router();

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Basic health check
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Service is healthy
 */
router.get('/', (_req: Request, res: Response) => {
    res.json({
        status: 'ok',
        service: 'citizenfix-api',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
    });
});

/**
 * @swagger
 * /health/ready:
 *   get:
 *     summary: Readiness check (includes database)
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Service is ready
 *       503:
 *         description: Service is not ready
 */
router.get('/ready', async (_req: Request, res: Response) => {
    const dbHealth = await checkHealth();

    const isReady = dbHealth.status === 'healthy';

    res.status(isReady ? 200 : 503).json({
        status: isReady ? 'ready' : 'not_ready',
        checks: {
            database: dbHealth,
        },
        timestamp: new Date().toISOString(),
    });
});

/**
 * @swagger
 * /health/live:
 *   get:
 *     summary: Liveness check
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Service is alive
 */
router.get('/live', (_req: Request, res: Response) => {
    res.json({
        status: 'alive',
        timestamp: new Date().toISOString(),
    });
});

export default router;
