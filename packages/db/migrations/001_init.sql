/******************************************************************************
 * CitizenFix Database Migration - Initial Schema
 * 
 * Version: 001
 * Description: Creates the complete database schema for CitizenFix platform
 * 
 * Tables:
 *   - users: User accounts and authentication
 *   - categories: Report categories/types
 *   - reports: Infrastructure issue reports
 *   - photos: Report attachments
 *   - comments: Report comments and updates
 *   - audit_logs: Change tracking
 *   - __migrations: Migration history tracking
 * 
 * Author: CitizenFix Team
 * Created: 2026-01-01
 *****************************************************************************/

-- ============================================================================
-- MIGRATION HISTORY TABLE (for tracking applied migrations)
-- ============================================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = '__migrations')
BEGIN
    CREATE TABLE __migrations (
        id              INT IDENTITY(1,1) PRIMARY KEY,
        migration_name  NVARCHAR(255) NOT NULL UNIQUE,
        executed_at     DATETIME2 NOT NULL DEFAULT GETDATE(),
        checksum        NVARCHAR(64) NULL,
        execution_time  INT NULL -- milliseconds
    );
    PRINT 'Created table: __migrations';
END
GO

-- ============================================================================
-- USERS TABLE
-- Stores all user accounts including citizens, staff, and administrators
-- ============================================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'users')
BEGIN
    CREATE TABLE users (
        -- Primary Key
        id                  UNIQUEIDENTIFIER NOT NULL DEFAULT NEWSEQUENTIALID() PRIMARY KEY,
        
        -- Authentication
        email               NVARCHAR(255) NOT NULL,
        password_hash       NVARCHAR(255) NOT NULL,
        
        -- Profile Information
        full_name           NVARCHAR(100) NOT NULL,
        phone               NVARCHAR(20) NULL,
        avatar_url          NVARCHAR(500) NULL,
        
        -- Role & Permissions
        -- citizen: Regular user who reports issues
        -- staff: Government staff who handles reports
        -- admin: System administrator
        role                NVARCHAR(20) NOT NULL DEFAULT 'citizen'
                            CONSTRAINT CK_users_role CHECK (role IN ('citizen', 'staff', 'admin')),
        
        -- Account Status
        is_active           BIT NOT NULL DEFAULT 1,
        is_verified         BIT NOT NULL DEFAULT 0,
        verification_token  NVARCHAR(255) NULL,
        
        -- Password Reset
        reset_token         NVARCHAR(255) NULL,
        reset_token_expires DATETIME2 NULL,
        
        -- Refresh Token for JWT
        refresh_token       NVARCHAR(500) NULL,
        refresh_token_expires DATETIME2 NULL,
        
        -- Statistics
        reports_count       INT NOT NULL DEFAULT 0,
        resolved_count      INT NOT NULL DEFAULT 0,
        
        -- Timestamps
        last_login_at       DATETIME2 NULL,
        created_at          DATETIME2 NOT NULL DEFAULT GETDATE(),
        updated_at          DATETIME2 NOT NULL DEFAULT GETDATE(),
        
        -- Constraints
        CONSTRAINT UQ_users_email UNIQUE (email)
    );
    
    -- Indexes for users table
    CREATE INDEX IX_users_email ON users(email);
    CREATE INDEX IX_users_role ON users(role);
    CREATE INDEX IX_users_is_active ON users(is_active);
    CREATE INDEX IX_users_created_at ON users(created_at DESC);
    
    PRINT 'Created table: users';
END
GO

-- ============================================================================
-- CATEGORIES TABLE
-- Categories for classifying different types of infrastructure issues
-- ============================================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'categories')
BEGIN
    CREATE TABLE categories (
        -- Primary Key
        id                  INT IDENTITY(1,1) PRIMARY KEY,
        
        -- Category Information
        name                NVARCHAR(100) NOT NULL,
        name_en             NVARCHAR(100) NULL, -- English name for i18n
        description         NVARCHAR(500) NULL,
        
        -- Display Properties
        icon                NVARCHAR(50) NULL,  -- Icon class name (e.g., 'road', 'light', 'water')
        color               NVARCHAR(20) NULL,  -- Hex color code (e.g., '#FF5722')
        display_order       INT NOT NULL DEFAULT 0,
        
        -- Status
        is_active           BIT NOT NULL DEFAULT 1,
        
        -- Statistics
        reports_count       INT NOT NULL DEFAULT 0,
        
        -- Timestamps
        created_at          DATETIME2 NOT NULL DEFAULT GETDATE(),
        updated_at          DATETIME2 NOT NULL DEFAULT GETDATE()
    );
    
    -- Index for categories
    CREATE INDEX IX_categories_is_active ON categories(is_active);
    CREATE INDEX IX_categories_display_order ON categories(display_order);
    
    PRINT 'Created table: categories';
