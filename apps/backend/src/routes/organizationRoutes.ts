/******************************************************************************
 * CitizenFix Backend - Organization Routes
 * 
 * Routes for organization management
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

import { Router } from 'express';
import {
    createOrganization,
    getOrganizations,
    getOrganizationById,
    updateOrganization,
    regenerateAccessCode,
    validateAccessCode,
    getOrganizationStaff,
    getAdminStats,
    assignReportToOrg,
} from '../controllers/organizationController';

const router = Router();

// Organization CRUD
router.get('/', getOrganizations);
router.post('/', createOrganization);
router.get('/:id', getOrganizationById);
router.put('/:id', updateOrganization);

// Access code management
router.post('/:id/regenerate-code', regenerateAccessCode);
router.post('/validate-code', validateAccessCode);

// Staff management
router.get('/:id/staff', getOrganizationStaff);

export default router;
