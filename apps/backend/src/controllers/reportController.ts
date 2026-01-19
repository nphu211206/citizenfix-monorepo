/******************************************************************************
 * CitizenFix Backend - Report Controller
 * 
 * Handles all report-related operations:
 *   - Create new reports with file upload
 *   - List reports with pagination and filtering
 *   - Get report details
 *   - Update report status and data
 *   - Delete reports
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

import { Request, Response } from 'express';
// Define Multer File interface to avoid type import issues
interface MulterFile {
    fieldname: string;
    originalname: string;
    encoding: string;
    mimetype: string;
    size: number;
    destination: string;
    filename: string;
    path: string;
    buffer: Buffer;
}
import { v4 as uuidv4 } from 'uuid';
import { query, queryOne, queryMany, sql, getPool } from '../db/pool';
import { asyncHandler, NotFoundError, BadRequestError } from '../middleware/errorHandler';
import {
    CreateReportInput,
    UpdateReportInput,
    ReportFilterInput,
} from '../validators/schemas';
import { getFileUrl, processImage, deleteFile } from '../utils/fileStorage';
import { logger } from '../utils/logger';

// =============================================================================
// TYPES
// =============================================================================

interface ReportRow {
    id: string;
    report_number: string;
    title: string;
    description: string;
    category_id: number;
    category_name: string;
    category_name_en: string | null;
    category_icon: string | null;
    category_color: string | null;
    user_id: string | null;
    reporter_name: string | null;
    reporter_phone: string | null;
    reporter_email: string | null;
    latitude: number | null;
    longitude: number | null;
    address: string | null;
    ward: string | null;
    district: string | null;
    city: string | null;
    status: string;
    priority: string;
    assigned_to: string | null;
    assigned_to_name: string | null;
    assigned_at: Date | null;
    department: string | null;
    resolution_notes: string | null;
    resolved_at: Date | null;
    is_anonymous: boolean;
    is_public: boolean;
    view_count: number;
    upvote_count: number;
    source: string;
    created_at: Date;
    updated_at: Date;
    photo_count: number;
    comment_count: number;
    primary_photo: string | null;
}

interface PhotoRow {
    id: string;
    report_id: string;
    file_path: string;
    file_name: string;
    original_name: string;
    file_size: number;
    mime_type: string;
    width: number | null;
    height: number | null;
    thumbnail_path: string | null;
    display_order: number;
    caption: string | null;
    is_primary: boolean;
    uploaded_at: Date;
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

function formatReportResponse(row: ReportRow, photos?: PhotoRow[]) {
    return {
        id: row.id,
        reportNumber: row.report_number,
        title: row.title,
        description: row.description,
        category: {
            id: row.category_id,
            name: row.category_name,
            nameEn: row.category_name_en,
            icon: row.category_icon,
            color: row.category_color,
        },
        location: {
            latitude: row.latitude,
            longitude: row.longitude,
            address: row.address,
            ward: row.ward,
            district: row.district,
            city: row.city,
        },
        reporter: row.is_anonymous
            ? { name: 'Ẩn danh', isAnonymous: true }
            : {
                userId: row.user_id,
                name: row.reporter_name,
                isAnonymous: false,
            },
        status: row.status,
        priority: row.priority,
        assignment: row.assigned_to
            ? {
                assignedTo: row.assigned_to,
                assignedToName: row.assigned_to_name,
                assignedAt: row.assigned_at,
                department: row.department,
            }
            : null,
        resolution: row.resolved_at
            ? {
                notes: row.resolution_notes,
                resolvedAt: row.resolved_at,
            }
            : null,
        stats: {
            viewCount: row.view_count,
            upvoteCount: row.upvote_count,
            photoCount: row.photo_count,
            commentCount: row.comment_count,
        },
        primaryPhoto: row.primary_photo ? getFileUrl(row.primary_photo) : null,
        photos: photos?.map((p) => ({
            id: p.id,
            url: getFileUrl(p.file_path),
            thumbnailUrl: p.thumbnail_path ? getFileUrl(p.thumbnail_path) : null,
            originalName: p.original_name,
            fileSize: p.file_size,
            mimeType: p.mime_type,
            width: p.width,
            height: p.height,
            caption: p.caption,
            isPrimary: p.is_primary,
            uploadedAt: p.uploaded_at,
        })),
        source: row.source,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
    };
}

// =============================================================================
// CONTROLLERS
// =============================================================================

/**
 * Create a new report
 * POST /api/reports
 */