END
GO

-- ============================================================================
-- REPORTS TABLE
-- Main table for storing infrastructure issue reports from citizens
-- ============================================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'reports')
BEGIN
    CREATE TABLE reports (
        -- Primary Key
        id                  UNIQUEIDENTIFIER NOT NULL DEFAULT NEWSEQUENTIALID() PRIMARY KEY,
        
        -- Report Number (human-readable, auto-generated)
        report_number       NVARCHAR(20) NOT NULL,
        
        -- Content
        title               NVARCHAR(200) NOT NULL,
        description         NVARCHAR(MAX) NOT NULL,
        
        -- Classification
        category_id         INT NOT NULL,
        
        -- Reporter (can be null for anonymous reports)
        user_id             UNIQUEIDENTIFIER NULL,
        reporter_name       NVARCHAR(100) NULL, -- For anonymous reports
        reporter_phone      NVARCHAR(20) NULL,
        reporter_email      NVARCHAR(255) NULL,
        
        -- Location
        latitude            DECIMAL(10, 8) NULL,
        longitude           DECIMAL(11, 8) NULL,
        address             NVARCHAR(500) NULL,
        ward                NVARCHAR(100) NULL,  -- Phường/Xã
        district            NVARCHAR(100) NULL,  -- Quận/Huyện
        city                NVARCHAR(100) NULL,  -- Thành phố/Tỉnh
        
        -- Status Tracking
        -- pending: New report, awaiting review
        -- confirmed: Verified as valid issue
        -- in_progress: Being worked on
        -- resolved: Issue has been fixed
        -- rejected: Invalid or duplicate report
        -- closed: Administratively closed
        status              NVARCHAR(20) NOT NULL DEFAULT 'pending'
                            CONSTRAINT CK_reports_status CHECK (status IN (
                                'pending', 'confirmed', 'in_progress', 
                                'resolved', 'rejected', 'closed'
                            )),
        
        -- Priority Level
        -- low: Minor inconvenience
        -- medium: Moderate impact
        -- high: Significant impact
        -- critical: Safety hazard, urgent
        priority            NVARCHAR(20) NOT NULL DEFAULT 'medium'
                            CONSTRAINT CK_reports_priority CHECK (priority IN (
                                'low', 'medium', 'high', 'critical'
                            )),
        
        -- Assignment
        assigned_to         UNIQUEIDENTIFIER NULL, -- Staff user ID
        assigned_at         DATETIME2 NULL,
        department          NVARCHAR(100) NULL,   -- Responsible department
        
        -- Resolution
        resolution_notes    NVARCHAR(MAX) NULL,
        resolved_at         DATETIME2 NULL,
        resolved_by         UNIQUEIDENTIFIER NULL,
        
        -- Metadata
        is_anonymous        BIT NOT NULL DEFAULT 0,
        is_public           BIT NOT NULL DEFAULT 1,  -- Show on public map
        view_count          INT NOT NULL DEFAULT 0,
        upvote_count        INT NOT NULL DEFAULT 0,
        
        -- Source (where the report came from)
        source              NVARCHAR(50) NOT NULL DEFAULT 'web'
                            CONSTRAINT CK_reports_source CHECK (source IN (
                                'web', 'mobile', 'api', 'phone', 'email', 'walk-in'
                            )),
        
        -- Timestamps
        created_at          DATETIME2 NOT NULL DEFAULT GETDATE(),
        updated_at          DATETIME2 NOT NULL DEFAULT GETDATE(),
        
        -- Foreign Keys
        CONSTRAINT FK_reports_category FOREIGN KEY (category_id) 
            REFERENCES categories(id),
        CONSTRAINT FK_reports_user FOREIGN KEY (user_id) 
            REFERENCES users(id) ON DELETE SET NULL,
        CONSTRAINT FK_reports_assigned_to FOREIGN KEY (assigned_to) 
            REFERENCES users(id),
        CONSTRAINT FK_reports_resolved_by FOREIGN KEY (resolved_by) 
            REFERENCES users(id)
    );
    
    -- Indexes for reports table
    CREATE UNIQUE INDEX IX_reports_report_number ON reports(report_number);
    CREATE INDEX IX_reports_category_id ON reports(category_id);
    CREATE INDEX IX_reports_user_id ON reports(user_id);
    CREATE INDEX IX_reports_status ON reports(status);
    CREATE INDEX IX_reports_priority ON reports(priority);
    CREATE INDEX IX_reports_assigned_to ON reports(assigned_to);
    CREATE INDEX IX_reports_created_at ON reports(created_at DESC);
    CREATE INDEX IX_reports_location ON reports(city, district, ward);
    
    -- Composite indexes for common queries
    CREATE INDEX IX_reports_status_priority ON reports(status, priority);
    CREATE INDEX IX_reports_status_created ON reports(status, created_at DESC);
    
    -- Spatial index hint (for future geo queries)
    -- Note: For actual spatial queries, consider using geography type
    
    PRINT 'Created table: reports';
