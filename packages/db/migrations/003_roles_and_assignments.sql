/******************************************************************************
 * CitizenFix - Migration 003: Advanced Role System
 * 
 * Adds organization_code for Agency login and assignments table
 * for task delegation workflow.
 *****************************************************************************/

-- ============================================================================
-- ADD ORGANIZATION CODE TO USERS
-- ============================================================================
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('users') AND name = 'organization_code')
BEGIN
    ALTER TABLE users ADD organization_code NVARCHAR(50) NULL;
    CREATE INDEX IX_users_organization_code ON users(organization_code);
    PRINT 'Added column: users.organization_code';
END
GO

-- ============================================================================
-- ORGANIZATIONS TABLE (For Agency Management)
-- ============================================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'organizations')
BEGIN
    CREATE TABLE organizations (
        id                  INT IDENTITY(1,1) PRIMARY KEY,
        code                NVARCHAR(50) NOT NULL UNIQUE,
        name                NVARCHAR(200) NOT NULL,
        description         NVARCHAR(500) NULL,
        contact_email       NVARCHAR(255) NULL,
        contact_phone       NVARCHAR(20) NULL,
        address             NVARCHAR(500) NULL,
        logo_url            NVARCHAR(500) NULL,
        is_active           BIT NOT NULL DEFAULT 1,
        created_at          DATETIME2 NOT NULL DEFAULT GETDATE(),
        updated_at          DATETIME2 NOT NULL DEFAULT GETDATE()
    );
    
    -- Insert default organizations
    INSERT INTO organizations (code, name, description) VALUES
    ('SOGTVT', N'Sở Giao thông Vận tải', N'Quản lý hạ tầng giao thông'),
    ('CTCS', N'Công ty Chiếu sáng Công cộng', N'Bảo trì hệ thống đèn đường'),
    ('CTMT', N'Công ty Môi trường Đô thị', N'Thu gom và xử lý rác thải'),
    ('CTCX', N'Công ty Cây xanh', N'Quản lý cây xanh đô thị'),
    ('TTCN', N'Trung tâm Chống ngập', N'Xử lý ngập úng và thoát nước'),
    ('PCCC', N'Cảnh sát PCCC', N'Phòng cháy chữa cháy');
    
    PRINT 'Created table: organizations';
END
GO

-- ============================================================================
-- ASSIGNMENTS TABLE (Task Delegation)
-- ============================================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'assignments')
BEGIN
    CREATE TABLE assignments (
        id                  UNIQUEIDENTIFIER NOT NULL DEFAULT NEWSEQUENTIALID() PRIMARY KEY,
        report_id           UNIQUEIDENTIFIER NOT NULL,
        organization_id     INT NOT NULL,
        assigned_by         UNIQUEIDENTIFIER NOT NULL,
        assigned_to_user    UNIQUEIDENTIFIER NULL,
        
        -- Status
        status              NVARCHAR(30) NOT NULL DEFAULT 'pending'
                            CONSTRAINT CK_assignments_status CHECK (status IN (
                                'pending', 'accepted', 'in_progress', 'completed', 'rejected'
                            )),
        
        -- Priority & Deadline
        priority            NVARCHAR(20) NOT NULL DEFAULT 'medium',
        deadline            DATETIME2 NULL,
        
        -- Notes
        admin_notes         NVARCHAR(MAX) NULL,
        agency_notes        NVARCHAR(MAX) NULL,
        completion_notes    NVARCHAR(MAX) NULL,
        
        -- Timestamps
        created_at          DATETIME2 NOT NULL DEFAULT GETDATE(),
        accepted_at         DATETIME2 NULL,
        completed_at        DATETIME2 NULL,
        updated_at          DATETIME2 NOT NULL DEFAULT GETDATE(),
        
        -- Foreign Keys
        CONSTRAINT FK_assignments_report FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE,
        CONSTRAINT FK_assignments_organization FOREIGN KEY (organization_id) REFERENCES organizations(id),
        CONSTRAINT FK_assignments_assigned_by FOREIGN KEY (assigned_by) REFERENCES users(id),
        CONSTRAINT FK_assignments_assigned_to FOREIGN KEY (assigned_to_user) REFERENCES users(id)
    );
    
    CREATE INDEX IX_assignments_report_id ON assignments(report_id);
    CREATE INDEX IX_assignments_organization_id ON assignments(organization_id);
    CREATE INDEX IX_assignments_status ON assignments(status);
    CREATE INDEX IX_assignments_created_at ON assignments(created_at DESC);
    
    PRINT 'Created table: assignments';
END
GO

