/******************************************************************************
 * CitizenFix Backend - Assignment Routes
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

import { Router } from 'express';
import {
    createAssignment,
    getAssignments,
    getAssignmentById,
    updateAssignment,
    getOrganizationStats,
    getOrganizations
} from '../controllers/assignmentController';
import { authenticateToken, requireAdmin, requireStaffOrAdmin } from '../controllers/authController';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

// Admin only routes
router.post('/', requireAdmin, createAssignment);
router.get('/organizations', requireAdmin, getOrganizations);

// Staff and Admin routes
router.get('/', requireStaffOrAdmin, getAssignments);
router.get('/stats', requireStaffOrAdmin, getOrganizationStats);
router.get('/:id', requireStaffOrAdmin, getAssignmentById);
router.patch('/:id', requireStaffOrAdmin, updateAssignment);

export default router;