END
GO

-- ============================================================================
-- PHOTOS TABLE
-- Stores metadata for uploaded photos attached to reports
-- ============================================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'photos')
BEGIN
    CREATE TABLE photos (
        -- Primary Key
        id                  UNIQUEIDENTIFIER NOT NULL DEFAULT NEWSEQUENTIALID() PRIMARY KEY,
        
        -- Relationship
        report_id           UNIQUEIDENTIFIER NOT NULL,
        
        -- File Information
        file_path           NVARCHAR(500) NOT NULL,  -- Relative path from uploads folder
        file_name           NVARCHAR(255) NOT NULL,  -- Generated unique filename
        original_name       NVARCHAR(255) NOT NULL,  -- Original uploaded filename
        
        -- File Metadata
        file_size           BIGINT NOT NULL,         -- Size in bytes
        mime_type           NVARCHAR(100) NOT NULL,
        width               INT NULL,                -- Image width in pixels
        height              INT NULL,                -- Image height in pixels
        
        -- Thumbnail (optional, for optimized loading)
        thumbnail_path      NVARCHAR(500) NULL,
        
        -- Display
        display_order       INT NOT NULL DEFAULT 0,
        caption             NVARCHAR(500) NULL,
        is_primary          BIT NOT NULL DEFAULT 0,  -- Main display image
        
        -- Status
        is_processed        BIT NOT NULL DEFAULT 0,  -- Has been processed/resized
        
        -- Timestamps
        uploaded_at         DATETIME2 NOT NULL DEFAULT GETDATE(),
        
        -- Foreign Key
        CONSTRAINT FK_photos_report FOREIGN KEY (report_id) 
            REFERENCES reports(id) ON DELETE CASCADE
    );
    
    -- Indexes for photos table
    CREATE INDEX IX_photos_report_id ON photos(report_id);
    CREATE INDEX IX_photos_is_primary ON photos(is_primary);
    CREATE INDEX IX_photos_uploaded_at ON photos(uploaded_at DESC);
    
    PRINT 'Created table: photos';
END
GO

