/******************************************************************************
 * CitizenFix Backend - Assignment Controller
 * 
 * Handles the complete task delegation workflow:
 * - Admin assigns reports to organizations
 * - Agencies accept/reject and manage tasks
 * - Staff update progress
 * - Complete audit trail
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { queryRaw, queryOneRaw, queryManyRaw } from '../db/pool';
import { asyncHandler } from '../middleware/errorHandler';
import { logger } from '../utils/logger';

// =============================================================================
// TYPES
// =============================================================================

interface CreateAssignmentInput {
    reportId: string;
    organizationId: number;
    priority?: string;
    deadline?: string;
    adminNotes?: string;
}

interface UpdateAssignmentInput {
    status?: string;
    agencyNotes?: string;
    completionNotes?: string;
    assignedToUserId?: string;
}

// =============================================================================
// CREATE ASSIGNMENT (Admin Only)
// =============================================================================

export const createAssignment = asyncHandler(async (req: Request, res: Response) => {
    const { reportId, organizationId, priority = 'medium', deadline, adminNotes } = req.body as CreateAssignmentInput;
    const adminUserId = (req as any).user?.userId;

    // Validate report exists
    const report = await queryOneRaw<{ id: string; status: string }>(
        'SELECT id, status FROM reports WHERE id = @reportId',
        { reportId }
    );

    if (!report) {
        res.status(404).json({
            success: false,
            error: 'Report not found'
        });
        return;
    }

    // Validate organization exists
    const org = await queryOneRaw<{ id: number; name: string }>(
        'SELECT id, name FROM organizations WHERE id = @orgId AND is_active = 1',
        { orgId: organizationId }
    );

    if (!org) {
        res.status(404).json({
            success: false,
            error: 'Organization not found'
        });
        return;
    }

    // Check if already assigned
    const existingAssignment = await queryOneRaw<{ id: string }>(
        `SELECT id FROM assignments WHERE report_id = @reportId AND status NOT IN ('completed', 'rejected')`,
        { reportId }
    );

    if (existingAssignment) {
        res.status(409).json({
            success: false,
            error: 'This report is already assigned to an organization'
        });
        return;
    }

    // Create assignment
    const assignmentId = uuidv4();
    await queryRaw(
        `INSERT INTO assignments (id, report_id, organization_id, assigned_by, priority, deadline, admin_notes)
         VALUES (@id, @reportId, @organizationId, @assignedBy, @priority, @deadline, @adminNotes)`,
        {
            id: assignmentId,
            reportId,
            organizationId,
            assignedBy: adminUserId,
            priority,
            deadline: deadline ? new Date(deadline) : null,
            adminNotes: adminNotes || null
        }
    );

    // Update report status
    await queryRaw(
        `UPDATE reports SET status = 'confirmed', assigned_at = GETDATE(), department = @department WHERE id = @reportId`,
        { department: org.name, reportId }
    );

    // Create audit log
    await queryRaw(
        `INSERT INTO task_updates (assignment_id, user_id, update_type, new_status, content)
         VALUES (@assignmentId, @userId, 'status_change', 'pending', @content)`,
        {
            assignmentId,
            userId: adminUserId,
            content: `Nhiệm vụ được giao cho ${org.name}. ${adminNotes || ''}`
        }
    );

    logger.info(`Assignment created: ${assignmentId} for report ${reportId} to org ${org.name}`);

    res.status(201).json({
        success: true,
        message: 'Assignment created successfully',
        data: {
            id: assignmentId,
            reportId,
            organization: org,
            priority,
            deadline,
            status: 'pending'
        }
    });
});

// =============================================================================
// GET ASSIGNMENTS (With Filters)
// =============================================================================

export const getAssignments = asyncHandler(async (req: Request, res: Response) => {
    const user = (req as any).user;
    const { status, priority, organizationId, page = 1, limit = 20 } = req.query;

    let whereClause = '1=1';
    const params: Record<string, any> = {};

    // Role-based filtering
    if (user.role === 'staff' && user.organizationCode) {
        const org = await queryOneRaw<{ id: number }>(
            'SELECT id FROM organizations WHERE code = @code',
            { code: user.organizationCode }
        );
        if (org) {
            whereClause += ' AND a.organization_id = @userOrgId';
            params.userOrgId = org.id;
        }
    }

    // Apply filters
    if (status) {
        whereClause += ' AND a.status = @status';
        params.status = status;
    }

    if (priority) {
        whereClause += ' AND a.priority = @priority';
        params.priority = priority;
    }

    if (organizationId && user.role === 'admin') {
        whereClause += ' AND a.organization_id = @organizationId';
        params.organizationId = organizationId;
    }

    // Get total count
    const countResult = await queryOneRaw<{ total: number }>(
        `SELECT COUNT(*) as total FROM assignments a WHERE ${whereClause}`,
        params
    );

    // Get assignments with full details
    const offset = (Number(page) - 1) * Number(limit);
    params.offset = offset;
    params.limit = Number(limit);

    const assignments = await queryManyRaw<any>(
        `SELECT 
            a.id,
            a.status,
            a.priority,
            a.deadline,
            a.admin_notes,
            a.agency_notes,
            a.completion_notes,
            a.created_at,
            a.accepted_at,
            a.completed_at,
            r.id AS report_id,
            r.report_number,
            r.title AS report_title,
            r.address AS report_address,
            r.status AS report_status,
            o.id AS org_id,
            o.code AS org_code,
            o.name AS org_name,
            admin_user.full_name AS assigned_by_name,
            staff_user.full_name AS assigned_to_name
         FROM assignments a
         INNER JOIN reports r ON a.report_id = r.id
         INNER JOIN organizations o ON a.organization_id = o.id
         LEFT JOIN users admin_user ON a.assigned_by = admin_user.id
         LEFT JOIN users staff_user ON a.assigned_to_user = staff_user.id
         WHERE ${whereClause}
         ORDER BY a.created_at DESC
         OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY`,
        params
    );

    res.json({
        success: true,
        data: {
            assignments: assignments.map((a: any) => ({
                id: a.id,
                status: a.status,
                priority: a.priority,
                deadline: a.deadline,
                adminNotes: a.admin_notes,
                agencyNotes: a.agency_notes,
                completionNotes: a.completion_notes,
                createdAt: a.created_at,
                acceptedAt: a.accepted_at,
                completedAt: a.completed_at,
                report: {
                    id: a.report_id,
                    reportNumber: a.report_number,
                    title: a.report_title,
                    address: a.report_address,
                    status: a.report_status
                },
                organization: {
                    id: a.org_id,
                    code: a.org_code,
                    name: a.org_name
                },
                assignedByName: a.assigned_by_name,
                assignedToName: a.assigned_to_name
            })),
            pagination: {
                page: Number(page),
                limit: Number(limit),
                total: countResult?.total || 0,
                totalPages: Math.ceil((countResult?.total || 0) / Number(limit))
            }
        }
    });
});

// =============================================================================
// GET ASSIGNMENT BY ID
// =============================================================================

export const getAssignmentById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const assignment = await queryOneRaw<any>(
        `SELECT 
            a.*,
            r.id AS report_id,
            r.report_number,
            r.title AS report_title,
            r.description AS report_description,
            r.address AS report_address,
            r.ward AS report_ward,
            r.district AS report_district,
            r.city AS report_city,
            r.priority AS report_priority,
            r.status AS report_status,
            o.id AS org_id,
            o.code AS org_code,
            o.name AS org_name,
            o.description AS org_description
         FROM assignments a
         INNER JOIN reports r ON a.report_id = r.id
         INNER JOIN organizations o ON a.organization_id = o.id
         WHERE a.id = @id`,
        { id }
    );

    if (!assignment) {
        res.status(404).json({
            success: false,
            error: 'Assignment not found'
        });
        return;
    }

    // Get update history
    const updates = await queryManyRaw<any>(
        `SELECT tu.*, u.full_name AS user_name
         FROM task_updates tu
         LEFT JOIN users u ON tu.user_id = u.id
         WHERE tu.assignment_id = @assignmentId
         ORDER BY tu.created_at DESC`,
        { assignmentId: id }
    );

    // Get photos from report
    const photos = await queryManyRaw<any>(
        'SELECT id, file_path, original_name, is_primary FROM photos WHERE report_id = @reportId',
        { reportId: assignment.report_id }
    );

    res.json({
        success: true,
        data: {
            id: assignment.id,
            status: assignment.status,
            priority: assignment.priority,
            deadline: assignment.deadline,
            adminNotes: assignment.admin_notes,
            agencyNotes: assignment.agency_notes,
            completionNotes: assignment.completion_notes,
            createdAt: assignment.created_at,
            acceptedAt: assignment.accepted_at,
            completedAt: assignment.completed_at,
            report: {
                id: assignment.report_id,
                reportNumber: assignment.report_number,
                title: assignment.report_title,
                description: assignment.report_description,
                address: assignment.report_address,
                ward: assignment.report_ward,
                district: assignment.report_district,
                city: assignment.report_city,
                priority: assignment.report_priority,
                status: assignment.report_status,
                photos: photos.map((p: any) => ({
                    id: p.id,
                    url: `/uploads/${p.file_path}`,
                    name: p.original_name,
                    isPrimary: p.is_primary
                }))
            },
            organization: {
                id: assignment.org_id,
                code: assignment.org_code,
                name: assignment.org_name,
                description: assignment.org_description
            },
            updates: updates.map((u: any) => ({
                id: u.id,
                type: u.update_type,
                oldStatus: u.old_status,
                newStatus: u.new_status,
                content: u.content,
                photoUrl: u.photo_url,
                userName: u.user_name,
                createdAt: u.created_at
            }))
        }
    });
});

// =============================================================================
// UPDATE ASSIGNMENT STATUS (Agency)
// =============================================================================

export const updateAssignment = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { status, agencyNotes, completionNotes, assignedToUserId } = req.body as UpdateAssignmentInput;
    const userId = (req as any).user?.userId;

    const assignment = await queryOneRaw<{ id: string; status: string; report_id: string }>(
        'SELECT id, status, report_id FROM assignments WHERE id = @id',
        { id }
    );

    if (!assignment) {
        res.status(404).json({
            success: false,
            error: 'Assignment not found'
        });
        return;
    }

    const oldStatus = assignment.status;
    const updates: string[] = [];
    const params: Record<string, any> = { id };

    if (status && status !== oldStatus) {
        updates.push('status = @status');
        params.status = status;

        if (status === 'accepted') {
            updates.push('accepted_at = GETDATE()');
        } else if (status === 'completed') {
            updates.push('completed_at = GETDATE()');
        }
    }

    if (agencyNotes) {
        updates.push('agency_notes = @agencyNotes');
        params.agencyNotes = agencyNotes;
    }

    if (completionNotes) {
        updates.push('completion_notes = @completionNotes');
        params.completionNotes = completionNotes;
    }

    if (assignedToUserId) {
        updates.push('assigned_to_user = @assignedToUserId');
        params.assignedToUserId = assignedToUserId;
    }

    if (updates.length > 0) {
        updates.push('updated_at = GETDATE()');
        await queryRaw(
            `UPDATE assignments SET ${updates.join(', ')} WHERE id = @id`,
            params
        );
    }

    // Update report status based on assignment status
    if (status) {
        let reportStatus = 'confirmed';
        if (status === 'in_progress') reportStatus = 'in_progress';
        if (status === 'completed') reportStatus = 'resolved';
        if (status === 'rejected') reportStatus = 'pending';

        await queryRaw(
            `UPDATE reports SET status = @status, updated_at = GETDATE() WHERE id = @reportId`,
            { status: reportStatus, reportId: assignment.report_id }
        );
    }

    // Log the update
    await queryRaw(
        `INSERT INTO task_updates (assignment_id, user_id, update_type, old_status, new_status, content)
         VALUES (@assignmentId, @userId, 'status_change', @oldStatus, @newStatus, @content)`,
        {
            assignmentId: id,
            userId,
            oldStatus,
            newStatus: status || oldStatus,
            content: agencyNotes || completionNotes || `Status updated to ${status}`
        }
    );

    logger.info(`Assignment ${id} updated: ${oldStatus} -> ${status}`);

    res.json({
        success: true,
        message: 'Assignment updated successfully'
    });
});

// =============================================================================
// GET ORGANIZATION STATS (For Dashboard)
// =============================================================================

export const getOrganizationStats = asyncHandler(async (req: Request, res: Response) => {
    const user = (req as any).user;
    let orgFilter = '';
    const params: Record<string, any> = {};

    if (user.role === 'staff' && user.organizationCode) {
        const org = await queryOneRaw<{ id: number }>(
            'SELECT id FROM organizations WHERE code = @code',
            { code: user.organizationCode }
        );
        if (org) {
            orgFilter = 'WHERE a.organization_id = @orgId';
            params.orgId = org.id;
        }
    }

    const stats = await queryOneRaw<{
        total_assignments: number;
        pending: number;
        accepted: number;
        in_progress: number;
        completed: number;
        rejected: number;
    }>(
        `SELECT 
            COUNT(*) as total_assignments,
            SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
            SUM(CASE WHEN status = 'accepted' THEN 1 ELSE 0 END) as accepted,
            SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress,
            SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
            SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected
         FROM assignments a ${orgFilter}`,
        params
    );

    res.json({
        success: true,
        data: {
            total: stats?.total_assignments || 0,
            pending: stats?.pending || 0,
            accepted: stats?.accepted || 0,
            inProgress: stats?.in_progress || 0,
            completed: stats?.completed || 0,
            rejected: stats?.rejected || 0
        }
    });
});

// =============================================================================
// GET ALL ORGANIZATIONS (Admin)
// =============================================================================

export const getOrganizations = asyncHandler(async (req: Request, res: Response) => {
    const organizations = await queryManyRaw<{
        id: number;
        code: string;
        name: string;
        description: string | null;
        contact_email: string | null;
        contact_phone: string | null;
        is_active: boolean;
    }>(
        'SELECT id, code, name, description, contact_email, contact_phone, is_active FROM organizations ORDER BY name'
    );

    res.json({
        success: true,
        data: organizations.map(org => ({
            id: org.id,
            code: org.code,
            name: org.name,
            description: org.description,
            contactEmail: org.contact_email,
            contactPhone: org.contact_phone,
            isActive: org.is_active
        }))
    });
});