export const createReport = asyncHandler(async (req: Request, res: Response) => {
    const data = req.body as CreateReportInput;
    const files = req.files as MulterFile[] | undefined;

    logger.info('Creating new report', { title: data.title, categoryId: data.categoryId });

    const pool = await getPool();
    const transaction = new sql.Transaction(pool);

    try {
        await transaction.begin();

        // Generate UUID for new report
        const reportId = uuidv4();

        // Insert report
        const reportRequest = new sql.Request(transaction);

        reportRequest.input('id', sql.UniqueIdentifier, reportId);
        reportRequest.input('title', sql.NVarChar(200), data.title);
        reportRequest.input('description', sql.NVarChar(sql.MAX), data.description);
        reportRequest.input('categoryId', sql.Int, data.categoryId);
        reportRequest.input('latitude', sql.Decimal(10, 8), data.latitude || null);
        reportRequest.input('longitude', sql.Decimal(11, 8), data.longitude || null);
        reportRequest.input('address', sql.NVarChar(500), data.address || null);
        reportRequest.input('ward', sql.NVarChar(100), data.ward || null);
        reportRequest.input('district', sql.NVarChar(100), data.district || null);
        reportRequest.input('city', sql.NVarChar(100), data.city || null);
        reportRequest.input('priority', sql.NVarChar(20), data.priority || 'medium');
        reportRequest.input('isAnonymous', sql.Bit, data.isAnonymous || false);
        reportRequest.input('reporterName', sql.NVarChar(100), data.reporterName || null);
        reportRequest.input('reporterPhone', sql.NVarChar(20), data.reporterPhone || null);
        reportRequest.input('reporterEmail', sql.NVarChar(255), data.reporterEmail || null);
        reportRequest.input('source', sql.NVarChar(50), 'web');

        await reportRequest.query(`
      INSERT INTO reports (
        id, title, description, category_id,
        latitude, longitude, address, ward, district, city,
        priority, is_anonymous, reporter_name, reporter_phone, reporter_email,
        source
      )
      VALUES (
        @id, @title, @description, @categoryId,
        @latitude, @longitude, @address, @ward, @district, @city,
        @priority, @isAnonymous, @reporterName, @reporterPhone, @reporterEmail,
        @source
      )
    `);

        // Get report number that was generated by trigger
        const getReportRequest = new sql.Request(transaction);
        getReportRequest.input('id', sql.UniqueIdentifier, reportId);
        const reportResult = await getReportRequest.query(`SELECT report_number FROM reports WHERE id = @id`);
        const reportNumber = reportResult.recordset[0]?.report_number;

        // Process and save photos if uploaded
        if (files && files.length > 0) {
            for (let i = 0; i < files.length; i++) {
                const file = files[i];

                // Process image (resize, create thumbnail)
                const processed = await processImage(file.path);

                const photoRequest = new sql.Request(transaction);
                photoRequest.input('id', sql.UniqueIdentifier, uuidv4());
                photoRequest.input('reportId', sql.UniqueIdentifier, reportId);
                photoRequest.input('filePath', sql.NVarChar(500), processed.filePath);
                photoRequest.input('fileName', sql.NVarChar(255), file.filename);
                photoRequest.input('originalName', sql.NVarChar(255), file.originalname);
                photoRequest.input('fileSize', sql.BigInt, file.size);
                photoRequest.input('mimeType', sql.NVarChar(100), file.mimetype);
                photoRequest.input('width', sql.Int, processed.width || null);
                photoRequest.input('height', sql.Int, processed.height || null);
                photoRequest.input('thumbnailPath', sql.NVarChar(500), processed.thumbnailPath || null);
                photoRequest.input('displayOrder', sql.Int, i);
                photoRequest.input('isPrimary', sql.Bit, i === 0);
                photoRequest.input('isProcessed', sql.Bit, true);

                await photoRequest.query(`
          INSERT INTO photos (
            id, report_id, file_path, file_name, original_name,
            file_size, mime_type, width, height, thumbnail_path,
            display_order, is_primary, is_processed
          ) VALUES (
            @id, @reportId, @filePath, @fileName, @originalName,
            @fileSize, @mimeType, @width, @height, @thumbnailPath,
            @displayOrder, @isPrimary, @isProcessed
          )
        `);
            }
        }

        // Update category report count
        const updateCatRequest = new sql.Request(transaction);
        updateCatRequest.input('categoryId', sql.Int, data.categoryId);
        await updateCatRequest.query(`
      UPDATE categories 
      SET reports_count = reports_count + 1 
      WHERE id = @categoryId
    `);

        await transaction.commit();

        logger.info('Report created successfully', { reportId, reportNumber });

        // Fetch and return the created report
        const report = await getReportByIdInternal(reportId);

        res.status(201).json({
            success: true,
            data: report,
            meta: {
                timestamp: new Date().toISOString(),
            },
        });
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
});

/**
 * Get all reports with pagination and filtering
 * GET /api/reports
 */
export const getReports = asyncHandler(async (req: Request, res: Response) => {
    const filters = req.query as unknown as ReportFilterInput;
    const {
        page = 1,
        limit = 10,
        sortBy = 'created_at',
        sortOrder = 'desc',
        status,
        priority,
        categoryId,
        city,
        district,
        ward,
        fromDate,
        toDate,
        search,
        organizationId,
    } = filters;

    const offset = (page - 1) * limit;

    // Build WHERE clauses
    const conditions: string[] = ['1=1'];
    const params: Record<string, { type: any; value: any }> = {};

    if (status) {
        const statuses = Array.isArray(status) ? status : [status];
        conditions.push(`r.status IN (${statuses.map((_, i) => `@status${i}`).join(',')})`);
        statuses.forEach((s, i) => {
            params[`status${i}`] = { type: sql.NVarChar(20), value: s };
        });
    }

    if (priority) {
        const priorities = Array.isArray(priority) ? priority : [priority];
        conditions.push(`r.priority IN (${priorities.map((_, i) => `@priority${i}`).join(',')})`);
        priorities.forEach((p, i) => {
            params[`priority${i}`] = { type: sql.NVarChar(20), value: p };
        });
    }

    if (categoryId) {
        conditions.push('r.category_id = @categoryId');
        params.categoryId = { type: sql.Int, value: categoryId };
    }

    if (city) {
        conditions.push('r.city = @city');
        params.city = { type: sql.NVarChar(100), value: city };
    }

    if (district) {
        conditions.push('r.district = @district');
        params.district = { type: sql.NVarChar(100), value: district };
    }

    if (ward) {
        conditions.push('r.ward = @ward');
        params.ward = { type: sql.NVarChar(100), value: ward };
    }

    if (fromDate) {
        conditions.push('r.created_at >= @fromDate');
        params.fromDate = { type: sql.DateTime2, value: fromDate };
    }

    if (toDate) {
        conditions.push('r.created_at <= @toDate');
        params.toDate = { type: sql.DateTime2, value: toDate };
    }

    if (search) {
        conditions.push('(r.title LIKE @search OR r.description LIKE @search OR r.report_number LIKE @search)');
        params.search = { type: sql.NVarChar(200), value: `%${search}%` };
    }

    if (organizationId) {
        conditions.push('r.assigned_to_org = @organizationId');
        params.organizationId = { type: sql.Int, value: organizationId };
    }

    const whereClause = conditions.join(' AND ');

    // Validate sort column
    const allowedSortColumns = ['created_at', 'updated_at', 'priority', 'status', 'view_count', 'upvote_count'];
    const safeSortBy = allowedSortColumns.includes(sortBy) ? sortBy : 'created_at';
    const safeSortOrder = sortOrder === 'asc' ? 'ASC' : 'DESC';

    // Get total count
    const countResult = await query<{ total: number }>(
        `SELECT COUNT(*) as total FROM reports r WHERE ${whereClause}`,
        params
    );
    const total = countResult.recordset[0].total;

    // Get paginated results
    params.offset = { type: sql.Int, value: offset };
    params.limit = { type: sql.Int, value: limit };

    const reportsResult = await query<ReportRow>(
        `
    SELECT 
      r.id, r.report_number, r.title, r.description,
      r.category_id, c.name as category_name, c.name_en as category_name_en,
      c.icon as category_icon, c.color as category_color,
      r.user_id, r.reporter_name, r.reporter_phone, r.reporter_email,
      r.latitude, r.longitude, r.address, r.ward, r.district, r.city,
      r.status, r.priority,
      r.assigned_to, u.full_name as assigned_to_name, r.assigned_at, r.department,
      r.resolution_notes, r.resolved_at,
      r.is_anonymous, r.is_public, r.view_count, r.upvote_count, r.source,
      r.created_at, r.updated_at,
      (SELECT COUNT(*) FROM photos p WHERE p.report_id = r.id) as photo_count,
      (SELECT COUNT(*) FROM comments cm WHERE cm.report_id = r.id AND cm.is_deleted = 0) as comment_count,
      (SELECT TOP 1 file_path FROM photos p WHERE p.report_id = r.id AND p.is_primary = 1) as primary_photo
    FROM reports r
    LEFT JOIN categories c ON r.category_id = c.id
    LEFT JOIN users u ON r.assigned_to = u.id
    WHERE ${whereClause}
    ORDER BY r.${safeSortBy} ${safeSortOrder}
    OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
    `,
        params
    );

    const totalPages = Math.ceil(total / limit);

    res.json({
        success: true,
        data: reportsResult.recordset.map((row: ReportRow) => formatReportResponse(row)),
        pagination: {
            page,
            limit,
            total,
            totalPages,
            hasMore: page < totalPages,
        },
        meta: {
            timestamp: new Date().toISOString(),
        },
    });
});

/**
 * Get a single report by ID
 * GET /api/reports/:id
 */
export const getReportById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const report = await getReportByIdInternal(id);

    if (!report) {
        throw new NotFoundError('Báo cáo');
    }

    // Increment view count
    await query(
        `UPDATE reports SET view_count = view_count + 1 WHERE id = @id`,
        { id: { type: sql.UniqueIdentifier, value: id } }
    );

    res.json({
        success: true,
        data: report,
        meta: {
            timestamp: new Date().toISOString(),
        },
    });
});

