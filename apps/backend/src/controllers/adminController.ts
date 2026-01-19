
import { Request, Response } from 'express';
import * as sql from 'mssql';
import { v4 as uuidv4 } from 'uuid';
import { getPool } from '../db/pool';
import { logger } from '../utils/logger';

export const seedData = async (req: Request, res: Response) => {
    try {
        logger.info('Start seeding data...');
        const pool = await getPool();

        // 1. Ensure Organizations exist
        const orgs = [
            { code: 'SOGTVT', name: 'Sở Giao thông Vận tải' },
            { code: 'CTCS', name: 'Công ty Chiếu sáng Công cộng' },
            { code: 'CTMT', name: 'Công ty Môi trường Đô thị' },
            { code: 'TTCN', name: 'Trung tâm Chống ngập' },
            { code: 'EVN', name: 'Điện lực Thành phố' }
        ];

        const dbOrgs: any[] = [];

        for (const org of orgs) {
            const orgReq = new sql.Request(pool);
            orgReq.input('code', sql.NVarChar(50), org.code);
            orgReq.input('name', sql.NVarChar(200), org.name);
            orgReq.input('accessCode', sql.NVarChar(20), org.code + '2024');

            const check = await orgReq.query('SELECT id, code, name FROM organizations WHERE code = @code');

            if (check.recordset.length > 0) {
                dbOrgs.push(check.recordset[0]);
            } else {
                await orgReq.query(`
                    INSERT INTO organizations (name, code, access_code, is_active, created_at, updated_at)
                    VALUES (@name, @code, @accessCode, 1, GETUTCDATE(), GETUTCDATE())
                `);
                const inserted = await orgReq.query('SELECT id, code, name FROM organizations WHERE code = @code');
                dbOrgs.push(inserted.recordset[0]);
            }
        }

        // 2. Ensure Categories Exist
        const categoriesData = [
            { name: 'Hạ tầng giao thông', icon: 'road', color: '#EF4444' },
            { name: 'Chiếu sáng', icon: 'lightbulb', color: '#F59E0B' },
            { name: 'Môi trường', icon: 'trash', color: '#10B981' },
            { name: 'Ngập nước', icon: 'cloud-rain', color: '#3B82F6' },
            { name: 'Điện lực', icon: 'zap', color: '#6366F1' }
        ];

        const dbCategories: any[] = [];

        for (const cat of categoriesData) {
            const catReq = new sql.Request(pool);
            catReq.input('name', sql.NVarChar(100), cat.name);
            catReq.input('icon', sql.NVarChar(50), cat.icon);
            catReq.input('color', sql.NVarChar(20), cat.color);

            const check = await catReq.query('SELECT id, name FROM categories WHERE name = @name');
            if (check.recordset.length > 0) {
                dbCategories.push(check.recordset[0]);
            } else {
                try {
                    await catReq.query(`
                        INSERT INTO categories (name, name_en, icon, color, reports_count, created_at, updated_at)
                        VALUES (@name, null, @icon, @color, 0, GETUTCDATE(), GETUTCDATE())
                     `);
                    const inserted = await catReq.query('SELECT id, name FROM categories WHERE name = @name');
                    dbCategories.push(inserted.recordset[0]);
                } catch (e) {
                    logger.error(`Failed to insert category ${cat.name}`, e);
                }
            }
        }

        if (dbCategories.length === 0) {
            const check = await pool.request().query('SELECT TOP 1 id, name FROM categories');
            if (check.recordset.length > 0) {
                dbCategories.push(check.recordset[0]);
            } else {
                throw new Error('No categories available to create reports.');
            }
        }

        // 3. Ensure Users Exist (Citizen & Admin)
        const passwordHash = '$2b$10$hashedpasswordplaceholder';

        // 3a. Citizen
        const userReq = new sql.Request(pool);
        userReq.input('email', sql.NVarChar(255), 'citizen@seed.com');
        let userId: string;
        const userCheck = await userReq.query('SELECT id FROM users WHERE email = @email');

        if (userCheck.recordset.length > 0) {
            userId = userCheck.recordset[0].id;
        } else {
            userId = uuidv4();
            userReq.input('userId', sql.UniqueIdentifier, userId);
            userReq.input('fullName', sql.NVarChar(100), 'Nguyễn Văn A');
            userReq.input('password', sql.NVarChar(255), passwordHash);
            await userReq.query(`
                INSERT INTO users (id, email, full_name, password_hash, role, is_active, created_at, updated_at)
                VALUES (@userId, @email, @fullName, @password, 'citizen', 1, GETUTCDATE(), GETUTCDATE())
            `);
        }

        // 3b. Admin
        const adminReq = new sql.Request(pool);
        adminReq.input('email', sql.NVarChar(255), 'admin@citizenfix.com');
        const adminCheck = await adminReq.query('SELECT id FROM users WHERE email = @email');
        if (adminCheck.recordset.length === 0) {
            const adminId = uuidv4();
            adminReq.input('userId', sql.UniqueIdentifier, adminId);
            adminReq.input('fullName', sql.NVarChar(100), 'System Administrator');
            adminReq.input('password', sql.NVarChar(255), passwordHash);
            await adminReq.query(`
                INSERT INTO users (id, email, full_name, password_hash, role, is_active, created_at, updated_at)
                VALUES (@userId, @email, @fullName, @password, 'admin', 1, GETUTCDATE(), GETUTCDATE())
            `);
        }

        // 4. Generate Reports
        const districtNames = ['Quận 1', 'Quận 3', 'Quận 5', 'TP. Thủ Đức', 'Bình Thạnh'];
        const streetNames = ['Nguyễn Huệ', 'Lê Lợi', 'Pasteur', 'Nam Kỳ Khởi Nghĩa', 'Võ Văn Kiệt'];

        logger.info(`Generating reports using ${dbCategories.length} categories and ${dbOrgs.length} orgs...`);

        for (let i = 0; i < 50; i++) {
            const org = dbOrgs[i % dbOrgs.length];
            const cat = dbCategories[i % dbCategories.length];
            const district = districtNames[i % districtNames.length];
            const street = streetNames[i % streetNames.length];
            const rand = Math.random();

            let status = 'pending';
            if (rand > 0.2) status = 'confirmed';
            if (rand > 0.5) status = 'in_progress';
            if (rand > 0.8) status = 'resolved';

            const reportId = uuidv4();
            const reportReq = new sql.Request(pool);

            reportReq.input('id', sql.UniqueIdentifier, reportId);
            reportReq.input('title', sql.NVarChar(200), `Sự cố ${cat.name} tại ${street} #${Date.now().toString().slice(-4)}`);
            reportReq.input('desc', sql.NVarChar(2000), `Báo cáo: Phát hiện sự cố ${cat.name} cần xử lý gấp. Tình trạng đang có nguy cơ gây mất an toàn.`);
            reportReq.input('address', sql.NVarChar(500), `${Math.floor(Math.random() * 200)} ${street}, ${district}, TP.HCM`);
            reportReq.input('lat', sql.Float, 10.7 + (Math.random() * 0.1 - 0.05));
            reportReq.input('lng', sql.Float, 106.6 + (Math.random() * 0.1 - 0.05));
            reportReq.input('status', sql.NVarChar(50), status);
            reportReq.input('priority', sql.NVarChar(20), rand > 0.8 ? 'critical' : 'medium');
            reportReq.input('userId', sql.UniqueIdentifier, userId);
            reportReq.input('orgId', sql.Int, status !== 'pending' ? org.id : null);
            reportReq.input('categoryId', sql.Int, cat.id);
            reportReq.input('city', sql.NVarChar(100), 'TP.HCM');
            reportReq.input('source', sql.NVarChar(50), 'web');
            reportReq.input('isAnonymous', sql.Bit, false);
            reportReq.input('isPublic', sql.Bit, true);
            reportReq.input('viewCount', sql.Int, 0);
            reportReq.input('upvoteCount', sql.Int, 0);
            reportReq.input('district', sql.NVarChar(100), district);
            reportReq.input('ward', sql.NVarChar(100), 'Phường 1');

            await reportReq.query(`
                INSERT INTO reports (
                    id, title, description, category_id,
                    address, latitude, longitude, city,
                    status, priority, user_id, assigned_to_org, assigned_at,
                    source, is_anonymous, is_public, view_count, upvote_count, district, ward,
                    created_at, updated_at
                ) VALUES (
                    @id, @title, @desc, @categoryId,
                    @address, @lat, @lng, @city,
                    @status, @priority, @userId, @orgId, ${status !== 'pending' ? 'GETUTCDATE()' : 'NULL'},
                    @source, @isAnonymous, @isPublic, @viewCount, @upvoteCount, @district, @ward,
                    GETUTCDATE(), GETUTCDATE()
                )
            `);
        }

        logger.info('Seeding completed successfully');
        res.json({ success: true, message: 'Đã tạo thành công 50 báo cáo và dữ liệu mẫu (Admin + Org + User)!' });

    } catch (error: any) {
        logger.error('Seed error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// =============================================================================
// USER MANAGEMENT
// =============================================================================

/**
 * Get all users with pagination
 * GET /api/admin/users
 */
export const getUsers = async (req: Request, res: Response) => {
    try {
        const pool = await getPool();
        const { page = 1, limit = 20, role, search } = req.query;

        const offset = (Number(page) - 1) * Number(limit);

        let whereClause = '1=1';
        const request = new sql.Request(pool);

        if (role) {
            whereClause += ' AND u.role = @role';
            request.input('role', sql.NVarChar(20), role);
        }

        if (search) {
            whereClause += ' AND (u.full_name LIKE @search OR u.email LIKE @search)';
            request.input('search', sql.NVarChar(200), `%${search}%`);
        }

        request.input('offset', sql.Int, offset);
        request.input('limit', sql.Int, Number(limit));

        // Get total count
        const countReq = new sql.Request(pool);
        if (role) countReq.input('role', sql.NVarChar(20), role);
        if (search) countReq.input('search', sql.NVarChar(200), `%${search}%`);
        const countResult = await countReq.query(`SELECT COUNT(*) as total FROM users u WHERE ${whereClause}`);
        const total = countResult.recordset[0].total;

        // Get users with organization info
        const result = await request.query(`
            SELECT 
                u.id, u.email, u.full_name, u.phone, u.role, 
                u.organization_code, u.is_active, u.is_verified,
                u.created_at, u.updated_at,
                o.name as organization_name
            FROM users u
            LEFT JOIN organizations o ON u.organization_code = o.code
            WHERE ${whereClause}
            ORDER BY u.created_at DESC
            OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
        `);

        res.json({
            success: true,
            data: result.recordset.map(u => ({
                id: u.id,
                email: u.email,
                fullName: u.full_name,
                phone: u.phone,
                role: u.role,
                organizationCode: u.organization_code,
                organizationName: u.organization_name,
                isActive: u.is_active,
                isVerified: u.is_verified,
                createdAt: u.created_at,
                updatedAt: u.updated_at
            })),
            pagination: {
                page: Number(page),
                limit: Number(limit),
                total,
                totalPages: Math.ceil(total / Number(limit))
            }
        });
    } catch (error: any) {
        logger.error('Get users error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * Create a new user
 * POST /api/admin/users
 */
export const createUser = async (req: Request, res: Response) => {
    try {
        const pool = await getPool();
        const { email, fullName, phone, role, organizationCode } = req.body;

        if (!email || !fullName || !role) {
            return res.status(400).json({ success: false, message: 'Email, tên và vai trò là bắt buộc' });
        }

        // Check if email exists
        const checkReq = new sql.Request(pool);
        checkReq.input('email', sql.NVarChar(255), email);
        const exists = await checkReq.query('SELECT id FROM users WHERE email = @email');

        if (exists.recordset.length > 0) {
            return res.status(400).json({ success: false, message: 'Email đã tồn tại' });
        }

        const userId = uuidv4();
        const passwordHash = '$2b$10$defaultpasswordhash123456';

        const insertReq = new sql.Request(pool);
        insertReq.input('id', sql.UniqueIdentifier, userId);
        insertReq.input('email', sql.NVarChar(255), email);
        insertReq.input('passwordHash', sql.NVarChar(255), passwordHash);
        insertReq.input('fullName', sql.NVarChar(100), fullName);
        insertReq.input('phone', sql.NVarChar(20), phone || null);
        insertReq.input('role', sql.NVarChar(20), role);
        insertReq.input('organizationCode', sql.NVarChar(50), organizationCode || null);

        await insertReq.query(`
            INSERT INTO users (id, email, password_hash, full_name, phone, role, organization_code, is_active, is_verified, created_at, updated_at)
            VALUES (@id, @email, @passwordHash, @fullName, @phone, @role, @organizationCode, 1, 0, GETUTCDATE(), GETUTCDATE())
        `);

        logger.info('User created', { userId, email });

        res.status(201).json({
            success: true,
            data: { id: userId, email, fullName, role },
            message: 'Tạo người dùng thành công'
        });
    } catch (error: any) {
        logger.error('Create user error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * Update a user
 * PUT /api/admin/users/:id
 */
export const updateUser = async (req: Request, res: Response) => {
    try {
        const pool = await getPool();
        const { id } = req.params;
        const { fullName, phone, role, organizationCode, isActive } = req.body;

        const updates: string[] = [];
        const updateReq = new sql.Request(pool);
        updateReq.input('id', sql.UniqueIdentifier, id);

        if (fullName !== undefined) {
            updates.push('full_name = @fullName');
            updateReq.input('fullName', sql.NVarChar(100), fullName);
        }
        if (phone !== undefined) {
            updates.push('phone = @phone');
            updateReq.input('phone', sql.NVarChar(20), phone);
        }
        if (role !== undefined) {
            updates.push('role = @role');
            updateReq.input('role', sql.NVarChar(20), role);
        }
        if (organizationCode !== undefined) {
            updates.push('organization_code = @organizationCode');
            updateReq.input('organizationCode', sql.NVarChar(50), organizationCode);
        }
        if (isActive !== undefined) {
            updates.push('is_active = @isActive');
            updateReq.input('isActive', sql.Bit, isActive ? 1 : 0);
        }

        if (updates.length === 0) {
            return res.status(400).json({ success: false, message: 'Không có dữ liệu để cập nhật' });
        }

        updates.push('updated_at = GETUTCDATE()');

        const result = await updateReq.query(`UPDATE users SET ${updates.join(', ')} WHERE id = @id`);

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
        }

        logger.info('User updated', { userId: id });
        res.json({ success: true, message: 'Cập nhật thành công' });
    } catch (error: any) {
        logger.error('Update user error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * Delete a user
 * DELETE /api/admin/users/:id
 */
export const deleteUser = async (req: Request, res: Response) => {
    try {
        const pool = await getPool();
        const { id } = req.params;

        const deleteReq = new sql.Request(pool);
        deleteReq.input('id', sql.UniqueIdentifier, id);

        const result = await deleteReq.query('DELETE FROM users WHERE id = @id');

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
        }

        logger.info('User deleted', { userId: id });
        res.json({ success: true, message: 'Xóa người dùng thành công' });
    } catch (error: any) {
        logger.error('Delete user error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

/**
 * Assign reports to an organization for testing
 * POST /api/admin/assign-reports
 */
export const assignReportsToOrg = async (req: Request, res: Response) => {
    try {
        const pool = await getPool();
        const { organizationCode, count = 10 } = req.body;

        if (!organizationCode) {
            return res.status(400).json({ success: false, message: 'Organization code is required' });
        }

        // Get organization ID
        const orgReq = new sql.Request(pool);
        orgReq.input('code', sql.NVarChar(50), organizationCode);
        const orgResult = await orgReq.query('SELECT id FROM organizations WHERE code = @code');

        if (orgResult.recordset.length === 0) {
            return res.status(404).json({ success: false, message: 'Organization not found' });
        }

        const orgId = orgResult.recordset[0].id;

        // Assign reports
        const updateReq = new sql.Request(pool);
        updateReq.input('orgId', sql.Int, orgId);
        updateReq.input('count', sql.Int, Number(count));

        const result = await updateReq.query(`
            UPDATE TOP (@count) reports 
            SET assigned_to_org = @orgId,
                assigned_at = GETUTCDATE(),
                status = CASE 
                    WHEN status = 'pending' THEN 'confirmed'
                    ELSE status
                END,
                updated_at = GETUTCDATE()
            WHERE assigned_to_org IS NULL OR assigned_to_org != @orgId
        `);

        logger.info(`Assigned ${result.rowsAffected[0]} reports to ${organizationCode}`);
        res.json({
            success: true,
            message: `Đã gán ${result.rowsAffected[0]} báo cáo cho ${organizationCode}`,
            assigned: result.rowsAffected[0]
        });
    } catch (error: any) {
        logger.error('Assign reports error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};
