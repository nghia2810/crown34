const nodemailer = require('nodemailer');

class EmailService {
    constructor() {
        this.transporter = this.createTransporter();
    }

    createTransporter() {
        // Use production email service based on EMAIL_SERVICE setting
        if (process.env.EMAIL_SERVICE === 'production') {
            return nodemailer.createTransport({
                host: process.env.SMTP_HOST,
                port: parseInt(process.env.SMTP_PORT),
                secure: process.env.SMTP_PORT == 465, // true for 465, false for other ports
                auth: {
                    user: process.env.SMTP_USER,
                    pass: process.env.SMTP_PASS
                }
            });
        } else {
            // Development - use Ethereal Email for testing
            return nodemailer.createTransport({
                host: 'smtp.ethereal.email',
                port: 587,
                auth: {
                    user: 'ethereal.user@ethereal.email',
                    pass: 'ethereal.pass'
                }
            });
        }
    }

    async sendEmail(options) {
        try {
            const mailOptions = {
                from: `${process.env.EMAIL_FROM_NAME || 'Cosmic Social'} <${process.env.EMAIL_FROM}>`,
                to: options.email,
                subject: options.subject,
                html: options.html,
                text: options.text
            };

            const info = await this.transporter.sendMail(mailOptions);

            if (process.env.NODE_ENV === 'development') {
                console.log('Email sent:', nodemailer.getTestMessageUrl(info));
            }

            return info;
        } catch (error) {
            console.error('Email sending error:', error);
            throw error;
        }
    }

    async sendEmailVerification(email, data) {
        const { name, verifyURL } = data;

        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Xác thực Email - Cosmic Social</title>
                <style>
                    body {
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                        line-height: 1.6;
                        margin: 0;
                        padding: 0;
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        min-height: 100vh;
                    }
                    .container {
                        max-width: 600px;
                        margin: 0 auto;
                        padding: 20px;
                    }
                    .email-card {
                        background: white;
                        border-radius: 20px;
                        overflow: hidden;
                        box-shadow: 0 20px 40px rgba(0,0,0,0.1);
                    }
                    .header {
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        color: white;
                        text-align: center;
                        padding: 40px 20px;
                    }
                    .header h1 {
                        margin: 0;
                        font-size: 28px;
                        font-weight: 600;
                    }
                    .content {
                        padding: 40px 30px;
                        text-align: center;
                    }
                    .welcome-text {
                        font-size: 18px;
                        color: #333;
                        margin-bottom: 30px;
                    }
                    .verify-btn {
                        display: inline-block;
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        color: white;
                        text-decoration: none;
                        padding: 15px 40px;
                        border-radius: 50px;
                        font-weight: 600;
                        font-size: 16px;
                        margin: 20px 0;
                        transition: transform 0.2s;
                    }
                    .verify-btn:hover {
                        transform: translateY(-2px);
                    }
                    .footer {
                        background: #f8f9fa;
                        padding: 30px;
                        text-align: center;
                        color: #666;
                        font-size: 14px;
                    }
                    .footer a {
                        color: #667eea;
                        text-decoration: none;
                    }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="email-card">
                        <div class="header">
                            <h1>🚀 Chào mừng đến Cosmic Social!</h1>
                        </div>
                        <div class="content">
                            <p class="welcome-text">Xin chào <strong>${name}</strong>!</p>
                            <p>Cảm ơn bạn đã đăng ký tài khoản Cosmic Social. Để hoàn tất quá trình đăng ký, vui lòng xác thực địa chỉ email của bạn.</p>
                            
                            <a href="${verifyURL}" class="verify-btn">Xác Thực Email</a>
                            
                            <p style="margin-top: 30px; font-size: 14px; color: #666;">
                                Nếu bạn không thể nhấn vào nút trên, vui lòng copy và paste link sau vào trình duyệt:
                            </p>
                            <p style="font-size: 14px; word-break: break-all; color: #667eea;">
                                ${verifyURL}
                            </p>
                            
                            <p style="margin-top: 30px; font-size: 14px; color: #666;">
                                Link này sẽ hết hạn sau 24 giờ.
                            </p>
                        </div>
                        <div class="footer">
                            <p>Nếu bạn không tạo tài khoản này, vui lòng bỏ qua email này.</p>
                            <p>&copy; 2025 Cosmic Social. Tất cả quyền được bảo lưu.</p>
                        </div>
                    </div>
                </div>
            </body>
            </html>
        `;

        const text = `
            Chào mừng đến Cosmic Social!
            
            Xin chào ${name}!
            
            Cảm ơn bạn đã đăng ký tài khoản Cosmic Social. Để hoàn tất quá trình đăng ký, vui lòng xác thực địa chỉ email của bạn bằng cách truy cập link sau:
            
            ${verifyURL}
            
            Link này sẽ hết hạn sau 24 giờ.
            
            Nếu bạn không tạo tài khoản này, vui lòng bỏ qua email này.
            
            Trân trọng,
            Cosmic Social Team
        `;

        return await this.sendEmail({
            email,
            subject: 'Xác thực tài khoản Cosmic Social',
            html,
            text
        });
    }

    async sendPasswordReset(email, data) {
        const { name, resetURL } = data;

        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Đặt lại mật khẩu - Cosmic Social</title>
                <style>
                    body {
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                        line-height: 1.6;
                        margin: 0;
                        padding: 0;
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        min-height: 100vh;
                    }
                    .container {
                        max-width: 600px;
                        margin: 0 auto;
                        padding: 20px;
                    }
                    .email-card {
                        background: white;
                        border-radius: 20px;
                        overflow: hidden;
                        box-shadow: 0 20px 40px rgba(0,0,0,0.1);
                    }
                    .header {
                        background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%);
                        color: white;
                        text-align: center;
                        padding: 40px 20px;
                    }
                    .header h1 {
                        margin: 0;
                        font-size: 28px;
                        font-weight: 600;
                    }
                    .content {
                        padding: 40px 30px;
                        text-align: center;
                    }
                    .reset-text {
                        font-size: 18px;
                        color: #333;
                        margin-bottom: 30px;
                    }
                    .reset-btn {
                        display: inline-block;
                        background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%);
                        color: white;
                        text-decoration: none;
                        padding: 15px 40px;
                        border-radius: 50px;
                        font-weight: 600;
                        font-size: 16px;
                        margin: 20px 0;
                        transition: transform 0.2s;
                    }
                    .reset-btn:hover {
                        transform: translateY(-2px);
                    }
                    .warning {
                        background: #fff3cd;
                        border: 1px solid #ffeaa7;
                        color: #856404;
                        padding: 15px;
                        border-radius: 10px;
                        margin: 20px 0;
                        font-size: 14px;
                    }
                    .footer {
                        background: #f8f9fa;
                        padding: 30px;
                        text-align: center;
                        color: #666;
                        font-size: 14px;
                    }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="email-card">
                        <div class="header">
                            <h1>🔐 Đặt lại mật khẩu</h1>
                        </div>
                        <div class="content">
                            <p class="reset-text">Xin chào <strong>${name}</strong>!</p>
                            <p>Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản Cosmic Social của bạn.</p>
                            
                            <a href="${resetURL}" class="reset-btn">Đặt Lại Mật Khẩu</a>
                            
                            <div class="warning">
                                <strong>⚠️ Lưu ý bảo mật:</strong>
                                <br>Link này chỉ có hiệu lực trong 10 phút. Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này.
                            </div>
                            
                            <p style="margin-top: 30px; font-size: 14px; color: #666;">
                                Nếu bạn không thể nhấn vào nút trên, vui lòng copy và paste link sau vào trình duyệt:
                            </p>
                            <p style="font-size: 14px; word-break: break-all; color: #ff6b6b;">
                                ${resetURL}
                            </p>
                        </div>
                        <div class="footer">
                            <p>Để bảo vệ tài khoản của bạn, không chia sẻ email này với bất kỳ ai.</p>
                            <p>&copy; 2025 Cosmic Social. Tất cả quyền được bảo lưu.</p>
                        </div>
                    </div>
                </div>
            </body>
            </html>
        `;

        const text = `
            Đặt lại mật khẩu - Cosmic Social
            
            Xin chào ${name}!
            
            Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản Cosmic Social của bạn.
            
            Vui lòng truy cập link sau để đặt lại mật khẩu:
            ${resetURL}
            
            Link này chỉ có hiệu lực trong 10 phút.
            
            Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này.
            
            Trân trọng,
            Cosmic Social Team
        `;

        return await this.sendEmail({
            email,
            subject: 'Đặt lại mật khẩu Cosmic Social',
            html,
            text
        });
    }