/**
 * Internal function to get report with photos
 */
async function getReportByIdInternal(id: string) {
    const reportResult = await queryOne<ReportRow>(
        `
    SELECT 
      r.id, r.report_number, r.title, r.description,
      r.category_id, c.name as category_name, c.name_en as category_name_en,
      c.icon as category_icon, c.color as category_color,
      r.user_id, r.reporter_name, r.reporter_phone, r.reporter_email,
      r.latitude, r.longitude, r.address, r.ward, r.district, r.city,
      r.status, r.priority,
      r.assigned_to, u.full_name as assigned_to_name, r.assigned_at, r.department,
      r.resolution_notes, r.resolved_at,
      r.is_anonymous, r.is_public, r.view_count, r.upvote_count, r.source,
      r.created_at, r.updated_at,
      (SELECT COUNT(*) FROM photos p WHERE p.report_id = r.id) as photo_count,
      (SELECT COUNT(*) FROM comments cm WHERE cm.report_id = r.id AND cm.is_deleted = 0) as comment_count,
      (SELECT TOP 1 file_path FROM photos p WHERE p.report_id = r.id AND p.is_primary = 1) as primary_photo
    FROM reports r
    LEFT JOIN categories c ON r.category_id = c.id
    LEFT JOIN users u ON r.assigned_to = u.id
    WHERE r.id = @id
    `,
        { id: { type: sql.UniqueIdentifier, value: id } }
    );

    if (!reportResult) {
        return null;
    }

    // Get photos
    const photos = await queryMany<PhotoRow>(
        `
    SELECT * FROM photos WHERE report_id = @reportId ORDER BY display_order
    `,
        { reportId: { type: sql.UniqueIdentifier, value: id } }
    );

    return formatReportResponse(reportResult, photos);
}

