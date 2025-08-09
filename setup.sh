#!/bin/bash

# Cosmic Social Network - Development Setup Script

echo "🚀 Setting up Cosmic Social Network..."
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

echo "✅ Node.js found: $(node --version)"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ npm found: $(npm --version)"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✅ Dependencies installed successfully"

# Check if .env file exists
if [ ! -f .env ]; then
    echo "⚠️  .env file not found. Creating from template..."
    cp .env.example .env 2>/dev/null || cat > .env << EOF
# Environment Variables
NODE_ENV=development
PORT=3000

# Database
MONGODB_URI=mongodb://localhost:27017/cosmic-social-network

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key-here-make-it-very-long-and-complex
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your-refresh-secret-key-here-also-make-it-very-long
JWT_REFRESH_EXPIRE=30d

# Email Configuration (for forgot password)
EMAIL_FROM=noreply@cosmicsocial.com
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Cloudinary (for image uploads)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Redis (for caching and sessions)
REDIS_URL=redis://localhost:6379

# Rate Limiting
RATE_LIMIT_REQUESTS=100
RATE_LIMIT_WINDOW=15

# Frontend URL
CLIENT_URL=http://localhost:3000
EOF
    echo "✅ .env file created. Please update it with your configuration."
else
    echo "✅ .env file found"
fi

# Check MongoDB connection
echo "🔍 Checking MongoDB connection..."
if command -v mongosh &> /dev/null; then
    echo "✅ MongoDB shell (mongosh) found"
elif command -v mongo &> /dev/null; then
    echo "✅ MongoDB shell (mongo) found"
else
    echo "⚠️  MongoDB shell not found. Please make sure MongoDB is installed."
    echo "   You can use MongoDB Atlas (cloud) instead of local MongoDB."
fi

# Create necessary directories
echo "📁 Creating directories..."
mkdir -p uploads/avatars
mkdir -p uploads/covers  
mkdir -p uploads/posts
echo "✅ Directories created"

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "📋 Next steps:"
echo "1. Update the .env file with your configuration"
echo "2. Make sure MongoDB is running (or use MongoDB Atlas)"
echo "3. Configure email settings in .env for password reset feature"
echo "4. Run 'npm run dev' to start the development server"
echo "5. Open http://localhost:3000 in your browser"
echo ""
echo "🔗 Useful commands:"
echo "   npm start       - Start production server"
echo "   npm run dev     - Start development server with nodemon"
echo "   npm test        - Run tests"
echo ""
echo "📚 Documentation: Check README.md for detailed instructions"
echo ""
echo "Happy coding! 🚀✨"
