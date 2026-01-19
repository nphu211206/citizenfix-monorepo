/******************************************************************************
 * CitizenFix Backend - Authentication Controller
 * 
 * Complete JWT-based authentication with 3-tier role system:
 * - Citizen: Regular users reporting issues
 * - Staff: Agency employees handling tasks
 * - Admin: Super administrators with full control
 * 
 * Author: CitizenFix Team
 * Version: 2.0.0
 *****************************************************************************/

import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { queryRaw, queryOneRaw } from '../db/pool';
import { asyncHandler } from '../middleware/errorHandler';
import { logger } from '../utils/logger';

// =============================================================================
// TYPES
// =============================================================================

interface RegisterInput {
    email: string;
    password: string;
    fullName: string;
    phone?: string;
    role?: 'citizen' | 'staff' | 'admin';
    organizationCode?: string;
}

interface LoginInput {
    email: string;
    password: string;
    organizationCode?: string;
}

interface TokenPayload {
    userId: string;
    email: string;
    role: string;
    organizationCode?: string;
}

// =============================================================================
// CONSTANTS
// =============================================================================

const JWT_SECRET = process.env.JWT_SECRET || 'citizenfix-super-secret-key-2026';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';
const REFRESH_TOKEN_EXPIRES_DAYS = 7;

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

function generateAccessToken(payload: TokenPayload): string {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN } as jwt.SignOptions);
}

function generateRefreshToken(): string {
    return uuidv4() + '-' + Date.now().toString(36);
}

// =============================================================================
// REGISTER
// =============================================================================

export const register = asyncHandler(async (req: Request, res: Response) => {
    const { email, password, fullName, phone, role = 'citizen', organizationCode } = req.body as RegisterInput;

    // Validate required fields
    if (!email || !password || !fullName) {
        res.status(400).json({
            success: false,
            error: 'Email, password, and full name are required'
        });
        return;
    }

    // Check if email already exists
    const existingUser = await queryOneRaw<{ id: string }>(
        'SELECT id FROM users WHERE email = @email',
        { email }
    );

    if (existingUser) {
        res.status(409).json({
            success: false,
            error: 'Email already registered'
        });
        return;
    }

    // Validate organization code for staff role
    if (role === 'staff' && organizationCode) {
        const org = await queryOneRaw<{ id: number }>(
            'SELECT id FROM organizations WHERE code = @code AND is_active = 1',
            { code: organizationCode }
        );

        if (!org) {
            res.status(400).json({
                success: false,
                error: 'Invalid organization code'
            });
            return;
        }
    }

    // Hash password
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Generate refresh token
    const refreshToken = generateRefreshToken();
    const refreshTokenExpires = new Date();
    refreshTokenExpires.setDate(refreshTokenExpires.getDate() + REFRESH_TOKEN_EXPIRES_DAYS);

    // Insert user
    const userId = uuidv4();
    await queryRaw(
        `INSERT INTO users (id, email, password_hash, full_name, phone, role, organization_code, refresh_token, refresh_token_expires, is_active, is_verified)
         VALUES (@id, @email, @passwordHash, @fullName, @phone, @role, @organizationCode, @refreshToken, @refreshTokenExpires, 1, 0)`,
        {
            id: userId,
            email,
            passwordHash,
            fullName,
            phone: phone || null,
            role,
            organizationCode: organizationCode || null,
            refreshToken,
            refreshTokenExpires
        }
    );

    // Generate access token
    const accessToken = generateAccessToken({
        userId,
        email,
        role,
        organizationCode
    });

    logger.info(`New user registered: ${email} (${role})`);

    res.status(201).json({
        success: true,
        message: 'Registration successful',
        data: {
            user: {
                id: userId,
                email,
                fullName,
                role,
                organizationCode
            },
            accessToken,
            refreshToken,
            expiresIn: JWT_EXPIRES_IN
        }
    });
});

// =============================================================================
// LOGIN
// =============================================================================

