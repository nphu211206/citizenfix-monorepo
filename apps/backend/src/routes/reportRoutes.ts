/******************************************************************************
 * CitizenFix Backend - Report Routes
 * 
 * API routes for report management
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

import { Router } from 'express';
import {
    createReport,
    getReports,
    getReportById,
    updateReport,
    deleteReport,
    getReportStats,
    assignReport,
    getCategoryStats,
    getDistrictStats,
    getMonthlyStats,
} from '../controllers/reportController';
import { validateBody, validateQuery } from '../middleware/validate';
import {
    createReportSchema,
    updateReportSchema,
    reportFilterSchema,
} from '../validators/schemas';
import { uploadMultiple } from '../utils/fileStorage';

const router = Router();

/**
 * @swagger
 * /api/reports:
 *   get:
 *     summary: Get all reports with pagination and filtering
 *     tags: [Reports]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, confirmed, in_progress, resolved, rejected, closed]
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *           enum: [low, medium, high, critical]
 *       - in: query
 *         name: categoryId
 *         schema:
 *           type: integer
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of reports
 */
router.get('/', validateQuery(reportFilterSchema), getReports);

/**
 * @swagger
 * /api/reports/stats:
 *   get:
 *     summary: Get report statistics
 *     tags: [Reports]
 *     responses:
 *       200:
 *         description: Report statistics
 */
router.get('/stats', getReportStats);

/**
 * @swagger
 * /api/reports/stats/categories:
 *   get:
 *     summary: Get category statistics for dashboard
 *     tags: [Reports]
 *     responses:
 *       200:
 *         description: Category statistics
 */
router.get('/stats/categories', getCategoryStats);

/**
 * @swagger
 * /api/reports/stats/districts:
 *   get:
 *     summary: Get district statistics for dashboard
 *     tags: [Reports]
 *     responses:
 *       200:
 *         description: District statistics
 */
router.get('/stats/districts', getDistrictStats);

/**
 * @swagger
 * /api/reports/stats/monthly:
 *   get:
 *     summary: Get monthly statistics for dashboard
 *     tags: [Reports]
 *     responses:
 *       200:
 *         description: Monthly statistics
 */
router.get('/stats/monthly', getMonthlyStats);

/**
 * @swagger
 * /api/reports/{id}:
 *   get:
 *     summary: Get a single report by ID
 *     tags: [Reports]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Report details
 *       404:
 *         description: Report not found
 */
router.get('/:id', getReportById);

/**
 * @swagger
 * /api/reports:
 *   post:
 *     summary: Create a new report
 *     tags: [Reports]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *               - categoryId
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               categoryId:
 *                 type: integer
 *               files:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: Report created
 */
router.post(
    '/',
    uploadMultiple,
    validateBody(createReportSchema),
    createReport
);

/**
 * @swagger
 * /api/reports/{id}:
 *   put:
 *     summary: Update a report
 *     tags: [Reports]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *               priority:
 *                 type: string
 *     responses:
 *       200:
 *         description: Report updated
 */
router.put('/:id', validateBody(updateReportSchema), updateReport);

/**
 * @swagger
 * /api/reports/{id}:
 *   delete:
 *     summary: Delete a report
 *     tags: [Reports]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Report deleted
 */
router.delete('/:id', deleteReport);

export default router;
