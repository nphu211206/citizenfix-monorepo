/******************************************************************************
 * CitizenFix Backend - Organization Controller
 * 
 * Handles organization management for agencies:
 * - Create organizations with auto-generated access codes
 * - Manage organization details and staff
 * - Validate access codes for registration
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

import { Request, Response } from 'express';
import * as sql from 'mssql';
import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';
import { asyncHandler } from '../middleware/errorHandler';
import { getPool } from '../db/pool';
import { logger } from '../utils/logger';

// =============================================================================
// TYPES
// =============================================================================

interface CreateOrganizationInput {
    name: string;
    code: string;
    description?: string;
    address?: string;
    phone?: string;
    email?: string;
    categories?: number[];
}

interface OrganizationRow {
    id: string;
    name: string;
    code: string;
    access_code: string;
    description: string | null;
    address: string | null;
    phone: string | null;
    email: string | null;
    is_active: boolean;
    total_assigned: number;
    total_completed: number;
    created_at: Date;
    updated_at: Date;
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Generate a unique 8-character access code for organizations
 */
function generateAccessCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Removed confusing chars (0, O, I, 1)
    let code = '';
    const randomBytes = crypto.randomBytes(8);
    for (let i = 0; i < 8; i++) {
        code += chars[randomBytes[i] % chars.length];
    }
    return code;
}

/**
 * Format organization response
 */
function formatOrganizationResponse(row: OrganizationRow) {
    return {
        id: row.id,
        name: row.name,
        code: row.code,
        accessCode: row.access_code,
        description: row.description,
        address: row.address,
        phone: row.phone,
        email: row.email,
        isActive: row.is_active,
        stats: {
            totalAssigned: row.total_assigned || 0,
            totalCompleted: row.total_completed || 0,
            completionRate: row.total_assigned > 0
                ? Math.round((row.total_completed / row.total_assigned) * 100)
                : 0,
        },
        createdAt: row.created_at,
        updatedAt: row.updated_at,
    };
}

// =============================================================================
// CONTROLLERS
// =============================================================================

/**
 * Create a new organization
 * POST /api/organizations
 */
export const createOrganization = asyncHandler(async (req: Request, res: Response) => {
    const data = req.body as CreateOrganizationInput;

    // Validate
    if (!data.name || !data.code) {
        return res.status(400).json({
            success: false,
            error: { code: 'VALIDATION_ERROR', message: 'Name and code are required' }
        });
    }

    const orgCode = String(data.code).toUpperCase().trim();
    const orgName = String(data.name).trim();
    const accessCode = generateAccessCode();

    try {
        const pool = await getPool();

        // Simple INSERT
        const insertReq = new sql.Request(pool);
        insertReq.input('name', sql.NVarChar(200), orgName);
        insertReq.input('code', sql.NVarChar(50), orgCode);
        insertReq.input('accessCode', sql.NVarChar(20), accessCode);
        insertReq.input('description', sql.NVarChar(500), data.description || null);
        insertReq.input('address', sql.NVarChar(500), data.address || null);
        insertReq.input('phone', sql.NVarChar(20), data.phone || null);
        insertReq.input('email', sql.NVarChar(255), data.email || null);

        await insertReq.query(`
            INSERT INTO organizations (name, code, access_code, description, address, phone, email)
            VALUES (@name, @code, @accessCode, @description, @address, @phone, @email)
        `);

        // Fetch the created org
        const selectReq = new sql.Request(pool);
        selectReq.input('code', sql.NVarChar(50), orgCode);
        const result = await selectReq.query(`
            SELECT o.*, 
                (SELECT COUNT(*) FROM reports r WHERE r.assigned_to_org = o.id) as total_assigned,
                (SELECT COUNT(*) FROM reports r WHERE r.assigned_to_org = o.id AND r.status = 'resolved') as total_completed
            FROM organizations o WHERE o.code = @code
        `);

        if (!result.recordset[0]) {
            return res.status(500).json({
                success: false,
                error: { code: 'CREATE_ERROR', message: 'Organization created but not found' }
            });
        }

        logger.info('Organization created', { id: result.recordset[0].id, code: orgCode, accessCode });

        return res.status(201).json({
            success: true,
            data: formatOrganizationResponse(result.recordset[0]),
            meta: { timestamp: new Date().toISOString() }
        });
    } catch (err: any) {
        logger.error('CREATE ORG ERROR:', {
            message: err.message,
            code: orgCode,
            stack: err.stack?.substring(0, 500)
        });
        return res.status(503).json({
            success: false,
            error: { code: 'DATABASE_ERROR', message: err.message || 'Failed to create organization' }
        });
    }
});

/**
 * Get all organizations
 * GET /api/organizations
 */
