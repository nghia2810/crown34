# Cosmic Social Network 🚀

Một mạng xã hội có giao diện vũ trụ đẹp mắt được xây dựng bằng Node.js, Express, MongoDB với kiến trúc OOP.

## ✨ Tính năng

### Xác thực và Bảo mật
- ✅ Đăng ký/Đăng nhập với JWT
- ✅ Xác thực email
- ✅ Quên mật khẩu và đặt lại
- ✅ Rate limiting và bảo mật
- ✅ Refresh token

### Quản lý Hồ sơ
- ✅ Cập nhật thông tin cá nhân
- ✅ Upload avatar và ảnh bìa
- ✅ Thiết lập riêng tư
- ✅ Khóa/Mở khóa tài khoản

### Bài viết
- ✅ Tạo, sửa, xóa bài viết
- ✅ Upload hình ảnh
- ✅ Like, comment, reply
- ✅ Chia sẻ bài viết
- ✅ Hashtag và mention
- ✅ Tìm kiếm bài viết

### Kết bạn & Theo dõi
- ✅ Gửi/Chấp nhận lời mời kết bạn
- ✅ Theo dõi/Bỏ theo dõi
- ✅ Xem bạn chung
- ✅ Chặn người dùng

### Giao diện
- ✅ Giao diện vũ trụ đẹp mắt với Three.js
- ✅ Responsive design
- ✅ Hiệu ứng tương tác

## 🛠️ Công nghệ sử dụng

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** với Mongoose - Database
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Multer** - File uploads
- **Nodemailer** - Email service
- **Express Validator** - Validation

### Frontend
- **HTML5** - Markup
- **CSS3** với Tailwind - Styling
- **JavaScript ES6+** - Logic
- **React** (CDN) - UI Components
- **Three.js** - 3D Graphics

## 📦 Cài đặt

### 1. Clone repository
```bash
git clone <repository-url>
# Cosmic Social Network 🚀

Một mạng xã hội với chủ đề vũ trụ được xây dựng bằng Node.js, Express, MongoDB và React.

## ✨ Tính năng

### 🔐 Xác thực người dùng
- Đăng ký và đăng nhập
- Xác thực email
- Đặt lại mật khẩu
- JWT tokens với refresh token
- Rate limiting cho bảo mật

### 👤 Quản lý hồ sơ
- Cập nhật thông tin cá nhân
- Upload avatar và ảnh bìa
- Tùy chỉnh quyền riêng tư
- Tìm kiếm người dùng

### 📝 Bài viết
- Tạo bài viết với text và hình ảnh
- Like, comment và reply
- Chia sẻ bài viết
- Hashtags và mentions
- Tìm kiếm bài viết
- Feed cá nhân hóa

### 👥 Kết bạn
- Gửi/nhận lời mời kết bạn
- Theo dõi người dùng
- Chặn người dùng
- Gợi ý kết bạn
- Quản lý danh sách bạn bè

## 🛠️ Công nghệ sử dụng

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Multer** - File upload
- **Nodemailer** - Email service
- **Express Validator** - Input validation

### Frontend
- **React** (CDN) - UI library
- **Three.js** - 3D graphics
- **Tailwind CSS** - Styling
- **Vanilla JavaScript** - Core functionality

## 📁 Cấu trúc dự án

```
cosmic-social-network/
├── src/
│   ├── config/
│   │   └── database.js          # Cấu hình database
│   ├── controllers/
│   │   ├── AuthController.js    # Xử lý authentication
│   │   ├── UserController.js    # Xử lý user operations
│   │   ├── PostController.js    # Xử lý post operations
│   │   └── FriendController.js  # Xử lý friend operations
│   ├── middleware/
│   │   ├── auth.js             # Authentication middleware
│   │   └── errorHandler.js     # Error handling
│   ├── models/
│   │   ├── User.js             # User model
│   │   └── Post.js             # Post model
│   ├── routes/
│   │   ├── authRoutes.js       # Authentication routes
│   │   ├── userRoutes.js       # User routes
│   │   ├── postRoutes.js       # Post routes
│   │   └── friendRoutes.js     # Friend routes
│   ├── services/
│   │   └── EmailService.js     # Email service
│   └── utils/
│       └── validation.js       # Validation rules
├── public/                     # Static files
├── uploads/                    # File uploads
├── .env                       # Environment variables
├── server.js                  # Main server file
└── package.json              # Dependencies
```

## 🚀 Cài đặt và chạy

### 1. Clone repository
```bash
git clone <repository-url>
cd cosmic-social-network
```

### 2. Cài đặt dependencies
```bash
npm install
```

### 3. Cấu hình môi trường
Tạo file `.env` với các biến sau:

```env
# Environment
NODE_ENV=development
PORT=3000