-- ============================================================================
-- COMMENTS TABLE
-- Comments and status updates on reports
-- ============================================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'comments')
BEGIN
    CREATE TABLE comments (
        -- Primary Key
        id                  UNIQUEIDENTIFIER NOT NULL DEFAULT NEWSEQUENTIALID() PRIMARY KEY,
        
        -- Relationships
        report_id           UNIQUEIDENTIFIER NOT NULL,
        user_id             UNIQUEIDENTIFIER NOT NULL,
        
        -- Content
        content             NVARCHAR(MAX) NOT NULL,
        
        -- Type
        -- comment: Regular comment from citizen or staff
        -- status_update: Official status change notification
        -- internal: Internal note (only visible to staff)
        comment_type        NVARCHAR(20) NOT NULL DEFAULT 'comment'
                            CONSTRAINT CK_comments_type CHECK (comment_type IN (
                                'comment', 'status_update', 'internal'
                            )),
        
        -- Flags
        is_official         BIT NOT NULL DEFAULT 0,   -- From official source
        is_edited           BIT NOT NULL DEFAULT 0,
        is_deleted          BIT NOT NULL DEFAULT 0,   -- Soft delete
        
        -- For status_update type
        old_status          NVARCHAR(20) NULL,
        new_status          NVARCHAR(20) NULL,
        
        -- Timestamps
        created_at          DATETIME2 NOT NULL DEFAULT GETDATE(),
        updated_at          DATETIME2 NOT NULL DEFAULT GETDATE(),
        
        -- Foreign Keys
        CONSTRAINT FK_comments_report FOREIGN KEY (report_id) 
            REFERENCES reports(id) ON DELETE CASCADE,
        CONSTRAINT FK_comments_user FOREIGN KEY (user_id) 
            REFERENCES users(id) ON DELETE NO ACTION
    );
    
    -- Indexes for comments table
    CREATE INDEX IX_comments_report_id ON comments(report_id);
    CREATE INDEX IX_comments_user_id ON comments(user_id);
    CREATE INDEX IX_comments_created_at ON comments(created_at DESC);
    CREATE INDEX IX_comments_type ON comments(comment_type);
    
    PRINT 'Created table: comments';
END
GO

-- ============================================================================
-- AUDIT_LOGS TABLE
-- Tracks all changes to important records for transparency
-- ============================================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'audit_logs')
BEGIN
    CREATE TABLE audit_logs (
        -- Primary Key
        id                  BIGINT IDENTITY(1,1) PRIMARY KEY,
        
        -- Reference
        table_name          NVARCHAR(100) NOT NULL,
        record_id           NVARCHAR(100) NOT NULL,  -- VARCHAR to support different ID types
        
        -- Action
        action              NVARCHAR(20) NOT NULL
                            CONSTRAINT CK_audit_action CHECK (action IN (
                                'INSERT', 'UPDATE', 'DELETE'
                            )),
        
        -- Change Data (JSON format)
        old_values          NVARCHAR(MAX) NULL,      -- Previous values (for UPDATE/DELETE)
        new_values          NVARCHAR(MAX) NULL,      -- New values (for INSERT/UPDATE)
        changed_fields      NVARCHAR(MAX) NULL,      -- List of changed field names
        
        -- Actor
        user_id             UNIQUEIDENTIFIER NULL,
        user_email          NVARCHAR(255) NULL,
        ip_address          NVARCHAR(50) NULL,
        user_agent          NVARCHAR(500) NULL,
        
        -- Context
        request_id          NVARCHAR(100) NULL,      -- For request tracing
        
        -- Timestamp
        created_at          DATETIME2 NOT NULL DEFAULT GETDATE(),
        
        -- Foreign Key (optional, may reference deleted users)
        CONSTRAINT FK_audit_user FOREIGN KEY (user_id) 
            REFERENCES users(id) ON DELETE SET NULL
    );
    
    -- Indexes for audit_logs table
    CREATE INDEX IX_audit_table_record ON audit_logs(table_name, record_id);
    CREATE INDEX IX_audit_user_id ON audit_logs(user_id);
    CREATE INDEX IX_audit_created_at ON audit_logs(created_at DESC);
    CREATE INDEX IX_audit_action ON audit_logs(action);
    
    PRINT 'Created table: audit_logs';
END
GO

-- ============================================================================
-- UPVOTES TABLE (Many-to-Many: Users can upvote reports)
-- ============================================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'upvotes')
BEGIN
    CREATE TABLE upvotes (
        -- Composite Primary Key
        user_id             UNIQUEIDENTIFIER NOT NULL,
        report_id           UNIQUEIDENTIFIER NOT NULL,
        
        -- Timestamp
        created_at          DATETIME2 NOT NULL DEFAULT GETDATE(),
        
        -- Constraints
        PRIMARY KEY (user_id, report_id),
        
        CONSTRAINT FK_upvotes_user FOREIGN KEY (user_id) 
            REFERENCES users(id) ON DELETE CASCADE,
        CONSTRAINT FK_upvotes_report FOREIGN KEY (report_id) 
            REFERENCES reports(id) ON DELETE CASCADE
    );
    
    PRINT 'Created table: upvotes';
END
GO

