-- =============================================================
-- TECHVISTA NODE.JS - DỮ LIỆU MẪU
-- Tài khoản mẫu đều dùng mật khẩu: 123456
-- =============================================================
USE techvista_db;

INSERT INTO users(full_name,email,password_hash,phone,address,role,status,last_login_at) VALUES
('Quản trị TechVista','admin@techvista.local','$2b$10$emHRvqZlgGOeoOz8J7BzrOQ/le/M.5A9B2ccQ8e6kt9bXnVikF9fa','0900000001','TP. Hồ Chí Minh','admin','active',NOW()),
('Khách hàng Demo','customer@techvista.local','$2b$10$emHRvqZlgGOeoOz8J7BzrOQ/le/M.5A9B2ccQ8e6kt9bXnVikF9fa','0900000002','01 Đường Công Nghệ, TP. Hồ Chí Minh','customer','active',NOW()),
('Nguyễn Văn An','an.nguyen@example.com','$2b$10$emHRvqZlgGOeoOz8J7BzrOQ/le/M.5A9B2ccQ8e6kt9bXnVikF9fa','0901111111','Quận 7, TP. Hồ Chí Minh','customer','active',NULL),
('Trần Minh Thư','thu.tran@example.com','$2b$10$emHRvqZlgGOeoOz8J7BzrOQ/le/M.5A9B2ccQ8e6kt9bXnVikF9fa','0902222222','Thủ Đức, TP. Hồ Chí Minh','customer','active',NULL);

INSERT INTO categories(name,slug,description,icon,status) VALUES
('Điện thoại','dien-thoai','Điện thoại thông minh chính hãng, đa dạng phân khúc.','📱','active'),
('Laptop','laptop','Laptop học tập, văn phòng, đồ họa và gaming.','💻','active'),
('Âm thanh','am-thanh','Tai nghe, loa và thiết bị âm thanh cá nhân.','🎧','active'),
('Màn hình','man-hinh','Màn hình làm việc, thiết kế và giải trí.','🖥️','active'),
('Phụ kiện','phu-kien','Bàn phím, chuột, sạc và thiết bị kết nối.','⌨️','active'),
('Camera','camera','Camera an ninh và thiết bị quan sát.','📷','active'),
('Thiết bị văn phòng','thiet-bi-van-phong','Máy in và thiết bị hỗ trợ văn phòng.','🖨️','active'),
('PC','pc','Máy tính để bàn lắp sẵn cho nhiều nhu cầu.','🧠','active'),
('Thiết bị đeo','thiet-bi-deo','Đồng hồ thông minh và thiết bị theo dõi sức khỏe.','⌚','active'),
('Linh kiện','linh-kien','Ổ cứng, bộ nhớ và linh kiện nâng cấp máy tính.','💾','active'),
('Thiết bị mạng','thiet-bi-mang','Router, Wi-Fi Mesh và thiết bị mạng gia đình.','📶','active');

