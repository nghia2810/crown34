@echo off
:: Cosmic Social Network - Development Setup Script for Windows

echo 🚀 Setting up Cosmic Social Network...
echo.

:: Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js first.
    pause
    exit /b 1
)

echo ✅ Node.js found
node --version

:: Check if npm is installed
where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ npm is not installed. Please install npm first.
    pause
    exit /b 1
)

echo ✅ npm found
npm --version

:: Install dependencies
echo.
echo 📦 Installing dependencies...
call npm install

if %errorlevel% neq 0 (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)

echo ✅ Dependencies installed successfully

:: Check if .env file exists
if not exist .env (
    echo.
    echo ⚠️  .env file not found. Creating from template...
    (
        echo # Environment Variables
        echo NODE_ENV=development
        echo PORT=3000
        echo.
        echo # Database
        echo MONGODB_URI=mongodb://localhost:27017/cosmic-social-network
        echo.
        echo # JWT Secret
        echo JWT_SECRET=your-super-secret-jwt-key-here-make-it-very-long-and-complex
        echo JWT_EXPIRE=7d
        echo JWT_REFRESH_SECRET=your-refresh-secret-key-here-also-make-it-very-long
        echo JWT_REFRESH_EXPIRE=30d
        echo.
        echo # Email Configuration ^(for forgot password^)
        echo EMAIL_FROM=noreply@cosmicsocial.com
        echo SMTP_HOST=smtp.gmail.com
        echo SMTP_PORT=587
        echo SMTP_USER=your-email@gmail.com
        echo SMTP_PASS=your-app-password
        echo.
        echo # Cloudinary ^(for image uploads^)
        echo CLOUDINARY_CLOUD_NAME=your-cloud-name
        echo CLOUDINARY_API_KEY=your-api-key
        echo CLOUDINARY_API_SECRET=your-api-secret
        echo.
        echo # Redis ^(for caching and sessions^)
        echo REDIS_URL=redis://localhost:6379
        echo.
        echo # Rate Limiting
        echo RATE_LIMIT_REQUESTS=100
        echo RATE_LIMIT_WINDOW=15
        echo.
        echo # Frontend URL
        echo CLIENT_URL=http://localhost:3000
    ) > .env
    echo ✅ .env file created. Please update it with your configuration.
) else (
    echo ✅ .env file found
)

:: Create necessary directories
echo.
echo 📁 Creating directories...
if not exist uploads mkdir uploads
if not exist uploads\avatars mkdir uploads\avatars
if not exist uploads\covers mkdir uploads\covers
if not exist uploads\posts mkdir uploads\posts
echo ✅ Directories created

echo.
echo 🎉 Setup completed successfully!
echo.
echo 📋 Next steps:
echo 1. Update the .env file with your configuration
echo 2. Make sure MongoDB is running ^(or use MongoDB Atlas^)
echo 3. Configure email settings in .env for password reset feature
echo 4. Run 'npm run dev' to start the development server
echo 5. Open http://localhost:3000 in your browser
echo.
echo 🔗 Useful commands:
echo    npm start       - Start production server
echo    npm run dev     - Start development server with nodemon
echo    npm test        - Run tests
echo.
echo 📚 Documentation: Check README.md for detailed instructions
echo.
echo Happy coding! 🚀✨
echo.
pause