-- ============================================================================
-- NOTIFICATIONS TABLE (Optional - for future use)
-- ============================================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'notifications')
BEGIN
    CREATE TABLE notifications (
        -- Primary Key
        id                  UNIQUEIDENTIFIER NOT NULL DEFAULT NEWSEQUENTIALID() PRIMARY KEY,
        
        -- Target User
        user_id             UNIQUEIDENTIFIER NOT NULL,
        
        -- Content
        title               NVARCHAR(200) NOT NULL,
        message             NVARCHAR(1000) NOT NULL,
        
        -- Reference
        notification_type   NVARCHAR(50) NOT NULL,  -- 'report_status', 'comment', etc.
        reference_id        NVARCHAR(100) NULL,     -- ID of related entity
        reference_type      NVARCHAR(50) NULL,      -- Type of related entity
        
        -- Link
        action_url          NVARCHAR(500) NULL,
        
        -- Status
        is_read             BIT NOT NULL DEFAULT 0,
        read_at             DATETIME2 NULL,
        
        -- Timestamps
        created_at          DATETIME2 NOT NULL DEFAULT GETDATE(),
        
        -- Foreign Key
        CONSTRAINT FK_notifications_user FOREIGN KEY (user_id) 
            REFERENCES users(id) ON DELETE CASCADE
    );
    
    -- Indexes
    CREATE INDEX IX_notifications_user_id ON notifications(user_id);
    CREATE INDEX IX_notifications_is_read ON notifications(is_read);
    CREATE INDEX IX_notifications_created_at ON notifications(created_at DESC);
    
    PRINT 'Created table: notifications';
END
GO

-- ============================================================================
-- INSERT DEFAULT DATA
-- ============================================================================

-- Insert default categories
IF NOT EXISTS (SELECT * FROM categories)
BEGIN
    INSERT INTO categories (name, name_en, description, icon, color, display_order) VALUES
    (N'Đường xá', 'Roads', N'Vấn đề liên quan đến đường bộ, hố ga, vỉa hè', 'road', '#4CAF50', 1),
    (N'Chiếu sáng', 'Lighting', N'Đèn đường hỏng, thiếu ánh sáng', 'lightbulb', '#FFC107', 2),
    (N'Thoát nước', 'Drainage', N'Cống rãnh, ngập úng, nước thải', 'droplet', '#2196F3', 3),
    (N'Rác thải', 'Waste', N'Rác thải, vệ sinh môi trường', 'trash', '#795548', 4),
    (N'Cây xanh', 'Trees', N'Cây đổ, cành gãy, cây chết', 'tree', '#8BC34A', 5),
    (N'Giao thông', 'Traffic', N'Biển báo, đèn tín hiệu, vạch kẻ đường', 'traffic-light', '#FF5722', 6),
    (N'Công trình', 'Construction', N'Công trình xây dựng, rào chắn', 'building', '#9C27B0', 7),
    (N'An ninh', 'Security', N'Camera giám sát, an ninh khu vực', 'shield', '#F44336', 8),
    (N'Tiện ích', 'Utilities', N'Điện, nước, viễn thông', 'zap', '#00BCD4', 9),
    (N'Khác', 'Other', N'Các vấn đề khác không thuộc danh mục trên', 'more-horizontal', '#9E9E9E', 10);
    
    PRINT 'Inserted default categories';
END
GO

-- Insert admin user (password: Admin@123 - hashed with bcrypt)
IF NOT EXISTS (SELECT * FROM users WHERE email = 'admin@citizenfix.vn')
BEGIN
    INSERT INTO users (email, password_hash, full_name, role, is_active, is_verified) 
    VALUES (
        'admin@citizenfix.vn',
        '$2b$12$LQv3c1yqBWVHxkd0LHAkCOaCh1mS0JDz5O5V.kzWvzFzxvT.Xq2Gy', -- Admin@123
        N'Administrator',
        'admin',
        1,
        1
    );
    PRINT 'Inserted admin user';
END
GO

-- ============================================================================
-- CREATE SEQUENCE FOR REPORT NUMBERS
-- ============================================================================
IF NOT EXISTS (SELECT * FROM sys.sequences WHERE name = 'ReportNumberSeq')
BEGIN
    CREATE SEQUENCE ReportNumberSeq
        AS INT
        START WITH 1000
        INCREMENT BY 1
        MINVALUE 1000
        NO MAXVALUE
        CACHE 100;
    
    PRINT 'Created sequence: ReportNumberSeq';
