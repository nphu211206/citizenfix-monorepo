/******************************************************************************
 * CitizenFix Backend - Authentication Routes
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

import { Router } from 'express';
import {
    register,
    login,
    refreshToken,
    logout,
    getCurrentUser,
    verifyOrganizationCode,
    authenticateToken
} from '../controllers/authController';

const router = Router();

// Public routes
router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refreshToken);
router.get('/verify-org/:code', verifyOrganizationCode);

// Protected routes
router.post('/logout', authenticateToken, logout);
router.get('/me', authenticateToken, getCurrentUser);

export default router;