export const login = asyncHandler(async (req: Request, res: Response) => {
    const { email, password, organizationCode } = req.body as LoginInput;

    if (!email || !password) {
        res.status(400).json({
            success: false,
            error: 'Email and password are required'
        });
        return;
    }

    // Find user
    const user = await queryOneRaw<{
        id: string;
        email: string;
        password_hash: string;
        full_name: string;
        role: string;
        organization_code: string | null;
        is_active: boolean;
        is_verified: boolean;
    }>(
        `SELECT id, email, password_hash, full_name, role, organization_code, is_active, is_verified
         FROM users WHERE email = @email`,
        { email }
    );

    if (!user) {
        res.status(401).json({
            success: false,
            error: 'Invalid email or password'
        });
        return;
    }

    // Check if account is active
    if (!user.is_active) {
        res.status(403).json({
            success: false,
            error: 'Account is deactivated. Please contact support.'
        });
        return;
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
        res.status(401).json({
            success: false,
            error: 'Invalid email or password'
        });
        return;
    }

    // For staff/admin, verify organization code if provided
    if ((user.role === 'staff' || user.role === 'admin') && organizationCode) {
        if (user.organization_code !== organizationCode) {
            res.status(401).json({
                success: false,
                error: 'Invalid organization code'
            });
            return;
        }
    }

    // Generate tokens
    const accessToken = generateAccessToken({
        userId: user.id,
        email: user.email,
        role: user.role,
        organizationCode: user.organization_code || undefined
    });

    const refreshToken = generateRefreshToken();
    const refreshTokenExpires = new Date();
    refreshTokenExpires.setDate(refreshTokenExpires.getDate() + REFRESH_TOKEN_EXPIRES_DAYS);

    // Update user with new refresh token and last login
    await queryRaw(
        `UPDATE users SET 
            refresh_token = @refreshToken, 
            refresh_token_expires = @refreshTokenExpires,
            last_login_at = GETDATE()
         WHERE id = @userId`,
        {
            refreshToken,
            refreshTokenExpires,
            userId: user.id
        }
    );

    logger.info(`User logged in: ${email} (${user.role})`);

    res.json({
        success: true,
        message: 'Login successful',
        data: {
            user: {
                id: user.id,
                email: user.email,
                fullName: user.full_name,
                role: user.role,
                organizationCode: user.organization_code,
                isVerified: user.is_verified
            },
            accessToken,
            refreshToken,
            expiresIn: JWT_EXPIRES_IN
        }
    });
});

// =============================================================================
// REFRESH TOKEN
// =============================================================================

export const refreshToken = asyncHandler(async (req: Request, res: Response) => {
    const { refreshToken: token } = req.body;

    if (!token) {
        res.status(400).json({
            success: false,
            error: 'Refresh token is required'
        });
        return;
    }

    // Find user with this refresh token
    const user = await queryOneRaw<{
        id: string;
        email: string;
        role: string;
        organization_code: string | null;
        refresh_token_expires: Date;
    }>(
        `SELECT id, email, role, organization_code, refresh_token_expires
         FROM users WHERE refresh_token = @token AND is_active = 1`,
        { token }
    );

    if (!user) {
        res.status(401).json({
            success: false,
            error: 'Invalid refresh token'
        });
        return;
    }

    // Check if refresh token is expired
    if (new Date() > user.refresh_token_expires) {
        res.status(401).json({
            success: false,
            error: 'Refresh token has expired. Please log in again.'
        });
        return;
    }

    // Generate new tokens
    const newAccessToken = generateAccessToken({
        userId: user.id,
        email: user.email,
        role: user.role,
        organizationCode: user.organization_code || undefined
    });

    const newRefreshToken = generateRefreshToken();
    const refreshTokenExpires = new Date();
    refreshTokenExpires.setDate(refreshTokenExpires.getDate() + REFRESH_TOKEN_EXPIRES_DAYS);

    // Update refresh token
    await queryRaw(
        `UPDATE users SET 
            refresh_token = @refreshToken, 
            refresh_token_expires = @refreshTokenExpires
         WHERE id = @userId`,
        {
            refreshToken: newRefreshToken,
            refreshTokenExpires,
            userId: user.id
        }
    );

    res.json({
        success: true,
        data: {
            accessToken: newAccessToken,
            refreshToken: newRefreshToken,
            expiresIn: JWT_EXPIRES_IN
        }
    });
});