END
GO

-- ============================================================================
-- STORED PROCEDURE: Generate Report Number
-- ============================================================================
IF EXISTS (SELECT * FROM sys.procedures WHERE name = 'sp_GenerateReportNumber')
    DROP PROCEDURE sp_GenerateReportNumber;
GO

CREATE PROCEDURE sp_GenerateReportNumber
    @ReportNumber NVARCHAR(20) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @Seq INT;
    DECLARE @Year CHAR(4) = CONVERT(CHAR(4), YEAR(GETDATE()));
    
    SET @Seq = NEXT VALUE FOR ReportNumberSeq;
    SET @ReportNumber = 'CF-' + @Year + '-' + RIGHT('000000' + CAST(@Seq AS NVARCHAR(10)), 6);
END
GO

PRINT 'Created stored procedure: sp_GenerateReportNumber';
GO

-- ============================================================================
-- TRIGGER: Auto-generate report number on insert
-- ============================================================================
IF EXISTS (SELECT * FROM sys.triggers WHERE name = 'TR_Reports_GenerateNumber')
    DROP TRIGGER TR_Reports_GenerateNumber;
GO

CREATE TRIGGER TR_Reports_GenerateNumber
ON reports
INSTEAD OF INSERT
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @NewReportNumber NVARCHAR(20);
    
    -- Generate report numbers for each inserted row
    INSERT INTO reports (
        id, report_number, title, description, category_id, user_id,
        reporter_name, reporter_phone, reporter_email,
        latitude, longitude, address, ward, district, city,
        status, priority, assigned_to, department,
        is_anonymous, is_public, source, created_at, updated_at
    )
    SELECT 
        ISNULL(i.id, NEWSEQUENTIALID()),
        'CF-' + CONVERT(CHAR(4), YEAR(GETDATE())) + '-' + 
            RIGHT('000000' + CAST(NEXT VALUE FOR ReportNumberSeq AS NVARCHAR(10)), 6),
        i.title,
        i.description,
        i.category_id,
        i.user_id,
        i.reporter_name,
        i.reporter_phone,
        i.reporter_email,
        i.latitude,
        i.longitude,
        i.address,
        i.ward,
        i.district,
        i.city,
        ISNULL(i.status, 'pending'),
        ISNULL(i.priority, 'medium'),
        i.assigned_to,
        i.department,
        ISNULL(i.is_anonymous, 0),
        ISNULL(i.is_public, 1),
        ISNULL(i.source, 'web'),
        ISNULL(i.created_at, GETDATE()),
        ISNULL(i.updated_at, GETDATE())
    FROM inserted i;
END
GO

PRINT 'Created trigger: TR_Reports_GenerateNumber';
GO

-- ============================================================================
-- TRIGGER: Update timestamps on modification
-- ============================================================================
IF EXISTS (SELECT * FROM sys.triggers WHERE name = 'TR_Users_UpdateTimestamp')
    DROP TRIGGER TR_Users_UpdateTimestamp;
GO

CREATE TRIGGER TR_Users_UpdateTimestamp
ON users
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE users 
    SET updated_at = GETDATE()
    FROM users u
    INNER JOIN inserted i ON u.id = i.id;
END
GO

PRINT 'Created trigger: TR_Users_UpdateTimestamp';
GO

IF EXISTS (SELECT * FROM sys.triggers WHERE name = 'TR_Reports_UpdateTimestamp')
    DROP TRIGGER TR_Reports_UpdateTimestamp;
GO

CREATE TRIGGER TR_Reports_UpdateTimestamp
ON reports
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE reports 
    SET updated_at = GETDATE()
    FROM reports r
    INNER JOIN inserted i ON r.id = i.id;
END
GO

PRINT 'Created trigger: TR_Reports_UpdateTimestamp';
GO

IF EXISTS (SELECT * FROM sys.triggers WHERE name = 'TR_Categories_UpdateTimestamp')
    DROP TRIGGER TR_Categories_UpdateTimestamp;
GO

CREATE TRIGGER TR_Categories_UpdateTimestamp
ON categories
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE categories 
    SET updated_at = GETDATE()
    FROM categories c
    INNER JOIN inserted i ON c.id = i.id;