    async sendWelcomeEmail(email, data) {
        const { name } = data;

        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Chào mừng - Cosmic Social</title>
                <style>
                    body {
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                        line-height: 1.6;
                        margin: 0;
                        padding: 0;
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        min-height: 100vh;
                    }
                    .container {
                        max-width: 600px;
                        margin: 0 auto;
                        padding: 20px;
                    }
                    .email-card {
                        background: white;
                        border-radius: 20px;
                        overflow: hidden;
                        box-shadow: 0 20px 40px rgba(0,0,0,0.1);
                    }
                    .header {
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        color: white;
                        text-align: center;
                        padding: 40px 20px;
                    }
                    .content {
                        padding: 40px 30px;
                        text-align: center;
                    }
                    .feature {
                        background: #f8f9fa;
                        padding: 20px;
                        border-radius: 10px;
                        margin: 20px 0;
                        text-align: left;
                    }
                    .footer {
                        background: #f8f9fa;
                        padding: 30px;
                        text-align: center;
                        color: #666;
                        font-size: 14px;
                    }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="email-card">
                        <div class="header">
                            <h1>🎉 Chào mừng đến vũ trụ Cosmic!</h1>
                        </div>
                        <div class="content">
                            <p style="font-size: 18px;">Xin chào <strong>${name}</strong>!</p>
                            
                            <p>Chúc mừng bạn đã chính thức trở thành thành viên của Cosmic Social! Hành trình khám phá vũ trụ mạng xã hội của bạn bắt đầu từ đây.</p>
                            
                            <div class="feature">
                                <h3>🌟 Những điều bạn có thể làm:</h3>
                                <ul>
                                    <li>Chia sẻ khoảnh khắc đặc biệt với bạn bè</li>
                                    <li>Kết nối với những người có cùng sở thích</li>
                                    <li>Khám phá nội dung thú vị từ cộng đồng</li>
                                    <li>Tham gia các cuộc thảo luận sôi nổi</li>
                                </ul>
                            </div>
                            
                            <p>Hãy bắt đầu bằng cách hoàn thiện hồ sơ của bạn và tìm kiếm bạn bè!</p>
                        </div>
                        <div class="footer">
                            <p>Cần hỗ trợ? Liên hệ với chúng tôi bất cứ lúc nào!</p>
                            <p>&copy; 2025 Cosmic Social. Tất cả quyền được bảo lưu.</p>
                        </div>
                    </div>
                </div>
            </body>
            </html>
        `;

        return await this.sendEmail({
            email,
            subject: 'Chào mừng đến Cosmic Social! 🚀',
            html
        });
    }
}

module.exports = new EmailService();