// =============================================================================
// LOGOUT
// =============================================================================

export const logout = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).user?.userId;

    if (userId) {
        await queryRaw(
            'UPDATE users SET refresh_token = NULL, refresh_token_expires = NULL WHERE id = @userId',
            { userId }
        );
        logger.info(`User logged out: ${userId}`);
    }

    res.json({
        success: true,
        message: 'Logged out successfully'
    });
});

// =============================================================================
// GET CURRENT USER
// =============================================================================

export const getCurrentUser = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).user?.userId;

    if (!userId) {
        res.status(401).json({
            success: false,
            error: 'Not authenticated'
        });
        return;
    }

    const user = await queryOneRaw<{
        id: string;
        email: string;
        full_name: string;
        phone: string | null;
        avatar_url: string | null;
        role: string;
        organization_code: string | null;
        department: string | null;
        position: string | null;
        reports_count: number;
        resolved_count: number;
        is_verified: boolean;
        created_at: Date;
    }>(
        `SELECT id, email, full_name, phone, avatar_url, role, organization_code, 
                department, position, reports_count, resolved_count, is_verified, created_at
         FROM users WHERE id = @userId`,
        { userId }
    );

    if (!user) {
        res.status(404).json({
            success: false,
            error: 'User not found'
        });
        return;
    }

    // Get organization details if applicable
    let organization = null;
    if (user.organization_code) {
        organization = await queryOneRaw<{
            id: number;
            code: string;
            name: string;
            description: string | null;
        }>(
            'SELECT id, code, name, description FROM organizations WHERE code = @code',
            { code: user.organization_code }
        );
    }

    res.json({
        success: true,
        data: {
            id: user.id,
            email: user.email,
            fullName: user.full_name,
            phone: user.phone,
            avatarUrl: user.avatar_url,
            role: user.role,
            organizationCode: user.organization_code,
            department: user.department,
            position: user.position,
            reportsCount: user.reports_count,
            resolvedCount: user.resolved_count,
            isVerified: user.is_verified,
            createdAt: user.created_at,
            organization
        }
    });
});

// =============================================================================
// VERIFY ORGANIZATION CODE
// =============================================================================

export const verifyOrganizationCode = asyncHandler(async (req: Request, res: Response) => {
    const { code } = req.params;

    const org = await queryOneRaw<{
        id: number;
        code: string;
        name: string;
        description: string | null;
    }>(
        'SELECT id, code, name, description FROM organizations WHERE code = @code AND is_active = 1',
        { code }
    );

    if (!org) {
        res.status(404).json({
            success: false,
            error: 'Organization not found'
        });
        return;
    }

    res.json({
        success: true,
        data: {
            code: org.code,
            name: org.name,
            description: org.description
        }
    });
});

// =============================================================================
// MIDDLEWARE: Authenticate JWT
// =============================================================================

export const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        res.status(401).json({
            success: false,
            error: 'Access token required'
        });
        return;
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET) as TokenPayload;
        (req as any).user = decoded;
        next();
    } catch (error) {
        res.status(403).json({
            success: false,
            error: 'Invalid or expired token'
        });
        return;
    }
};

// =============================================================================
// MIDDLEWARE: Require Role
// =============================================================================

export const requireRole = (...roles: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const user = (req as any).user;

        if (!user) {
            res.status(401).json({
                success: false,
                error: 'Not authenticated'
            });
            return;
        }

        if (!roles.includes(user.role)) {
            res.status(403).json({
                success: false,
                error: 'Insufficient permissions'
            });
            return;
        }

        next();
    };
};

// =============================================================================
// MIDDLEWARE: Require Admin
// =============================================================================

export const requireAdmin = requireRole('admin');

// =============================================================================
// MIDDLEWARE: Require Staff or Admin
// =============================================================================

export const requireStaffOrAdmin = requireRole('staff', 'admin');