/**
 * Update a report
 * PUT /api/reports/:id
 */
export const updateReport = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const data = req.body as UpdateReportInput;

    // Check if report exists
    const existing = await queryOne<{ id: string }>(
        `SELECT id FROM reports WHERE id = @id`,
        { id: { type: sql.UniqueIdentifier, value: id } }
    );

    if (!existing) {
        throw new NotFoundError('Báo cáo');
    }

    // Build update query dynamically
    const updates: string[] = [];
    const params: Record<string, { type: any; value: any }> = {
        id: { type: sql.UniqueIdentifier, value: id },
    };

    if (data.title !== undefined) {
        updates.push('title = @title');
        params.title = { type: sql.NVarChar(200), value: data.title };
    }

    if (data.description !== undefined) {
        updates.push('description = @description');
        params.description = { type: sql.NVarChar(sql.MAX), value: data.description };
    }

    if (data.categoryId !== undefined) {
        updates.push('category_id = @categoryId');
        params.categoryId = { type: sql.Int, value: data.categoryId };
    }

    if (data.status !== undefined) {
        updates.push('status = @status');
        params.status = { type: sql.NVarChar(20), value: data.status };

        // If status is resolved, set resolved_at
        if (data.status === 'resolved') {
            updates.push('resolved_at = GETDATE()');
        }
    }

    if (data.priority !== undefined) {
        updates.push('priority = @priority');
        params.priority = { type: sql.NVarChar(20), value: data.priority };
    }

    if (data.assignedTo !== undefined) {
        updates.push('assigned_to = @assignedTo');
        updates.push('assigned_at = GETDATE()');
        params.assignedTo = { type: sql.UniqueIdentifier, value: data.assignedTo };
    }

    if (data.department !== undefined) {
        updates.push('department = @department');
        params.department = { type: sql.NVarChar(100), value: data.department };
    }

    if (data.resolutionNotes !== undefined) {
        updates.push('resolution_notes = @resolutionNotes');
        params.resolutionNotes = { type: sql.NVarChar(sql.MAX), value: data.resolutionNotes };
    }

    if (updates.length === 0) {
        throw new BadRequestError('Không có dữ liệu để cập nhật');
    }

    await query(
        `UPDATE reports SET ${updates.join(', ')} WHERE id = @id`,
        params
    );

    logger.info('Report updated', { reportId: id, updates: Object.keys(data) });

    // Fetch and return updated report
    const report = await getReportByIdInternal(id);

    res.json({
        success: true,
        data: report,
        meta: {
            timestamp: new Date().toISOString(),
        },
    });
});

