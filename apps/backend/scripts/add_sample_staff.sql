-- Add sample staff to organizations
-- Check if users exist first then add

-- Add staff to organization 1 (Sở GTVT)
IF NOT EXISTS (SELECT 1 FROM users WHERE email = 'staff1.gtvt@gov.vn')
INSERT INTO users (id, email, password_hash, full_name, phone, role, organization_id, is_active, is_verified, created_at)
VALUES (NEWID(), 'staff1.gtvt@gov.vn', '$2a$10$abcdefgh', N'Nguyễn Văn An', '0901234567', 'org_manager', 1, 1, 1, GETUTCDATE());

IF NOT EXISTS (SELECT 1 FROM users WHERE email = 'staff2.gtvt@gov.vn')
INSERT INTO users (id, email, password_hash, full_name, phone, role, organization_id, is_active, is_verified, created_at)
VALUES (NEWID(), 'staff2.gtvt@gov.vn', '$2a$10$abcdefgh', N'Trần Thị Bình', '0901234568', 'org_staff', 1, 1, 1, GETUTCDATE());

IF NOT EXISTS (SELECT 1 FROM users WHERE email = 'staff3.gtvt@gov.vn')
INSERT INTO users (id, email, password_hash, full_name, phone, role, organization_id, is_active, is_verified, created_at)
VALUES (NEWID(), 'staff3.gtvt@gov.vn', '$2a$10$abcdefgh', N'Lê Văn Cường', '0901234569', 'org_staff', 1, 1, 1, GETUTCDATE());

-- Add staff to organization 2 (Công ty Cây xanh)
IF NOT EXISTS (SELECT 1 FROM users WHERE email = 'staff1.cayxanh@gov.vn')
INSERT INTO users (id, email, password_hash, full_name, phone, role, organization_id, is_active, is_verified, created_at)
VALUES (NEWID(), 'staff1.cayxanh@gov.vn', '$2a$10$abcdefgh', N'Phạm Văn Dũng', '0901234570', 'org_manager', 2, 1, 1, GETUTCDATE());

IF NOT EXISTS (SELECT 1 FROM users WHERE email = 'staff2.cayxanh@gov.vn')
INSERT INTO users (id, email, password_hash, full_name, phone, role, organization_id, is_active, is_verified, created_at)
VALUES (NEWID(), 'staff2.cayxanh@gov.vn', '$2a$10$abcdefgh', N'Hoàng Thị Em', '0901234571', 'org_staff', 2, 1, 1, GETUTCDATE());

-- Add staff to organization 3 (PCCC)
IF NOT EXISTS (SELECT 1 FROM users WHERE email = 'staff1.pccc@gov.vn')
INSERT INTO users (id, email, password_hash, full_name, phone, role, organization_id, is_active, is_verified, created_at)
VALUES (NEWID(), 'staff1.pccc@gov.vn', '$2a$10$abcdefgh', N'Vũ Văn Phong', '0901234572', 'org_manager', 3, 1, 1, GETUTCDATE());

IF NOT EXISTS (SELECT 1 FROM users WHERE email = 'staff2.pccc@gov.vn')
INSERT INTO users (id, email, password_hash, full_name, phone, role, organization_id, is_active, is_verified, created_at)
VALUES (NEWID(), 'staff2.pccc@gov.vn', '$2a$10$abcdefgh', N'Ngô Thị Giang', '0901234573', 'org_staff', 3, 1, 1, GETUTCDATE());

SELECT 'Sample staff added successfully!' AS Result;
