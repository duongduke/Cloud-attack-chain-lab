# Cloud Security Lab

## CẢNH BÁO BẢO MẬT QUAN TRỌNG

**Dự án này được thiết kế CỐ Ý chứa các lỗ hổng bảo mật nghiêm trọng để phục vụ mục đích học tập và nghiên cứu.**

### KHÔNG BAO GIỜ:
- Deploy lên môi trường production
- Expose ra internet công cộng
- Sử dụng với dữ liệu thật hoặc thông tin nhạy cảm
- Chạy trên hệ thống có dữ liệu quan trọng

### CHỈ SỬ DỤNG:
- Trong môi trường lab/local được cô lập
- Cho mục đích giáo dục và nghiên cứu
- Trên máy ảo hoặc container riêng biệt
- Sau khi hiểu rõ các rủi ro bảo mật

**Người sử dụng chịu toàn bộ trách nhiệm về việc sử dụng project này.**

## Mô tả

Ứng dụng web demo để học và thực hành Cloud Security Penetration Testing, tập trung vào:
- SSRF (Server-Side Request Forgery)
- Container Security
- SQL Injection
- Command Execution (RCE)
- File Upload Vulnerabilities
- Information Disclosure

## Cấu trúc Project

```
cloud-security-lab/
├── backend/              # Node.js API server
├── frontend/             # React frontend
├── database/             # MySQL schema và data
├── metadata/             # Metadata service (nginx)
├── vulnerable/           # Vulnerable service (apache)
├── docker-compose.yml    # Docker orchestration
├── setup-database.ps1    # Database setup script (Windows)
├── setup-database.sh     # Database setup script (Linux/macOS)
├── env.example           # Environment variables template
├── SECURITY.md           # Security policy
└── README.md
```

## Yêu cầu hệ thống

- Docker 20.10+ và Docker Compose 2.0+
- Hoặc Node.js 18+ và MySQL Server (cho local development)

## Quick Start với Docker Compose

### Bước 1: Clone repository

```bash
git clone <repository-url>
cd cloud-security-lab
```

### Bước 2: Cấu hình môi trường (tùy chọn)

```bash
# Copy file env.example thành .env nếu muốn thay đổi cấu hình
# File .env không bắt buộc vì docker-compose.yml đã có giá trị mặc định
cp env.example .env
```

**Lưu ý:** Các giá trị mặc định trong docker-compose.yml đã đủ để chạy project. Chỉ cần tạo .env nếu muốn thay đổi cấu hình.

### Bước 3: Khởi động tất cả services

```bash
# Build và khởi động tất cả containers
docker-compose up -d

# Xem logs để kiểm tra quá trình khởi động
docker-compose logs -f
```

**Giải thích:** 
- Docker sẽ tự động build images cho backend và frontend
- npm install sẽ được chạy tự động trong quá trình build
- Containers sẽ tự động start với npm start
- Code được mount vào containers để development (thay đổi code sẽ tự động reload)

### Bước 4: Kiểm tra trạng thái services

```bash
# Kiểm tra tất cả containers đang chạy
docker-compose ps

# Kết quả mong đợi: tất cả services có status "Up"
```

### Bước 5: Setup database

Chờ MySQL container khởi động hoàn toàn (khoảng 30-60 giây), sau đó chạy script setup:

**Windows (PowerShell):**
```powershell
.\setup-database.ps1
```

**Linux/macOS:**
```bash
chmod +x setup-database.sh
./setup-database.sh
```

### Bước 6: Truy cập ứng dụng

Sau khi tất cả services đã khởi động và database đã được setup:

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- MySQL: localhost:3307
- Metadata Service: http://localhost:8080
- Vulnerable Service: http://localhost:8081

### Dừng services

```bash
# Dừng tất cả containers
docker-compose down

# Dừng và xóa volumes (xóa database data)
docker-compose down -v
```

## Các lỗ hổng trong project

### 1. SSRF (Server-Side Request Forgery)

**Endpoint:** `GET /api/fetch?url=<target_url>`

**Mô tả:** Endpoint này không validate URL input, cho phép truy cập internal services và metadata endpoints.

**Test cases:**
```bash
# Test với AWS metadata (sẽ timeout trong lab local)
curl "http://localhost:5000/api/fetch?url=http://169.254.169.254/latest/meta-data/"

# Test với internal services
curl "http://localhost:5000/api/fetch?url=http://metadata-service/"
curl "http://localhost:5000/api/fetch?url=http://vulnerable-service/api/secrets"

# Test với localhost
curl "http://localhost:5000/api/fetch?url=http://localhost:8080"
```

### 2. SQL Injection

**Endpoint:** `GET /api/search?q=<query>`

**Mô tả:** Endpoint này không sanitize input, cho phép thực thi SQL tùy ý.

