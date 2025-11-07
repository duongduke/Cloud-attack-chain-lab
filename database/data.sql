-- Sample Data cho Cloud Security Lab

USE security_lab;

-- Insert users data
-- NOTE: Passwords are plaintext for testing purposes only
-- In production, passwords should be hashed (e.g., bcrypt)
INSERT INTO users (name, email, password, role) VALUES
('Admin User', 'admin@securitylab.com', 'admin123', 'admin'),
('John Doe', 'john@example.com', 'password123', 'user'),
('Jane Smith', 'jane@example.com', 'password456', 'user'),
('Bob Wilson', 'bob@example.com', 'password789', 'user'),
('Alice Brown', 'alice@example.com', 'password101', 'user'),
('Charlie Davis', 'charlie@example.com', 'password202', 'user'),
('Diana Miller', 'diana@example.com', 'password303', 'user'),
('Eve Johnson', 'eve@example.com', 'password404', 'user'),
('Frank Garcia', 'frank@example.com', 'password505', 'user'),
('Grace Lee', 'grace@example.com', 'password606', 'user');

-- Insert products data
INSERT INTO products (name, description, price, category, stock) VALUES
('Laptop Gaming', 'High-performance gaming laptop with RTX 4080', 2500.00, 'Electronics', 10),
('Smartphone Pro', 'Latest flagship smartphone with 5G', 1200.00, 'Electronics', 25),
('Wireless Headphones', 'Noise-cancelling wireless headphones', 300.00, 'Electronics', 50),
('Gaming Mouse', 'RGB gaming mouse with high DPI', 80.00, 'Electronics', 100),
('Mechanical Keyboard', 'RGB mechanical keyboard', 150.00, 'Electronics', 75),
('Monitor 4K', '27-inch 4K monitor', 400.00, 'Electronics', 30),
('Webcam HD', '1080p HD webcam', 120.00, 'Electronics', 60),
('USB-C Hub', 'Multi-port USB-C hub', 50.00, 'Electronics', 200),
('Power Bank', '20000mAh power bank', 60.00, 'Electronics', 150),
('Bluetooth Speaker', 'Portable Bluetooth speaker', 90.00, 'Electronics', 80);

-- Insert orders data
INSERT INTO orders (user_id, product_id, quantity, total_price, status) VALUES
(2, 1, 1, 2500.00, 'completed'),
(3, 2, 2, 2400.00, 'pending'),
(4, 3, 1, 300.00, 'shipped'),
(5, 4, 3, 240.00, 'completed'),
(6, 5, 1, 150.00, 'pending'),
(7, 6, 1, 400.00, 'completed'),
(8, 7, 2, 240.00, 'shipped'),
(9, 8, 1, 50.00, 'completed'),
(10, 9, 1, 60.00, 'pending'),
(2, 10, 1, 90.00, 'completed');

-- Insert files data (sample file uploads)
INSERT INTO files (filename, original_name, file_path, file_size, file_type, uploaded_by) VALUES
('1640995200000-document.pdf', 'document.pdf', '/uploads/1640995200000-document.pdf', 1024000, 'application/pdf', 2),
('1640995260000-image.jpg', 'image.jpg', '/uploads/1640995260000-image.jpg', 512000, 'image/jpeg', 3),
('1640995320000-spreadsheet.xlsx', 'spreadsheet.xlsx', '/uploads/1640995320000-spreadsheet.xlsx', 256000, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 4),
('1640995380000-presentation.pptx', 'presentation.pptx', '/uploads/1640995380000-presentation.pptx', 2048000, 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 5),
('1640995440000-text.txt', 'text.txt', '/uploads/1640995440000-text.txt', 1024, 'text/plain', 6);

-- Insert logs data (sample activity logs)
INSERT INTO logs (user_id, action, details, ip_address, user_agent) VALUES
(2, 'LOGIN', 'User logged in successfully', '192.168.1.100', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'),
(3, 'SEARCH', 'Searched for products', '192.168.1.101', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'),
(4, 'UPLOAD', 'Uploaded file: document.pdf', '192.168.1.102', 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36'),
(5, 'ORDER', 'Created new order #1001', '192.168.1.103', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'),
(6, 'UPDATE_PROFILE', 'Updated profile information', '192.168.1.104', 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15'),
(7, 'LOGOUT', 'User logged out', '192.168.1.105', 'Mozilla/5.0 (Android 11; Mobile; rv:68.0) Gecko/68.0 Firefox/88.0'),
(8, 'VIEW_PRODUCT', 'Viewed product: Laptop Gaming', '192.168.1.106', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'),
(9, 'ADD_TO_CART', 'Added product to cart', '192.168.1.107', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'),
(10, 'CHECKOUT', 'Completed checkout process', '192.168.1.108', 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36'),
(2, 'ADMIN_ACTION', 'Accessed admin panel', '192.168.1.100', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36');

-- Insert sessions data (sample active sessions)
INSERT INTO sessions (id, user_id, data, expires_at) VALUES
('sess_abc123def456', 2, '{"role":"user","lastActivity":"2024-01-01 10:00:00"}', '2024-01-01 18:00:00'),
('sess_xyz789uvw012', 3, '{"role":"user","lastActivity":"2024-01-01 10:30:00"}', '2024-01-01 18:30:00'),
('sess_mno345pqr678', 4, '{"role":"user","lastActivity":"2024-01-01 11:00:00"}', '2024-01-01 19:00:00'),
('sess_stu901vwx234', 5, '{"role":"user","lastActivity":"2024-01-01 11:30:00"}', '2024-01-01 19:30:00'),
('sess_yza567bcd890', 6, '{"role":"user","lastActivity":"2024-01-01 12:00:00"}', '2024-01-01 20:00:00'),
('sess_efg123hij456', 1, '{"role":"admin","lastActivity":"2024-01-01 12:30:00"}', '2024-01-01 20:30:00');