INSERT INTO products(category_id,name,slug,sku,brand,price,original_price,stock,sold_count,image_url,short_description,description,specifications,tags,warranty_months,status,featured) VALUES
(1,'Điện thoại Nova X Pro 5G','dien-thoai-nova-x-pro-5g','TV-PH-001','Nova',23990000,26990000,18,52,'/images/products/1.svg','Điện thoại cao cấp, camera chống rung, màn hình OLED 120Hz.','Nova X Pro 5G có thiết kế nguyên khối, hiệu năng mạnh, camera hỗ trợ chống rung quang học và thời lượng pin đủ cho một ngày sử dụng.','Màn hình: OLED 6.7 inch 120Hz\nBộ nhớ: 256GB\nCamera: 50MP OIS\nPin: 4800mAh\nKết nối: 5G','5g,camera,cao cấp,oled',24,'active',1),
(1,'Điện thoại V-Smart Air 256GB','dien-thoai-v-smart-air-256gb','TV-PH-002','V-Smart',15990000,17990000,24,41,'/images/products/2.svg','Smartphone mỏng nhẹ, màn hình OLED và bộ nhớ lớn.','V-Smart Air hướng đến người dùng cần thiết bị thanh lịch, chụp ảnh tốt và dung lượng lưu trữ rộng rãi.','Màn hình: OLED 6.5 inch\nBộ nhớ: 256GB\nRAM: 8GB\nPin: 5000mAh','oled,pin tốt,256gb',18,'active',1),
(2,'Laptop TechBook Pro 14','laptop-techbook-pro-14','TV-LT-001','TechBook',28990000,31990000,9,27,'/images/products/3.svg','Laptop mỏng nhẹ cho sinh viên và nhân viên văn phòng.','TechBook Pro 14 sử dụng khung kim loại, màn hình 2K và bàn phím có đèn, phù hợp làm việc di động.','CPU: Core Ultra 7\nRAM: 16GB\nSSD: 512GB\nMàn hình: 14 inch 2K\nKhối lượng: 1.35kg','văn phòng,mỏng nhẹ,2k',24,'active',1),
(2,'Laptop GameMaster G15','laptop-gamemaster-g15','TV-LT-002','GameMaster',34990000,37990000,7,19,'/images/products/4.svg','Laptop gaming hiệu năng cao, tản nhiệt hai quạt.','GameMaster G15 đáp ứng học đồ họa, dựng video và chơi game với GPU rời cùng màn hình tần số quét cao.','CPU: Core i7\nRAM: 16GB\nSSD: 1TB\nGPU: RTX 4060\nMàn hình: 15.6 inch 165Hz','gaming,rtx,165hz',24,'active',1),
(3,'Tai nghe AirSound Pro ANC','tai-nghe-airsound-pro-anc','TV-AS-001','AirSound',4990000,5990000,42,88,'/images/products/5.svg','Tai nghe không dây chống ồn chủ động.','AirSound Pro ANC cho âm thanh cân bằng, ghép nối nhanh và hộp sạc nhỏ gọn.','Bluetooth: 5.3\nPin: 30 giờ\nChống ồn: ANC\nChuẩn chống nước: IPX4','airpods,chống ồn,anc',12,'active',1),
(3,'Loa Bluetooth BoomBox Mini','loa-bluetooth-boombox-mini','TV-AS-002','BoomBox',1990000,2390000,31,64,'/images/products/6.svg','Loa di động nhỏ gọn, âm lượng mạnh và chống nước.','BoomBox Mini thích hợp cho phòng ngủ, chuyến đi ngắn và các buổi gặp mặt nhỏ.','Công suất: 20W\nPin: 16 giờ\nChống nước: IP67\nKết nối: Bluetooth 5.2','loa,bluetooth,ip67',12,'active',0),
(4,'Màn hình Vision 27 inch 2K','man-hinh-vision-27-inch-2k','TV-MH-001','Vision',6990000,7490000,16,35,'/images/products/7.svg','Màn hình 2K 165Hz cho công việc và giải trí.','Tấm nền IPS, độ phủ màu cao và chân đế điều chỉnh linh hoạt.','Kích thước: 27 inch\nĐộ phân giải: 2560x1440\nTần số quét: 165Hz\nTấm nền: IPS','2k,165hz,ips',36,'active',1),
(5,'Bàn phím cơ K87 RGB','ban-phim-co-k87-rgb','TV-PK-001','KeyPro',1290000,1590000,55,102,'/images/products/8.svg','Bàn phím cơ TKL, LED RGB và hot-swap.','Thiết kế gọn, switch thay nóng và nhiều hiệu ứng ánh sáng.','Bố cục: TKL 87 phím\nKết nối: USB-C\nSwitch: Linear\nKeycap: PBT','rgb,cơ,hot-swap',12,'active',1),
(5,'Chuột không dây Swift M3','chuot-khong-day-swift-m3','TV-PK-002','Swift',890000,1090000,72,130,'/images/products/9.svg','Chuột nhẹ, kết nối không dây ổn định.','Swift M3 phù hợp học tập, làm việc và chơi game cơ bản.','DPI: 12000\nKết nối: 2.4GHz/Bluetooth\nPin: 70 giờ\nKhối lượng: 68g','không dây,chuột,nhẹ',12,'active',0),
(6,'Camera an ninh HomeEye 2K','camera-an-ninh-homeeye-2k','TV-CM-001','HomeEye',1590000,1890000,28,49,'/images/products/10.svg','Camera xoay 360 độ, ghi hình 2K và đàm thoại hai chiều.','Theo dõi tại nhà bằng ứng dụng, hỗ trợ cảnh báo chuyển động và lưu trữ thẻ nhớ.','Độ phân giải: 2K\nGóc quay: 360 độ\nĐàm thoại: Hai chiều\nLưu trữ: microSD/Cloud','camera,2k,an ninh',12,'active',0),
(7,'Máy in Laser PrintMax P110','may-in-laser-printmax-p110','TV-VP-001','PrintMax',3990000,4490000,13,22,'/images/products/11.svg','Máy in laser đơn sắc nhỏ gọn cho văn phòng.','Tốc độ in tốt, kết nối Wi-Fi và chi phí vận hành hợp lý.','Tốc độ: 22 trang/phút\nKết nối: USB/Wi-Fi\nKhổ giấy: A4\nĐộ phân giải: 1200 dpi','máy in,laser,wifi',12,'active',0),
(8,'PC Creator Studio i7','pc-creator-studio-i7','TV-PC-001','Creator',20000000,22990000,6,12,'/images/products/12.svg','PC tối ưu cho đồ họa, dựng video và lập trình.','Bộ máy có cấu hình cân bằng, khả năng nâng cấp tốt và hệ thống tản nhiệt ổn định.','CPU: Core i7\nRAM: 32GB\nSSD: 1TB NVMe\nGPU: RTX 4060\nPSU: 650W','đồ họa,studio,rtx',24,'active',1),
(5,'Sạc nhanh GaN 100W','sac-nhanh-gan-100w','TV-PK-003','Volt',1190000,1390000,88,150,'/images/products/13.svg','Sạc GaN ba cổng, dùng được cho laptop và điện thoại.','Thiết bị tự phân phối công suất theo từng cổng, tích hợp bảo vệ quá nhiệt và quá dòng.','Công suất: 100W\nCổng: 2 USB-C, 1 USB-A\nChuẩn: PD/PPS/QC','gan,sạc nhanh,100w',12,'active',1),
(9,'Đồng hồ SmartFit S9','dong-ho-smartfit-s9','TV-WA-001','SmartFit',3290000,3990000,36,47,'/images/products/14.svg','Đồng hồ thông minh theo dõi sức khỏe và luyện tập.','SmartFit S9 hỗ trợ nhiều môn thể thao, đo nhịp tim và nhận thông báo từ điện thoại.','Màn hình: AMOLED 1.43 inch\nPin: 10 ngày\nGPS: Có\nChống nước: 5ATM','đồng hồ,sức khỏe,gps',12,'active',0),
(10,'Ổ cứng SSD Rocket 1TB','o-cung-ssd-rocket-1tb','TV-LK-001','Rocket',2190000,2590000,44,79,'/images/products/15.svg','SSD NVMe tốc độ cao cho máy tính và laptop.','Giải pháp nâng cấp giúp hệ điều hành khởi động nhanh và ứng dụng phản hồi mượt hơn.','Dung lượng: 1TB\nChuẩn: M.2 NVMe PCIe 4.0\nĐọc: 5000MB/s\nGhi: 4500MB/s','ssd,nvme,1tb',60,'active',1),
(11,'Router Wi-Fi 6 Mesh AX3000','router-wifi-6-mesh-ax3000','TV-NW-001','NetMax',2690000,3190000,22,38,'/images/products/16.svg','Router Wi-Fi 6 hỗ trợ Mesh và nhiều thiết bị.','Phù hợp căn hộ, nhà nhiều tầng và nhu cầu kết nối ổn định cho học tập, làm việc.','Chuẩn: Wi-Fi 6 AX3000\nCổng: Gigabit\nMesh: Có\nỨng dụng quản lý: Có','wifi 6,mesh,router',24,'active',1);