**Test cases:**
```bash
# Basic SQL injection
curl "http://localhost:5000/api/search?q=admin"

# SQL injection với comment
curl "http://localhost:5000/api/search?q=admin'--"

# SQL injection để lấy tất cả users
curl "http://localhost:5000/api/search?q=admin' OR '1'='1"

# SQL injection với UNION
curl "http://localhost:5000/api/search?q=' UNION SELECT 1,2,3,4 --"
```

### 3. Remote Code Execution (RCE)

**Endpoint:** `POST /api/execute`

**Mô tả:** Endpoint này thực thi command trực tiếp từ user input mà không validate.

**Test cases:**
```bash
# Basic command
curl -X POST http://localhost:5000/api/execute \
  -H "Content-Type: application/json" \
  -d '{"command": "whoami"}'

# List files
curl -X POST http://localhost:5000/api/execute \
  -H "Content-Type: application/json" \
  -d '{"command": "ls -la"}'

# System info
curl -X POST http://localhost:5000/api/execute \
  -H "Content-Type: application/json" \
  -d '{"command": "uname -a"}'
```

### 4. File Upload Vulnerability

**Endpoint:** `POST /api/upload`

**Mô tả:** Endpoint này không validate file type, cho phép upload bất kỳ file nào.

**Test cases:**
```bash
# Upload file (sử dụng form-data)
curl -X POST http://localhost:5000/api/upload \
  -F "file=@/path/to/file"
```

### 5. Information Disclosure

**System Info Endpoint:** `GET /api/system-info`

**Mô tả:** Tiết lộ thông tin hệ thống, environment variables, và process information.

**Test:**
```bash
curl http://localhost:5000/api/system-info
```

**Database Info Endpoint:** `GET /api/db-info`

**Mô tả:** Tiết lộ thông tin về database structure và configuration.

**Test:**
```bash
curl http://localhost:5000/api/db-info
```

## API Endpoints

### Vulnerable Endpoints

- `GET /api/fetch?url=<target>` - SSRF vulnerability
- `GET /api/search?q=<query>` - SQL Injection vulnerability
- `POST /api/execute` - Command Execution vulnerability
- `POST /api/upload` - File Upload vulnerability
- `GET /api/system-info` - System Information Disclosure
- `GET /api/db-info` - Database Information Disclosure

### Normal Endpoints

- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `GET /api/health` - Health check
- `GET /` - API documentation

## Troubleshooting

### Lỗi 500 khi test endpoints

```bash
# Kiểm tra containers
docker-compose ps

# Kiểm tra logs
docker-compose logs backend
docker-compose logs mysql

# Setup database lại
.\setup-database.ps1  # Windows
./setup-database.sh    # Linux/macOS
```

### Database connection failed

```bash
# Restart MySQL container
docker-compose restart mysql

# Chờ MySQL khởi động (khoảng 30 giây)
# Sau đó setup database lại
.\setup-database.ps1
```

### Port conflicts

```bash
# Kiểm tra port đang sử dụng
# Windows
netstat -an | findstr :3000
netstat -an | findstr :5000
netstat -an | findstr :3307

# Linux/macOS
netstat -tulpn | grep :3000
netstat -tulpn | grep :5000
netstat -tulpn | grep :3307

# Dừng và restart
docker-compose down
docker-compose up -d
```

### Backend không kết nối được database

1. Kiểm tra MySQL container đang chạy:
   ```bash
   docker-compose ps mysql
   ```

2. Kiểm tra database đã được tạo:
   ```bash
   docker exec cloud-security-mysql mysql -u root -proot -e "SHOW DATABASES;"
   ```

3. Kiểm tra .env file có đúng cấu hình:
   - DB_HOST=mysql (cho Docker) hoặc localhost (cho local)
   - DB_PORT=3306 (cho Docker) hoặc 3307 (cho local với Docker MySQL)

## Bảo mật và GitHub

### Trước khi push lên GitHub:

1. Đảm bảo không có file `.env` chứa secrets thật
2. Kiểm tra không có thông tin nhạy cảm trong code
3. Xóa tất cả file PoC trong thư mục `uploads/`
4. Xem file `SECURITY.md` để biết thêm chi tiết về các lỗ hổng

### Cấu hình môi trường:

- Copy file `env.example` thành `.env` và cập nhật giá trị phù hợp
- File `.env` đã được thêm vào `.gitignore` và sẽ không được commit
- Các giá trị trong `env.example` là giá trị mặc định cho lab, không phải secrets thật

## License

MIT License - Xem file LICENSE để biết thêm chi tiết

## Contributing

Project này chỉ dành cho mục đích giáo dục. Nếu bạn muốn đóng góp, vui lòng tạo issue hoặc pull request.

## Tài liệu tham khảo

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [OWASP API Security Top 10](https://owasp.org/www-project-api-security/)
- [OWASP SSRF Prevention](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html)
- [Docker Security Best Practices](https://docs.docker.com/engine/security/)
- [MySQL Security](https://dev.mysql.com/doc/refman/8.0/en/security.html)

