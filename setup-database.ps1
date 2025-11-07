# Cloud Security Lab - Database Setup Script (PowerShell)
# =====================================================

Write-Host "Cloud Security Lab - Database Setup Script" -ForegroundColor Green
Write-Host "==============================================" -ForegroundColor Green

param(
    [string]$Mode = "docker",
    [string]$User = "root",
    [string]$Password = "root",
    [string]$Host = "localhost",
    [int]$Port = 3306,
    [string]$Database = "security_lab"
)

if ($Mode -eq "docker") {
    Write-Host "Setting up database with Docker Compose..." -ForegroundColor Yellow
    
    # Kiểm tra containers có chạy không
    Write-Host "Checking containers..." -ForegroundColor Yellow
    docker-compose ps
    
    # Chờ MySQL khởi động
    Write-Host "Waiting for MySQL to be ready (30 seconds)..." -ForegroundColor Yellow
    Start-Sleep -Seconds 30
    
    # Kiểm tra MySQL có sẵn sàng không
    Write-Host "Testing MySQL connection..." -ForegroundColor Yellow
    docker exec cloud-security-mysql mysql -u root -proot -e "SELECT 1;" 2>$null
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "MySQL is ready!" -ForegroundColor Green
    } else {
        Write-Host "MySQL is not ready yet. Waiting more..." -ForegroundColor Red
        Start-Sleep -Seconds 10
    }
    
    # Import schema
    Write-Host "Importing database schema..." -ForegroundColor Yellow
    Get-Content database/schema.sql | docker exec -i cloud-security-mysql mysql -u root -proot security_lab
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Schema imported successfully!" -ForegroundColor Green
    } else {
        Write-Host "Schema import failed!" -ForegroundColor Red
    }
    
    # Import data
    Write-Host "Importing sample data..." -ForegroundColor Yellow
    Get-Content database/data.sql | docker exec -i cloud-security-mysql mysql -u root -proot security_lab
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Data imported successfully!" -ForegroundColor Green
    } else {
        Write-Host "Data import failed!" -ForegroundColor Red
    }
    
    # Test database
    Write-Host "Testing database..." -ForegroundColor Yellow
    docker exec cloud-security-mysql mysql -u root -proot security_lab -e "SELECT COUNT(*) as user_count FROM users;"
    
    Write-Host ""
    Write-Host "Database setup complete!" -ForegroundColor Green
    Write-Host "Frontend: http://localhost:3000" -ForegroundColor Cyan
    Write-Host "Backend API: http://localhost:5000" -ForegroundColor Cyan
    Write-Host "MySQL: localhost:3307" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Test endpoints:" -ForegroundColor Yellow
    Write-Host "  - System Info: curl http://localhost:5000/api/system-info" -ForegroundColor White
    Write-Host "  - DB Info: curl http://localhost:5000/api/db-info" -ForegroundColor White
    Write-Host "  - Users: curl http://localhost:5000/api/users" -ForegroundColor White
    Write-Host ""
} else {
    Write-Host "Setting up local MySQL database (no Docker)..." -ForegroundColor Yellow
    
    # Create database
    & mysql -h $Host -P $Port -u $User -p$Password -e "CREATE DATABASE IF NOT EXISTS $Database;"
    if ($LASTEXITCODE -ne 0) { Write-Host "Create database failed" -ForegroundColor Red; exit 1 }
    
    # Import schema
    Get-Content database/schema.sql | mysql -h $Host -P $Port -u $User -p$Password $Database
    if ($LASTEXITCODE -ne 0) { Write-Host "Schema import failed" -ForegroundColor Red; exit 1 }
    
    # Import data
    Get-Content database/data.sql | mysql -h $Host -P $Port -u $User -p$Password $Database
    if ($LASTEXITCODE -ne 0) { Write-Host "Data import failed" -ForegroundColor Red; exit 1 }
    
    Write-Host "Database setup complete!" -ForegroundColor Green
    Write-Host "Frontend: http://localhost:3000" -ForegroundColor Cyan
    Write-Host "Backend API: http://localhost:5000" -ForegroundColor Cyan
}