INSERT INTO coupons(code,name,discount_type,discount_value,min_order_amount,max_discount_amount,usage_limit,per_user_limit,used_count,start_at,end_at,status) VALUES
('TECH10','Giảm 10% tối đa 1 triệu','percent',10,5000000,1000000,200,1,12,'2026-01-01 00:00:00','2027-12-31 23:59:59','active'),
('FREESHIP','Hỗ trợ phí giao hàng','fixed',30000,500000,NULL,500,2,25,'2026-01-01 00:00:00','2027-12-31 23:59:59','active'),
('TV200K','Giảm trực tiếp 200.000đ','fixed',200000,3000000,NULL,100,1,4,'2026-01-01 00:00:00','2027-12-31 23:59:59','active');

INSERT INTO carts(user_id) VALUES (2),(3),(4);
INSERT INTO cart_items(cart_id,product_id,quantity) VALUES (1,13,1),(1,8,1),(2,3,1);
INSERT INTO wishlists(user_id,product_id) VALUES (2,1),(2,3),(2,15),(3,5);

INSERT INTO orders(order_code,user_id,coupon_id,receiver_name,receiver_phone,shipping_address,note,payment_method,payment_status,subtotal_amount,discount_amount,shipping_fee,total_amount,status,created_at) VALUES
('TV20260801001',2,1,'Khách hàng Demo','0900000002','01 Đường Công Nghệ, TP. Hồ Chí Minh','Giao giờ hành chính','cod','unpaid',23990000,1000000,0,22990000,'completed','2026-08-01 09:30:00'),
('TV20260802001',3,NULL,'Nguyễn Văn An','0901111111','Quận 7, TP. Hồ Chí Minh',NULL,'bank_transfer','paid',6990000,0,30000,7020000,'shipping','2026-08-02 14:15:00'),
('TV20260803001',4,3,'Trần Minh Thư','0902222222','Thủ Đức, TP. Hồ Chí Minh','Gọi trước khi giao','cod','unpaid',4990000,200000,30000,4820000,'confirmed','2026-08-03 10:00:00');