# Database
MONGODB_URI=mongodb://localhost:27017/cosmic-social-network

# JWT
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your-refresh-secret-key-here
JWT_REFRESH_EXPIRE=30d

# Email Configuration
EMAIL_FROM=noreply@cosmicsocial.com
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Cloudinary (optional)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Redis (optional)
REDIS_URL=redis://localhost:6379

# Rate Limiting
RATE_LIMIT_REQUESTS=100
RATE_LIMIT_WINDOW=15

# Frontend URL
CLIENT_URL=http://localhost:3000
```

### 4. Khởi động MongoDB
Đảm bảo MongoDB đã được cài đặt và đang chạy:
```bash
mongod
```

### 5. Chạy ứng dụng

#### Development mode
```bash
npm run dev
```

#### Production mode
```bash
npm start
```

Server sẽ chạy tại: `http://localhost:3000`

## 🔗 API Endpoints

### Authentication
- `POST /api/auth/register` - Đăng ký
- `POST /api/auth/login` - Đăng nhập
- `POST /api/auth/logout` - Đăng xuất
- `GET /api/auth/me` - Lấy thông tin user hiện tại
- `POST /api/auth/forgot-password` - Quên mật khẩu
- `POST /api/auth/reset-password` - Đặt lại mật khẩu
- `POST /api/auth/refresh-token` - Làm mới token

### Users
- `GET /api/users/:userId` - Lấy hồ sơ người dùng
- `PUT /api/users/profile` - Cập nhật hồ sơ
- `POST /api/users/upload-avatar` - Upload avatar
- `POST /api/users/upload-cover` - Upload ảnh bìa
- `GET /api/users/search` - Tìm kiếm người dùng

### Posts
- `GET /api/posts` - Lấy feed
- `POST /api/posts` - Tạo bài viết mới
- `GET /api/posts/:postId` - Lấy chi tiết bài viết
- `PUT /api/posts/:postId` - Cập nhật bài viết
- `DELETE /api/posts/:postId` - Xóa bài viết
- `POST /api/posts/:postId/like` - Like/Unlike bài viết
- `POST /api/posts/:postId/comments` - Thêm comment

### Friends
- `POST /api/friends/request/:userId` - Gửi lời mời kết bạn
- `POST /api/friends/accept/:requesterId` - Chấp nhận lời mời
- `DELETE /api/friends/remove/:friendId` - Xóa bạn bè
- `GET /api/friends/requests` - Lấy lời mời kết bạn
- `GET /api/friends/suggestions` - Gợi ý kết bạn

## 🎨 Giao diện

### Trang chính
- **Login** - Đăng nhập với hiệu ứng vũ trụ 3D
- **Register** - Đăng ký tài khoản mới
- **Home** - Trang chủ với feed bài viết
- **Profile** - Trang hồ sơ cá nhân

### Tính năng UI
- Responsive design
- 3D background với Three.js
- Smooth animations
- Dark theme với cosmic colors
- Interactive elements

## 🔧 Development

### Chạy tests
```bash
npm test
```

### Linting
```bash
npm run lint
```

### Database seeding
```bash
npm run seed
```

## 🤝 Contributing

