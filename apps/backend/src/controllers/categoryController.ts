/******************************************************************************
 * CitizenFix Backend - Category Controller
 * 
 * Handles all category-related operations
 * 
 * Author: CitizenFix Team
 * Version: 1.0.0
 *****************************************************************************/

import { Request, Response } from 'express';
import { query, queryOne, queryMany, sql } from '../db/pool';
import { asyncHandler, NotFoundError } from '../middleware/errorHandler';
import { CreateCategoryInput, UpdateCategoryInput } from '../validators/schemas';
import { logger } from '../utils/logger';

// =============================================================================
// CONTROLLERS
// =============================================================================

/**
 * Get all categories
 * GET /api/categories
 */
export const getCategories = asyncHandler(async (req: Request, res: Response) => {
    const { activeOnly } = req.query;

    let whereClause = '1=1';
    if (activeOnly === 'true') {
        whereClause = 'is_active = 1';
    }

    const categories = await queryMany<{
        id: number;
        name: string;
        name_en: string | null;
        description: string | null;
        icon: string | null;
        color: string | null;
        display_order: number;
        is_active: boolean;
        reports_count: number;
        created_at: Date;
        updated_at: Date;
    }>(`
    SELECT * FROM categories 
    WHERE ${whereClause}
    ORDER BY display_order, name
  `);

    res.json({
        success: true,
        data: categories.map((cat) => ({
            id: cat.id,
            name: cat.name,
            nameEn: cat.name_en,
            description: cat.description,
            icon: cat.icon,
            color: cat.color,
            displayOrder: cat.display_order,
            isActive: cat.is_active,
            reportsCount: cat.reports_count,
            createdAt: cat.created_at,
            updatedAt: cat.updated_at,
        })),
        meta: {
            timestamp: new Date().toISOString(),
        },
    });
});

/**
 * Get a single category
 * GET /api/categories/:id
 */
export const getCategoryById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    const category = await queryOne<{
        id: number;
        name: string;
        name_en: string | null;
        description: string | null;
        icon: string | null;
        color: string | null;
        display_order: number;
        is_active: boolean;
        reports_count: number;
        created_at: Date;
        updated_at: Date;
    }>(
        `SELECT * FROM categories WHERE id = @id`,
        { id: { type: sql.Int, value: parseInt(id, 10) } }
    );

    if (!category) {
        throw new NotFoundError('Danh mục');
    }

    res.json({
        success: true,
        data: {
            id: category.id,
            name: category.name,
            nameEn: category.name_en,
            description: category.description,
            icon: category.icon,
            color: category.color,
            displayOrder: category.display_order,
            isActive: category.is_active,
            reportsCount: category.reports_count,
            createdAt: category.created_at,
            updatedAt: category.updated_at,
        },
        meta: {
            timestamp: new Date().toISOString(),
        },
    });
});

/**
 * Create a new category
 * POST /api/categories
 */
export const createCategory = asyncHandler(async (req: Request, res: Response) => {
    const data = req.body as CreateCategoryInput;

    const result = await query<{ id: number }>(
        `
    INSERT INTO categories (name, name_en, description, icon, color, display_order, is_active)
    OUTPUT INSERTED.id
    VALUES (@name, @nameEn, @description, @icon, @color, @displayOrder, @isActive)
    `,
        {
            name: { type: sql.NVarChar(100), value: data.name },
            nameEn: { type: sql.NVarChar(100), value: data.nameEn || null },
            description: { type: sql.NVarChar(500), value: data.description || null },
            icon: { type: sql.NVarChar(50), value: data.icon || null },
            color: { type: sql.NVarChar(20), value: data.color || null },
            displayOrder: { type: sql.Int, value: data.displayOrder || 0 },
            isActive: { type: sql.Bit, value: data.isActive !== false },
        }
    );

    const categoryId = result.recordset[0].id;
    logger.info('Category created', { categoryId, name: data.name });

    // Fetch and return the created category
    const category = await queryOne(
        `SELECT * FROM categories WHERE id = @id`,
        { id: { type: sql.Int, value: categoryId } }
    );

    res.status(201).json({
        success: true,
        data: category,
        meta: {
            timestamp: new Date().toISOString(),
        },
    });
});

/**
 * Update a category
 * PUT /api/categories/:id
 */
export const updateCategory = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const data = req.body as UpdateCategoryInput;

    // Check if exists
    const existing = await queryOne(
        `SELECT id FROM categories WHERE id = @id`,
        { id: { type: sql.Int, value: parseInt(id, 10) } }
    );

    if (!existing) {
        throw new NotFoundError('Danh mục');
    }

    // Build update query
    const updates: string[] = [];
    const params: Record<string, { type: any; value: any }> = {
        id: { type: sql.Int, value: parseInt(id, 10) },
    };

    if (data.name !== undefined) {
        updates.push('name = @name');
        params.name = { type: sql.NVarChar(100), value: data.name };
    }

    if (data.nameEn !== undefined) {
        updates.push('name_en = @nameEn');
        params.nameEn = { type: sql.NVarChar(100), value: data.nameEn };
    }

    if (data.description !== undefined) {
        updates.push('description = @description');
        params.description = { type: sql.NVarChar(500), value: data.description };
    }

    if (data.icon !== undefined) {
        updates.push('icon = @icon');
        params.icon = { type: sql.NVarChar(50), value: data.icon };
    }

    if (data.color !== undefined) {
        updates.push('color = @color');
        params.color = { type: sql.NVarChar(20), value: data.color };
    }

    if (data.displayOrder !== undefined) {
        updates.push('display_order = @displayOrder');
        params.displayOrder = { type: sql.Int, value: data.displayOrder };
    }

    if (data.isActive !== undefined) {
        updates.push('is_active = @isActive');
        params.isActive = { type: sql.Bit, value: data.isActive };
    }

    if (updates.length > 0) {
        await query(
            `UPDATE categories SET ${updates.join(', ')} WHERE id = @id`,
            params
        );
    }

    logger.info('Category updated', { categoryId: id });

    const category = await queryOne(
        `SELECT * FROM categories WHERE id = @id`,
        { id: { type: sql.Int, value: parseInt(id, 10) } }
    );

    res.json({
        success: true,
        data: category,
        meta: {
            timestamp: new Date().toISOString(),
        },
    });
});

/**
 * Delete a category
 * DELETE /api/categories/:id
 */
export const deleteCategory = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;

    // Check if category has reports
    const reportsCount = await queryOne<{ count: number }>(
        `SELECT COUNT(*) as count FROM reports WHERE category_id = @id`,
        { id: { type: sql.Int, value: parseInt(id, 10) } }
    );

    if (reportsCount && reportsCount.count > 0) {
        throw new Error('Không thể xóa danh mục đang có báo cáo. Hãy vô hiệu hóa thay vì xóa.');
    }

    const result = await query(
        `DELETE FROM categories WHERE id = @id`,
        { id: { type: sql.Int, value: parseInt(id, 10) } }
    );

    if (result.rowsAffected[0] === 0) {
        throw new NotFoundError('Danh mục');
    }

    logger.info('Category deleted', { categoryId: id });

    res.json({
        success: true,
        data: { message: 'Danh mục đã được xóa thành công' },
        meta: {
            timestamp: new Date().toISOString(),
        },
    });
});
