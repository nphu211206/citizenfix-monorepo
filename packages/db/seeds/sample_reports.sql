-- Seed sample reports for CitizenFix
-- Run this in SQL Server to populate test data

USE citizenfix;
GO

-- Insert sample reports
INSERT INTO reports (
    id, title, description, category_id, status, priority, 
    address, ward, district, city, latitude, longitude,
    reporter_name, reporter_phone, reporter_email, 
    is_anonymous, is_public, view_count, upvote_count, source,
    created_at, updated_at
)
VALUES 
(
    'rpt-001-uuid', 
    N'Đèn đường hư hỏng tại ngã tư Phạm Văn Đồng', 
    N'Đèn đường tại ngã tư Phạm Văn Đồng và Phan Văn Trị không hoạt động đã 3 ngày, gây nguy hiểm cho người đi đường vào ban đêm. Cần được sửa chữa khẩn cấp.', 
    2, 'processing', 'high', 
    N'Ngã tư Phạm Văn Đồng - Phan Văn Trị', N'Phường 1', N'Gò Vấp', N'TP.HCM', 10.8254, 106.6872,
    N'Nguyễn Văn An', '0901234567', 'nguyenvanan@gmail.com', 
    0, 1, 234, 45, 'web',
    DATEADD(hour, -2, GETDATE()), GETDATE()
),
(
    'rpt-002-uuid', 
    N'Hố ga mất nắp trên đường Nguyễn Kiệm', 
    N'Hố ga trước số nhà 123 đường Nguyễn Kiệm bị mất nắp, rất nguy hiểm cho người đi bộ và xe máy đặc biệt vào ban đêm. Đã có người bị ngã.', 
    3, 'pending', 'critical', 
    N'123 Nguyễn Kiệm', N'Phường 3', N'Phú Nhuận', N'TP.HCM', 10.8102, 106.6763,
    N'Trần Thị Bình', '0912345678', 'tranbinhthi@gmail.com', 
    0, 1, 567, 89, 'web',
    DATEADD(day, -1, GETDATE()), GETDATE()
),
(
    'rpt-003-uuid', 
    N'Ổ gà lớn trên đường Lê Văn Sỹ', 
    N'Ổ gà sâu khoảng 20cm trên đường Lê Văn Sỹ đoạn gần chợ Tân Định, đã có nhiều người bị té xe. Cần được vá ngay.', 
    1, 'confirmed', 'high', 
    N'Đường Lê Văn Sỹ gần chợ Tân Định', N'Phường Tân Định', N'Quận 3', N'TP.HCM', 10.7912, 106.6842,
    N'Lê Minh Châu', '0923456789', 'lechau@gmail.com', 
    0, 1, 445, 67, 'mobile',
    DATEADD(day, -2, GETDATE()), GETDATE()
),
(
    'rpt-004-uuid', 
    N'Rác thải tràn lan trên vỉa hè', 
    N'Rác thải sinh hoạt đổ bừa bãi trên vỉa hè đường Nguyễn Trãi, bốc mùi hôi thối, ảnh hưởng đến người dân xung quanh.', 
    6, 'processing', 'medium', 
    N'Vỉa hè đường Nguyễn Trãi', N'Phường 2', N'Quận 5', N'TP.HCM', 10.7562, 106.6697,
    N'Phạm Văn Dũng', '0934567890', 'phamdung@gmail.com', 
    0, 1, 189, 23, 'web',
    DATEADD(day, -3, GETDATE()), GETDATE()
),
(
    'rpt-005-uuid', 
    N'Cây xanh gãy đổ chắn đường', 
    N'Cây xanh lớn bị gãy sau cơn mưa, đổ chắn ngang đường Điện Biên Phủ, gây ùn tắc giao thông nghiêm trọng.', 
    5, 'resolved', 'critical', 
    N'Đường Điện Biên Phủ', N'Phường 15', N'Bình Thạnh', N'TP.HCM', 10.8042, 106.7125,
    N'Hoàng Thị Lan', '0945678901', 'hoanglan@gmail.com', 
    0, 1, 892, 156, 'web',
    DATEADD(day, -5, GETDATE()), DATEADD(day, -2, GETDATE())
),
(
    'rpt-006-uuid', 
    N'Ngập nước tại hẻm 245 Cách Mạng Tháng 8', 
    N'Mỗi khi mưa lớn, hẻm 245 đường Cách Mạng Tháng 8 lại bị ngập sâu khoảng 30-40cm, nước thoát rất chậm.', 
    4, 'confirmed', 'high', 
    N'Hẻm 245 Cách Mạng Tháng 8', N'Phường 12', N'Quận 10', N'TP.HCM', 10.7723, 106.6676,
    N'Võ Đình Công', '0956789012', 'vocong@gmail.com', 
    0, 1, 324, 78, 'web',
    DATEADD(day, -4, GETDATE()), GETDATE()
),
(
    'rpt-007-uuid', 
    N'Biển báo giao thông bị che khuất', 
    N'Biển báo cấm rẽ trái ở ngã tư Hai Bà Trưng - Đinh Tiên Hoàng bị cây che khuất hoàn toàn, nhiều người vi phạm vì không thấy biển.', 
    7, 'pending', 'medium', 
    N'Ngã tư Hai Bà Trưng - Đinh Tiên Hoàng', N'Phường Đa Kao', N'Quận 1', N'TP.HCM', 10.7875, 106.6987,
    N'Đặng Hồng Minh', '0967890123', 'dangminh@gmail.com', 
    0, 1, 156, 34, 'mobile',
    DATEADD(hour, -12, GETDATE()), GETDATE()
),
(
    'rpt-008-uuid', 
    N'Vỉa hè bị sụp lún nghiêm trọng', 
    N'Vỉa hè trước số 45 đường Võ Văn Tần bị sụp lún tạo thành hố sâu, rất nguy hiểm cho người đi bộ, đặc biệt là người già và trẻ em.', 
    1, 'processing', 'high', 
    N'45 Võ Văn Tần', N'Phường 6', N'Quận 3', N'TP.HCM', 10.7856, 106.6891,
    N'Trương Thị Mai', '0978901234', 'truongmai@gmail.com', 
    0, 1, 278, 56, 'web',
    DATEADD(day, -1, GETDATE()), GETDATE()
);

PRINT 'Seed data inserted successfully!';
GO