export const getOrganizations = asyncHandler(async (req: Request, res: Response) => {
    const { activeOnly } = req.query;

    const pool = await getPool();
    const request = new sql.Request(pool);

    let query = `
        SELECT o.*, 
            (SELECT COUNT(*) FROM reports r WHERE r.assigned_to_org = o.id) as total_assigned,
            (SELECT COUNT(*) FROM reports r WHERE r.assigned_to_org = o.id AND r.status = 'resolved') as total_completed
        FROM organizations o
    `;

    if (activeOnly === 'true') {
        query += ` WHERE o.is_active = 1`;
    }

    query += ` ORDER BY o.name ASC`;

    const result = await request.query(query);

    res.json({
        success: true,
        data: result.recordset.map(formatOrganizationResponse),
        meta: {
            timestamp: new Date().toISOString(),
            total: result.recordset.length,
        },
    });
});

/**
 * Get organization by ID
 * GET /api/organizations/:id
 */
export const getOrganizationById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const pool = await getPool();
    const request = new sql.Request(pool);
    request.input('id', sql.Int, id);

    const result = await request.query(`
        SELECT o.*, 
            (SELECT COUNT(*) FROM reports r WHERE r.assigned_to_org = o.id) as total_assigned,
            (SELECT COUNT(*) FROM reports r WHERE r.assigned_to_org = o.id AND r.status = 'resolved') as total_completed
        FROM organizations o WHERE o.id = @id
    `);

    if (result.recordset.length === 0) {
        return res.status(404).json({
            success: false,
            error: {
                code: 'NOT_FOUND',
                message: 'Không tìm thấy tổ chức',
            },
        });
    }

    return res.json({
        success: true,
        data: formatOrganizationResponse(result.recordset[0]),
    });
});

/**
 * Update organization
 * PUT /api/organizations/:id
 */
export const updateOrganization = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const data = req.body;

    const pool = await getPool();
    const request = new sql.Request(pool);
    request.input('id', sql.Int, id);
    request.input('name', sql.NVarChar(200), data.name);
    request.input('description', sql.NVarChar(500), data.description || null);
    request.input('address', sql.NVarChar(500), data.address || null);
    request.input('phone', sql.NVarChar(20), data.phone || null);
    request.input('email', sql.NVarChar(255), data.email || null);
    request.input('isActive', sql.Bit, data.isActive ?? true);

    await request.query(`
        UPDATE organizations SET
            name = @name,
            description = @description,
            address = @address,
            phone = @phone,
            email = @email,
            is_active = @isActive,
            updated_at = GETUTCDATE()
        WHERE id = @id
    `);

    // Fetch updated organization
    const getRequest = new sql.Request(pool);
    getRequest.input('id', sql.Int, id);
    const result = await getRequest.query(`
        SELECT o.*, 
            (SELECT COUNT(*) FROM reports r WHERE r.assigned_to_org = o.id) as total_assigned,
            (SELECT COUNT(*) FROM reports r WHERE r.assigned_to_org = o.id AND r.status = 'resolved') as total_completed
        FROM organizations o WHERE o.id = @id
    `);

    logger.info('Organization updated', { id });

    res.json({
        success: true,
        data: formatOrganizationResponse(result.recordset[0]),
    });
});

/**
 * Generate new access code for organization
 * POST /api/organizations/:id/regenerate-code
 */
export const regenerateAccessCode = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const newCode = generateAccessCode();

    const pool = await getPool();
    const request = new sql.Request(pool);
    request.input('id', sql.Int, id);
    request.input('accessCode', sql.NVarChar(20), newCode);

    const result = await request.query(`
        UPDATE organizations SET
            access_code = @accessCode,
            updated_at = GETUTCDATE()
        OUTPUT INSERTED.access_code
        WHERE id = @id
    `);

    if (result.recordset.length === 0) {
        return res.status(404).json({
            success: false,
            error: {
                code: 'NOT_FOUND',
                message: 'Không tìm thấy tổ chức',
            },
        });
    }

    logger.info('Access code regenerated', { id, accessCode: newCode });

    return res.json({
        success: true,
        data: {
            accessCode: newCode,
        },
        message: 'Mã truy cập mới đã được tạo',
    });
});

/**
 * Validate organization access code
 * POST /api/organizations/validate-code
 */
export const validateAccessCode = asyncHandler(async (req: Request, res: Response) => {
    const { accessCode } = req.body;

    if (!accessCode) {
        return res.status(400).json({
            success: false,
            error: {
                code: 'VALIDATION_ERROR',
                message: 'Vui lòng nhập mã truy cập',
            },
        });
    }

    const pool = await getPool();
    const request = new sql.Request(pool);
    request.input('accessCode', sql.NVarChar(20), accessCode.toUpperCase());

    const result = await request.query(`
        SELECT id, name, code FROM organizations 
        WHERE access_code = @accessCode AND is_active = 1
    `);

    if (result.recordset.length === 0) {
        return res.status(404).json({
            success: false,
            error: {
                code: 'INVALID_CODE',
                message: 'Mã truy cập không hợp lệ hoặc tổ chức đã ngừng hoạt động',
            },
        });
    }

    const org = result.recordset[0];

    return res.json({
        success: true,
        data: {
            organizationId: org.id,
            organizationName: org.name,
            organizationCode: org.code,
        },
        message: 'Mã truy cập hợp lệ',
    });
});