INSERT INTO order_details(order_id,product_id,product_name,product_sku,unit_price,quantity,subtotal) VALUES
(1,1,'Điện thoại Nova X Pro 5G','TV-PH-001',23990000,1,23990000),
(2,7,'Màn hình Vision 27 inch 2K','TV-MH-001',6990000,1,6990000),
(3,5,'Tai nghe AirSound Pro ANC','TV-AS-001',4990000,1,4990000);


INSERT INTO coupon_usages(coupon_id,user_id,order_id,status,used_at) VALUES
(1,2,1,'used','2026-08-01 09:30:00'),
(3,4,3,'used','2026-08-03 10:00:00');


INSERT INTO order_status_history(order_id,old_status,new_status,changed_by_user_id,changed_by_role,note,created_at) VALUES
(1,NULL,'pending',2,'customer','Khách hàng tạo đơn hàng','2026-08-01 09:30:00'),
(1,'pending','confirmed',1,'admin','Đã xác nhận thông tin và tồn kho','2026-08-01 10:00:00'),
(1,'confirmed','shipping',1,'admin','Đã bàn giao cho đơn vị vận chuyển','2026-08-01 14:00:00'),
(1,'shipping','completed',1,'admin','Giao hàng thành công','2026-08-02 16:30:00'),
(2,NULL,'pending',3,'customer','Khách hàng tạo đơn hàng','2026-08-02 14:15:00'),
(2,'pending','confirmed',1,'admin','Đã xác nhận chuyển khoản','2026-08-02 15:00:00'),
(2,'confirmed','shipping',1,'admin','Đơn hàng đang được giao','2026-08-03 08:00:00'),
(3,NULL,'pending',4,'customer','Khách hàng tạo đơn hàng','2026-08-03 10:00:00'),
(3,'pending','confirmed',1,'admin','Đã gọi xác nhận với khách hàng','2026-08-03 10:30:00');

INSERT INTO product_reviews(user_id,product_id,rating,comment,status,verified_purchase,created_at) VALUES
(2,1,5,'Máy đẹp, màn hình mượt và camera chụp tốt.','approved',1,'2026-08-02 19:00:00'),
(3,7,4,'Màn hình rõ, màu ổn; chân đế chắc chắn.','approved',0,'2026-08-03 20:00:00'),
(4,5,5,'Chống ồn hiệu quả, đeo lâu vẫn thoải mái.','pending',0,'2026-08-04 08:30:00');

INSERT INTO contact_messages(full_name,email,phone,subject,message,status) VALUES
('Phạm Quốc Bảo','bao.pham@example.com','0903333333','Tư vấn laptop','Tôi cần tư vấn laptop cho ngành thiết kế đồ họa.','new'),
('Lê Minh Khang','khang.le@example.com',NULL,'Bảo hành sản phẩm','Xin hướng dẫn quy trình bảo hành sản phẩm đã mua.','processing');