/**
 * Delete a report
 * DELETE /api/reports/:id
 */
export const deleteReport = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    // Get photos to delete files
    const photos = await queryMany<{ file_path: string; thumbnail_path: string | null }>(
        `SELECT file_path, thumbnail_path FROM photos WHERE report_id = @id`,
        { id: { type: sql.UniqueIdentifier, value: id } }
    );

    // Delete report (photos will cascade delete)
    const result = await query(
        `DELETE FROM reports WHERE id = @id`,
        { id: { type: sql.UniqueIdentifier, value: id } }
    );

    if (result.rowsAffected[0] === 0) {
        throw new NotFoundError('Báo cáo');
    }

    // Delete photo files
    for (const photo of photos) {
        await deleteFile(photo.file_path);
        if (photo.thumbnail_path) {
            await deleteFile(photo.thumbnail_path);
        }
    }

    logger.info('Report deleted', { reportId: id });

    res.json({
        success: true,
        data: { message: 'Báo cáo đã được xóa thành công' },
        meta: {
            timestamp: new Date().toISOString(),
        },
    });
});

/**
 * Get report statistics
 * GET /api/reports/stats
 */
export const getReportStats = asyncHandler(async (_req: Request, res: Response) => {
    const stats = await queryOne<{
        total_reports: number;
        pending_reports: number;
        confirmed_reports: number;
        in_progress_reports: number;
        resolved_reports: number;
        rejected_reports: number;
        critical_reports: number;
        high_priority_reports: number;
        reports_last_7_days: number;
        reports_last_30_days: number;
    }>(`
    SELECT
      (SELECT COUNT(*) FROM reports) AS total_reports,
      (SELECT COUNT(*) FROM reports WHERE status = 'pending') AS pending_reports,
      (SELECT COUNT(*) FROM reports WHERE status = 'confirmed') AS confirmed_reports,
      (SELECT COUNT(*) FROM reports WHERE status = 'in_progress') AS in_progress_reports,
      (SELECT COUNT(*) FROM reports WHERE status = 'resolved') AS resolved_reports,
      (SELECT COUNT(*) FROM reports WHERE status = 'rejected') AS rejected_reports,
      (SELECT COUNT(*) FROM reports WHERE priority = 'critical') AS critical_reports,
      (SELECT COUNT(*) FROM reports WHERE priority = 'high') AS high_priority_reports,
      (SELECT COUNT(*) FROM reports WHERE created_at >= DATEADD(day, -7, GETDATE())) AS reports_last_7_days,
      (SELECT COUNT(*) FROM reports WHERE created_at >= DATEADD(day, -30, GETDATE())) AS reports_last_30_days
  `);

    res.json({
        success: true,
        data: {
            totalReports: stats?.total_reports || 0,
            byStatus: {
                pending: stats?.pending_reports || 0,
                confirmed: stats?.confirmed_reports || 0,
                inProgress: stats?.in_progress_reports || 0,
                resolved: stats?.resolved_reports || 0,
                rejected: stats?.rejected_reports || 0,
            },
            byPriority: {
                critical: stats?.critical_reports || 0,
                high: stats?.high_priority_reports || 0,
            },
            recentActivity: {
                last7Days: stats?.reports_last_7_days || 0,
                last30Days: stats?.reports_last_30_days || 0,
            },
        },
        meta: {
            timestamp: new Date().toISOString(),
        },
    });
});