/**
 * Get staff members of an organization
 * GET /api/organizations/:id/staff
 */
export const getOrganizationStaff = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const pool = await getPool();
    const request = new sql.Request(pool);
    request.input('orgId', sql.Int, id);

    const result = await request.query(`
        SELECT u.id, u.full_name, u.email, u.phone, u.role, u.is_active, u.created_at,
            (SELECT COUNT(*) FROM reports r WHERE r.assigned_to = u.id) as assigned_reports,
            (SELECT COUNT(*) FROM reports r WHERE r.assigned_to = u.id AND r.status = 'resolved') as completed_reports
        FROM users u
        WHERE u.organization_id = @orgId
        ORDER BY u.full_name ASC
    `);

    res.json({
        success: true,
        data: result.recordset.map(u => ({
            id: u.id,
            fullName: u.full_name,
            email: u.email,
            phone: u.phone,
            role: u.role,
            isActive: u.is_active,
            stats: {
                assignedReports: u.assigned_reports,
                completedReports: u.completed_reports,
            },
            createdAt: u.created_at,
        })),
        meta: {
            total: result.recordset.length,
        },
    });
});

/**
 * Get dashboard statistics for admin
 * GET /api/admin/stats
 */
export const getAdminStats = asyncHandler(async (_req: Request, res: Response) => {
    const pool = await getPool();
    const request = new sql.Request(pool);

    const result = await request.query(`
        SELECT 
            (SELECT COUNT(*) FROM reports) as total_reports,
            (SELECT COUNT(*) FROM reports WHERE status = 'pending') as pending_reports,
            (SELECT COUNT(*) FROM reports WHERE status = 'in_progress') as in_progress_reports,
            (SELECT COUNT(*) FROM reports WHERE status = 'resolved') as resolved_reports,
            (SELECT COUNT(*) FROM reports WHERE status = 'rejected') as rejected_reports,
            (SELECT COUNT(*) FROM organizations WHERE is_active = 1) as total_organizations,
            (SELECT COUNT(*) FROM users WHERE role = 'staff') as total_staff,
            (SELECT COUNT(*) FROM users WHERE role = 'citizen') as total_citizens,
            (SELECT COUNT(*) FROM reports WHERE created_at >= DATEADD(day, -7, GETUTCDATE())) as reports_this_week,
            (SELECT COUNT(*) FROM reports WHERE created_at >= DATEADD(day, -30, GETUTCDATE())) as reports_this_month
    `);

    const stats = result.recordset[0];

    res.json({
        success: true,
        data: {
            totalReports: stats.total_reports,
            pendingReports: stats.pending_reports,
            inProgressReports: stats.in_progress_reports,
            resolvedReports: stats.resolved_reports,
            rejectedReports: stats.rejected_reports,
            totalOrganizations: stats.total_organizations,
            totalStaff: stats.total_staff,
            totalCitizens: stats.total_citizens,
            reportsThisWeek: stats.reports_this_week,
            reportsThisMonth: stats.reports_this_month,
            resolutionRate: stats.total_reports > 0
                ? Math.round((stats.resolved_reports / stats.total_reports) * 100)
                : 0,
        },
        meta: {
            timestamp: new Date().toISOString(),
        },
    });
});

/**
 * Assign report to organization
 * POST /api/reports/:id/assign
 */
export const assignReportToOrg = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { organizationId, notes } = req.body;

    logger.info('Assigning report to organization', { reportId: id, organizationId });

    const pool = await getPool();
    const request = new sql.Request(pool);
    request.input('reportId', sql.UniqueIdentifier, id);
    request.input('orgId', sql.Int, organizationId);
    request.input('notes', sql.NVarChar(1000), notes || null);

    // Update report with organization assignment
    await request.query(`
        UPDATE reports SET
            assigned_to_org = @orgId,
            assignment_notes = @notes,
            status = CASE WHEN status = 'pending' THEN 'confirmed' ELSE status END,
            assigned_at = GETUTCDATE(),
            updated_at = GETUTCDATE()
        WHERE id = @reportId
    `);

    // Get updated report
    const getRequest = new sql.Request(pool);
    getRequest.input('reportId', sql.UniqueIdentifier, id);
    const result = await getRequest.query(`
        SELECT r.id, r.title, r.status, r.assigned_to_org, o.name as org_name
        FROM reports r
        LEFT JOIN organizations o ON r.assigned_to_org = o.id
        WHERE r.id = @reportId
    `);

    logger.info('Report assigned successfully', { reportId: id, organizationId });

    res.json({
        success: true,
        data: {
            reportId: result.recordset[0].id,
            title: result.recordset[0].title,
            status: result.recordset[0].status,
            assignedTo: {
                organizationId: result.recordset[0].assigned_to_org,
                organizationName: result.recordset[0].org_name,
            },
        },
        message: 'Đã phân công báo cáo cho đơn vị xử lý',
    });
});
