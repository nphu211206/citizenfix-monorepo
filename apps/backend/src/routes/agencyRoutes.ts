/******************************************************************************
 * CitizenFix Backend - Agency Routes
 * 
 * API routes for agency-specific operations
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

import { Router } from 'express';
import {
    getAgencyStats,
    getAgencyPerformance,
    getAgencyTeam,
    getAgencyAnalytics,
    getAgencyRankings,
    getAgencyTimeline,
} from '../controllers/agencyController';

const router = Router();

/**
 * @swagger
 * /api/agency/stats:
 *   get:
 *     summary: Get agency statistics (real data from database)
 *     tags: [Agency]
 *     parameters:
 *       - in: query
 *         name: organizationId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Agency statistics
 */
router.get('/stats', getAgencyStats);

/**
 * @swagger
 * /api/agency/performance:
 *   get:
 *     summary: Get agency performance metrics
 *     tags: [Agency]
 *     parameters:
 *       - in: query
 *         name: organizationId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Performance metrics
 */
router.get('/performance', getAgencyPerformance);

/**
 * @swagger
 * /api/agency/team:
 *   get:
 *     summary: Get agency team members with workload
 *     tags: [Agency]
 *     parameters:
 *       - in: query
 *         name: organizationId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Team members list
 */
router.get('/team', getAgencyTeam);

/**
 * @swagger
 * /api/agency/analytics:
 *   get:
 *     summary: Get agency analytics data for charts
 *     tags: [Agency]
 *     parameters:
 *       - in: query
 *         name: organizationId
 *         required: true
 *         schema:
 *           type: integer
 *       - in: query
 *         name: period
 *         schema:
 *           type: integer
 *           default: 30
 *         description: Number of days to analyze
 *     responses:
 *       200:
 *         description: Analytics data
 */
router.get('/analytics', getAgencyAnalytics);

/**
 * @swagger
 * /api/agency/rankings:
 *   get:
 *     summary: Get agency rankings compared to other organizations
 *     tags: [Agency]
 *     parameters:
 *       - in: query
 *         name: organizationId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Organization rankings
 */
router.get('/rankings', getAgencyRankings);

/**
 * @swagger
 * /api/agency/timeline:
 *   get:
 *     summary: Get agency activity timeline
 *     tags: [Agency]
 *     parameters:
 *       - in: query
 *         name: organizationId
 *         required: true
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *     responses:
 *       200:
 *         description: Activity timeline
 */
router.get('/timeline', getAgencyTimeline);

export default router;