1. Fork repository
2. Tạo feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Tạo Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Your Name**
- GitHub: [@yourusername](https://github.com/yourusername)
- Email: your.email@example.com

## 🙏 Acknowledgments

- [Three.js](https://threejs.org/) cho hiệu ứng 3D tuyệt đẹp
- [Tailwind CSS](https://tailwindcss.com/) cho styling framework
- [MongoDB](https://www.mongodb.com/) cho database
- [Node.js](https://nodejs.org/) community

---

⭐ Đừng quên star repo nếu bạn thích project này!
```

### 2. Cài đặt dependencies
```bash
npm install
```

### 3. Cấu hình môi trường
Sao chép `.env` và cập nhật các thông tin:

```env
NODE_ENV=development
PORT=3000

# Database
MONGODB_URI=mongodb://localhost:27017/cosmic-social-network

# JWT
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your-refresh-secret-key-here
JWT_REFRESH_EXPIRE=30d

# Email (Gmail)
EMAIL_FROM=noreply@cosmicsocial.com
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Frontend URL
CLIENT_URL=http://localhost:3000
```

### 4. Khởi chạy MongoDB
Đảm bảo MongoDB đang chạy trên máy của bạn:
```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod
```

### 5. Chạy ứng dụng
```bash
# Development mode
npm run dev

# Production mode
npm start
```

Ứng dụng sẽ chạy tại: `http://localhost:3000`

## 📁 Cấu trúc thư mục

```
crown7/
├── src/
│   ├── config/
│   │   └── database.js          # Cấu hình database
│   ├── controllers/
│   │   ├── AuthController.js    # Xử lý authentication
│   │   ├── UserController.js    # Quản lý user
│   │   ├── PostController.js    # Xử lý bài viết
│   │   └── FriendController.js  # Quản lý kết bạn
│   ├── middleware/
│   │   ├── auth.js              # Middleware xác thực
│   │   └── errorHandler.js      # Xử lý lỗi
│   ├── models/
│   │   ├── User.js              # Model User
│   │   └── Post.js              # Model Post
│   ├── routes/
│   │   ├── authRoutes.js        # Routes authentication
│   │   ├── userRoutes.js        # Routes user
│   │   ├── postRoutes.js        # Routes bài viết
│   │   └── friendRoutes.js      # Routes kết bạn
│   ├── services/
│   │   └── EmailService.js      # Service gửi email
│   └── utils/
│       └── validation.js        # Validation rules
├── public/                      # Static files
├── uploads/                     # File uploads
│   ├── avatars/
│   ├── covers/
│   └── posts/
├── login.html                   # Trang đăng nhập
├── register.html                # Trang đăng ký
├── home.html                    # Trang chủ
├── forgot-password.html         # Quên mật khẩu
├── server.js                    # Entry point
└── package.json
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - Đăng ký
- `POST /api/auth/login` - Đăng nhập
- `GET /api/auth/me` - Thông tin user hiện tại
- `POST /api/auth/logout` - Đăng xuất
- `POST /api/auth/forgot-password` - Quên mật khẩu
- `POST /api/auth/reset-password` - Đặt lại mật khẩu
- `POST /api/auth/refresh-token` - Làm mới token

### Users
- `GET /api/users/search` - Tìm kiếm user
- `GET /api/users/:id` - Xem profile
- `PUT /api/users/profile` - Cập nhật profile
- `POST /api/users/avatar` - Upload avatar
- `POST /api/users/cover-photo` - Upload ảnh bìa

### Posts
- `GET /api/posts` - Lấy feed
- `POST /api/posts` - Tạo bài viết mới
- `GET /api/posts/:id` - Xem bài viết
- `PUT /api/posts/:id` - Sửa bài viết
- `DELETE /api/posts/:id` - Xóa bài viết
- `POST /api/posts/:id/like` - Like bài viết
- `POST /api/posts/:id/comments` - Comment
- `POST /api/posts/:id/share` - Chia sẻ

### Friends
- `GET /api/friends/requests` - Lời mời kết bạn
- `POST /api/friends/request/:userId` - Gửi lời mời
- `POST /api/friends/accept/:userId` - Chấp nhận
- `POST /api/friends/follow/:userId` - Theo dõi
- `GET /api/friends/:userId/followers` - Người theo dõi

## 🎨 Giao diện

### Trang đăng nhập
- Nền vũ trụ động với Three.js
- Form đăng nhập với validation
- Liên kết mạng xã hội

### Trang chủ
- Feed bài viết realtime
- Sidebar với thông tin user
- Trending hashtags
- Gợi ý kết bạn

### Profile
- Thông tin cá nhân
- Timeline bài viết
- Danh sách bạn bè
- Ảnh và video

## 🔒 Bảo mật

- **JWT Authentication** với refresh token
- **Bcrypt** hash mật khẩu
- **Rate Limiting** chống spam
- **Input Validation** với express-validator
- **Helmet** cho security headers
- **CORS** configuration

## 📧 Email Templates

Hệ thống email đẹp mắt cho:
- ✅ Xác thực tài khoản
- ✅ Đặt lại mật khẩu
- ✅ Chào mừng thành viên mới

## 🚀 Deployment

### Development
```bash
npm run dev
```

### Production
```bash
npm start
```

### Environment Variables
Cần thiết lập các biến môi trường:
- `MONGODB_URI` - URI MongoDB
- `JWT_SECRET` - JWT secret key
- `SMTP_*` - Cấu hình email

## 📱 Responsive Design

Giao diện tương thích với:
- 📱 Mobile devices
- 📟 Tablets
- 💻 Desktop computers
- 🖥️ Large screens

## 🤝 Contributing

1. Fork repository
2. Tạo feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Tạo Pull Request

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.

## 🙋‍♂️ Support

Nếu có vấn đề, hãy tạo issue hoặc liên hệ:
- Email: support@cosmicsocial.com
- GitHub Issues: [Create Issue](https://github.com/your-repo/issues)

## 🌟 Features Coming Soon

- 📹 Video upload và streaming
- 💬 Real-time chat
- 📊 Analytics dashboard
- 🔔 Push notifications
- 🌍 Multi-language support
- 📱 Mobile app

---

Được tạo với ❤️ bởi Crown7 Team 🚀