/**
 * Assign a report to an organization
 * POST /api/reports/:id/assign
 */
export const assignReport = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { organizationId, notes } = req.body;

    if (!organizationId) {
        throw new BadRequestError('Organization ID is required');
    }

    const pool = await getPool();

    // Check if report exists
    const checkReport = await pool.request()
        .input('id', sql.UniqueIdentifier, id)
        .query('SELECT id FROM reports WHERE id = @id');

    if (!checkReport.recordset[0]) {
        throw new NotFoundError('Report not found');
    }

    // Update report
    await pool.request()
        .input('id', sql.UniqueIdentifier, id)
        .input('orgId', sql.Int, organizationId)
        .input('notes', sql.NVarChar(sql.MAX), notes || null)
        .query(`
            UPDATE reports 
            SET assigned_to_org = @orgId, 
                status = 'confirmed', 
                assigned_at = GETDATE(),
                resolution_notes = @notes
            WHERE id = @id
        `);

    logger.info('Report assigned', { reportId: id, orgId: organizationId });

    res.json({
        success: true,
        data: { message: 'Report assigned successfully' },
        meta: { timestamp: new Date().toISOString() }
    });
});

/**
 * Get category statistics for dashboard
 * GET /api/reports/stats/categories
 */
export const getCategoryStats = asyncHandler(async (_req: Request, res: Response) => {
    const categoryColors: Record<string, string> = {
        'Đường xá': '#10B981',
        'Chiếu sáng': '#F59E0B',
        'Thoát nước': '#3B82F6',
        'Vệ sinh môi trường': '#8B5CF6',
        'Cây xanh': '#06B6D4',
        'An toàn giao thông': '#EF4444',
        'Công trình công cộng': '#EC4899',
        'Hạ tầng điện': '#14B8A6',
    };

    const stats = await queryMany<{
        category_name: string;
        report_count: number;
    }>(`
        SELECT 
            c.name as category_name,
            COUNT(r.id) as report_count
        FROM categories c
        LEFT JOIN reports r ON c.id = r.category_id
        GROUP BY c.id, c.name
        ORDER BY report_count DESC
    `);

    const totalReports = stats.reduce((sum, cat) => sum + cat.report_count, 0);

    const categoryData = stats.map(cat => ({
        name: cat.category_name,
        value: cat.report_count,
        color: categoryColors[cat.category_name] || '#6B7280',
        percentage: totalReports > 0 ? Math.round((cat.report_count / totalReports) * 100) : 0
    }));

    res.json({
        success: true,
        data: categoryData,
        meta: { timestamp: new Date().toISOString() }
    });
});

/**
 * Get district statistics for dashboard
 * GET /api/reports/stats/districts
 */
export const getDistrictStats = asyncHandler(async (_req: Request, res: Response) => {
    const stats = await queryMany<{
        district: string;
        report_count: number;
    }>(`
        SELECT 
            ISNULL(district, 'Không xác định') as district,
            COUNT(*) as report_count
        FROM reports
        WHERE district IS NOT NULL AND district != ''
        GROUP BY district
        ORDER BY report_count DESC
    `);

    const districtData = stats.map(d => ({
        name: d.district,
        reports: d.report_count,
        lat: 10.7769 + Math.random() * 0.1,
        lng: 106.7009 + Math.random() * 0.1
    }));

    res.json({
        success: true,
        data: districtData,
        meta: { timestamp: new Date().toISOString() }
    });
});

/**
 * Get monthly statistics for dashboard
 * GET /api/reports/stats/monthly
 */
export const getMonthlyStats = asyncHandler(async (_req: Request, res: Response) => {
    const stats = await queryMany<{
        month_num: number;
        total_reports: number;
        resolved_reports: number;
    }>(`
        SELECT 
            MONTH(created_at) as month_num,
            COUNT(*) as total_reports,
            SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) as resolved_reports
        FROM reports
        WHERE created_at >= DATEADD(year, -1, GETDATE())
        GROUP BY MONTH(created_at)
        ORDER BY month_num
    `);

    const monthNames = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'];

    const monthlyData = monthNames.map((month, index) => {
        const stat = stats.find(s => s.month_num === index + 1);
        return {
            month,
            reports: stat?.total_reports || 0,
            resolved: stat?.resolved_reports || 0
        };
    });

    res.json({
        success: true,
        data: monthlyData,
        meta: { timestamp: new Date().toISOString() }
    });
});
