/******************************************************************************
 * CitizenFix Backend - Routes Index
 * 
 * Combines all route modules
 * 
 * Author: CitizenFix Team
 * Version: 2.0.0
 *****************************************************************************/

import { Router } from 'express';
import reportRoutes from './reportRoutes';
import categoryRoutes from './categoryRoutes';
import healthRoutes from './healthRoutes';
import authRoutes from './authRoutes';
import assignmentRoutes from './assignmentRoutes';
import geminiRoutes from './geminiRoutes';
import organizationRoutes from './organizationRoutes';
import adminRoutes from './adminRoutes';
import agencyRoutes from './agencyRoutes';
import { getAdminStats, assignReportToOrg } from '../controllers/organizationController';

const router = Router();

// Mount routes
router.use('/auth', authRoutes);
router.use('/reports', reportRoutes);
router.use('/categories', categoryRoutes);
router.use('/assignments', assignmentRoutes);
router.use('/ai', geminiRoutes);
router.use('/organizations', organizationRoutes);
router.use('/admin', adminRoutes);
router.use('/agency', agencyRoutes);

// Admin routes
router.get('/admin/stats', getAdminStats);

// Report assignment
router.post('/reports/:id/assign', assignReportToOrg);

export { healthRoutes };
export default router;