END
GO

PRINT 'Created trigger: TR_Categories_UpdateTimestamp';
GO

-- ============================================================================
-- VIEWS FOR COMMON QUERIES
-- ============================================================================

-- View: Reports with full details
IF EXISTS (SELECT * FROM sys.views WHERE name = 'vw_ReportsWithDetails')
    DROP VIEW vw_ReportsWithDetails;
GO

CREATE VIEW vw_ReportsWithDetails AS
SELECT 
    r.id,
    r.report_number,
    r.title,
    r.description,
    r.status,
    r.priority,
    r.latitude,
    r.longitude,
    r.address,
    r.ward,
    r.district,
    r.city,
    r.is_anonymous,
    r.is_public,
    r.view_count,
    r.upvote_count,
    r.source,
    r.created_at,
    r.updated_at,
    r.resolved_at,
    -- Category
    c.id AS category_id,
    c.name AS category_name,
    c.name_en AS category_name_en,
    c.icon AS category_icon,
    c.color AS category_color,
    -- Reporter
    r.user_id,
    CASE WHEN r.is_anonymous = 1 THEN N'Ẩn danh' ELSE u.full_name END AS reporter_name,
    -- Assigned Staff
    r.assigned_to,
    s.full_name AS assigned_to_name,
    r.assigned_at,
    r.department,
    -- Photo count
    (SELECT COUNT(*) FROM photos p WHERE p.report_id = r.id) AS photo_count,
    -- Comment count
    (SELECT COUNT(*) FROM comments cm WHERE cm.report_id = r.id AND cm.is_deleted = 0) AS comment_count,
    -- Primary photo
    (SELECT TOP 1 file_path FROM photos p WHERE p.report_id = r.id AND p.is_primary = 1) AS primary_photo
FROM reports r
LEFT JOIN categories c ON r.category_id = c.id
LEFT JOIN users u ON r.user_id = u.id
LEFT JOIN users s ON r.assigned_to = s.id;
GO

PRINT 'Created view: vw_ReportsWithDetails';
GO

-- View: Dashboard Statistics
IF EXISTS (SELECT * FROM sys.views WHERE name = 'vw_DashboardStats')
    DROP VIEW vw_DashboardStats;
GO

CREATE VIEW vw_DashboardStats AS
SELECT
    (SELECT COUNT(*) FROM reports) AS total_reports,
    (SELECT COUNT(*) FROM reports WHERE status = 'pending') AS pending_reports,
    (SELECT COUNT(*) FROM reports WHERE status = 'confirmed') AS confirmed_reports,
    (SELECT COUNT(*) FROM reports WHERE status = 'in_progress') AS in_progress_reports,
    (SELECT COUNT(*) FROM reports WHERE status = 'resolved') AS resolved_reports,
    (SELECT COUNT(*) FROM reports WHERE status = 'rejected') AS rejected_reports,
    (SELECT COUNT(*) FROM reports WHERE priority = 'critical') AS critical_reports,
    (SELECT COUNT(*) FROM reports WHERE priority = 'high') AS high_priority_reports,
    (SELECT COUNT(*) FROM users WHERE role = 'citizen') AS total_citizens,
    (SELECT COUNT(*) FROM users WHERE role = 'staff') AS total_staff,
    (SELECT COUNT(*) FROM reports WHERE created_at >= DATEADD(day, -7, GETDATE())) AS reports_last_7_days,
    (SELECT COUNT(*) FROM reports WHERE created_at >= DATEADD(day, -30, GETDATE())) AS reports_last_30_days,
    (SELECT AVG(DATEDIFF(hour, created_at, resolved_at)) FROM reports WHERE resolved_at IS NOT NULL) AS avg_resolution_hours;
GO

PRINT 'Created view: vw_DashboardStats';
GO

-- ============================================================================
-- RECORD THIS MIGRATION
-- ============================================================================
IF NOT EXISTS (SELECT * FROM __migrations WHERE migration_name = '001_init')
BEGIN
    INSERT INTO __migrations (migration_name, checksum) 
    VALUES ('001_init', 'initial-schema-v1');
    PRINT 'Migration 001_init recorded';
END
GO

PRINT '========================================';
PRINT 'Migration 001_init completed successfully!';
PRINT '========================================';
GO