-- ============================================================================
-- STAFF MEMBERS TABLE (For Agency Internal Delegation)
-- ============================================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'staff_tasks')
BEGIN
    CREATE TABLE staff_tasks (
        id                  UNIQUEIDENTIFIER NOT NULL DEFAULT NEWSEQUENTIALID() PRIMARY KEY,
        assignment_id       UNIQUEIDENTIFIER NOT NULL,
        staff_user_id       UNIQUEIDENTIFIER NOT NULL,
        
        task_title          NVARCHAR(200) NOT NULL,
        task_description    NVARCHAR(MAX) NULL,
        
        status              NVARCHAR(30) NOT NULL DEFAULT 'assigned'
                            CONSTRAINT CK_staff_tasks_status CHECK (status IN (
                                'assigned', 'in_progress', 'completed', 'blocked'
                            )),
        
        progress_percent    INT NOT NULL DEFAULT 0,
        
        started_at          DATETIME2 NULL,
        completed_at        DATETIME2 NULL,
        created_at          DATETIME2 NOT NULL DEFAULT GETDATE(),
        updated_at          DATETIME2 NOT NULL DEFAULT GETDATE(),
        
        CONSTRAINT FK_staff_tasks_assignment FOREIGN KEY (assignment_id) REFERENCES assignments(id) ON DELETE CASCADE,
        CONSTRAINT FK_staff_tasks_staff FOREIGN KEY (staff_user_id) REFERENCES users(id)
    );
    
    PRINT 'Created table: staff_tasks';
END
GO

-- ============================================================================
-- TASK UPDATES TABLE (Progress Tracking)
-- ============================================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'task_updates')
BEGIN
    CREATE TABLE task_updates (
        id                  UNIQUEIDENTIFIER NOT NULL DEFAULT NEWSEQUENTIALID() PRIMARY KEY,
        assignment_id       UNIQUEIDENTIFIER NULL,
        staff_task_id       UNIQUEIDENTIFIER NULL,
        user_id             UNIQUEIDENTIFIER NOT NULL,
        
        update_type         NVARCHAR(50) NOT NULL, -- 'status_change', 'note', 'photo', 'progress'
        old_status          NVARCHAR(30) NULL,
        new_status          NVARCHAR(30) NULL,
        content             NVARCHAR(MAX) NULL,
        photo_url           NVARCHAR(500) NULL,
        
        created_at          DATETIME2 NOT NULL DEFAULT GETDATE(),
        
        CONSTRAINT FK_task_updates_assignment FOREIGN KEY (assignment_id) REFERENCES assignments(id) ON DELETE CASCADE,
        CONSTRAINT FK_task_updates_staff_task FOREIGN KEY (staff_task_id) REFERENCES staff_tasks(id),
        CONSTRAINT FK_task_updates_user FOREIGN KEY (user_id) REFERENCES users(id)
    );
    
    PRINT 'Created table: task_updates';
END
GO

-- ============================================================================
-- UPDATE USERS TABLE: Add department field
-- ============================================================================
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('users') AND name = 'department')
BEGIN
    ALTER TABLE users ADD department NVARCHAR(100) NULL;
    PRINT 'Added column: users.department';
END
GO

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('users') AND name = 'position')
BEGIN
    ALTER TABLE users ADD position NVARCHAR(100) NULL;
    PRINT 'Added column: users.position';
END
GO

-- ============================================================================
-- INSERT SUPER ADMIN USER (Code: 211206)
-- ============================================================================
IF NOT EXISTS (SELECT * FROM users WHERE organization_code = '211206')
BEGIN
    INSERT INTO users (email, password_hash, full_name, role, organization_code, is_active, is_verified) 
    VALUES (
        'superadmin@citizenfix.vn',
        '$2b$12$LQv3c1yqBWVHxkd0LHAkCOaCh1mS0JDz5O5V.kzWvzFzxvT.Xq2Gy', -- Admin@123
        N'Super Administrator',
        'admin',
        '211206',
        1,
        1
    );
    PRINT 'Inserted Super Admin user with code 211206';
END
GO

-- ============================================================================
-- RECORD MIGRATION
-- ============================================================================
IF NOT EXISTS (SELECT * FROM __migrations WHERE migration_name = '003_roles_and_assignments')
BEGIN
    INSERT INTO __migrations (migration_name, checksum) 
    VALUES ('003_roles_and_assignments', 'roles-v1');
    PRINT 'Migration 003_roles_and_assignments recorded';
END
GO

PRINT '========================================';
PRINT 'Migration 003 completed successfully!';
PRINT '========================================';
GO
