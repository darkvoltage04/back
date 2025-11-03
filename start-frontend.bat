@echo off
echo ========================================
echo   QuanTech LAMS - Frontend Startup
echo ========================================
echo.

REM Check if node_modules exists
if not exist "node_modules\" (
    echo [ERROR] node_modules not found!
    echo.
    echo Please run: npm install
    echo.
    pause
    exit /b 1
)

echo [INFO] Starting Angular Development Server...
echo [INFO] URL: http://localhost:4200
echo.
echo [IMPORTANT] Make sure the backend is running on port 8080
echo            Backend location: ..\lams\
echo            Backend command: .\mvnw.cmd spring-boot:run
echo.
echo ========================================
echo   Press Ctrl+C to stop the server
echo ========================================
echo.

npm start
