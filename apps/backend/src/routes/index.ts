/******************************************************************************
 * CitizenFix Backend - Routes Index
 * 
 * Combines all route modules
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

import { Router } from 'express';
import reportRoutes from './reportRoutes';
import categoryRoutes from './categoryRoutes';
import healthRoutes from './healthRoutes';

const router = Router();

// Mount routes
router.use('/reports', reportRoutes);
router.use('/categories', categoryRoutes);

export { healthRoutes };
export default router;
