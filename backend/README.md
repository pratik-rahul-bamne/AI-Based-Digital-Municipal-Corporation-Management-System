# Smart Municipal Backend API

Complete backend system for Smart Municipal Web Portal with secure REST APIs, OTP authentication, and comprehensive municipal services management.

## Features

- 🔐 **JWT + OTP Authentication** - Secure login with OTP-based verification
- 👥 **Role-based Access Control** - Citizen and Admin roles
- 📝 **Complaint Management** - Register, track, and manage complaints
- 📢 **Notice Management** - Publish and manage public notices
- 📄 **Certificate Requests** - Birth/Death certificate applications
- 💬 **Feedback System** - Citizen feedback and surveys
- 🤖 **AI Chatbot Logs** - Store and analyze chatbot interactions
- 📧 **Email Notifications** - SMTP-based email notifications
- 🔒 **Security** - Helmet, CORS, SQL injection prevention
- 📊 **Database** - PostgreSQL/MySQL with Sequelize ORM

## Technology Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** PostgreSQL / MySQL
- **ORM:** Sequelize
- **Authentication:** JWT + OTP
- **Password Encryption:** bcryptjs
- **Validation:** express-validator
- **Security:** Helmet, CORS
- **Email:** Nodemailer (SMTP)

## Project Structure

```
smart-municipal-backend/
├── server.js                 # Server entry point
├── app.js                    # Express app configuration
├── package.json              # Dependencies
├── .env.example              # Environment variables template
├── config/                   # Configuration files
│   ├── db.js                # Database configuration
│   ├── jwt.js               # JWT configuration
│   └── mail.js              # Email configuration
├── models/                   # Sequelize models
│   ├── User.js
│   ├── Complaint.js
│   ├── Notice.js
│   ├── Certificate.js
│   ├── Feedback.js
│   └── ChatbotLog.js
├── controllers/              # Business logic
│   ├── auth.controller.js
│   ├── complaint.controller.js
│   ├── notice.controller.js
│   ├── certificate.controller.js
│   ├── feedback.controller.js
│   └── chatbot.controller.js
├── routes/                   # API routes
│   ├── auth.routes.js
│   ├── complaint.routes.js
│   ├── notice.routes.js
│   ├── certificate.routes.js
│   ├── feedback.routes.js
│   └── chatbot.routes.js
├── middleware/               # Custom middleware
│   ├── auth.middleware.js
│   ├── role.middleware.js
│   └── error.middleware.js
├── utils/                    # Utility functions
│   └── validators.js
├── backup/                   # Backup scripts
│   └── backup.js
└── uploads/                  # File uploads directory
    ├── notices/
    ├── certificates/
    └── certificates/issued/
```

## Installation

1. **Clone the repository and navigate to backend directory**
   ```bash
   cd smart-municipal-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` file with your database and email credentials.

4. **Setup database**
   - Create a PostgreSQL or MySQL database
   - Update database credentials in `.env` file

5. **Start the server**
   ```bash
   npm start
   ```
   For development with auto-reload:
   ```bash
   npm run dev
   ```

## Environment Variables

See `.env.example` for all required environment variables:

- `DB_DIALECT` - Database type (postgres/mysql)
- `DB_HOST` - Database host
- `DB_PORT` - Database port
- `DB_NAME` - Database name
- `DB_USER` - Database user
- `DB_PASSWORD` - Database password
- `JWT_SECRET` - Secret key for JWT tokens
- `SMTP_HOST` - SMTP server host
- `SMTP_USER` - SMTP username
- `SMTP_PASSWORD` - SMTP password

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new citizen
- `POST /api/auth/request-otp` - Request OTP for login
- `POST /api/auth/verify-otp` - Verify OTP and login
- `POST /api/auth/login` - Traditional password login
- `GET /api/auth/profile` - Get user profile (Protected)
- `PUT /api/auth/profile` - Update profile (Protected)
- `PUT /api/auth/change-password` - Change password (Protected)

### Complaints
- `POST /api/complaints` - Create complaint (Citizen)
- `GET /api/complaints/my-complaints` - Get my complaints (Citizen)
- `GET /api/complaints/:id` - Get complaint by ID
- `GET /api/complaints` - Get all complaints (Admin)
- `PUT /api/complaints/:id/status` - Update complaint status (Admin)
- `GET /api/complaints/stats/overview` - Get complaint statistics (Admin)

### Notices
- `GET /api/notices/active` - Get active notices (Public)
- `GET /api/notices/:id` - Get notice by ID (Public)
- `POST /api/notices` - Create notice (Admin)
- `GET /api/notices/admin/all` - Get all notices (Admin)
- `PUT /api/notices/:id` - Update notice (Admin)
- `DELETE /api/notices/:id` - Delete notice (Admin)

### Certificates
- `POST /api/certificates/apply` - Apply for certificate (Citizen)
- `GET /api/certificates/my-certificates` - Get my certificates (Citizen)
- `GET /api/certificates/:id` - Get certificate by ID
- `GET /api/certificates` - Get all certificates (Admin)
- `PUT /api/certificates/:id/status` - Update certificate status (Admin)
- `GET /api/certificates/stats/overview` - Get certificate statistics (Admin)

### Feedback
- `POST /api/feedback` - Submit feedback (Public/Anonymous)
- `GET /api/feedback/my-feedback` - Get my feedback (Citizen)
- `GET /api/feedback` - Get all feedback (Admin)
- `GET /api/feedback/stats/overview` - Get feedback statistics (Admin)
- `PUT /api/feedback/:id/review` - Review feedback (Admin)

### Chatbot
- `POST /api/chatbot/log` - Log chatbot interaction (Public)
- `GET /api/chatbot/conversation/:sessionId` - Get conversation history
- `GET /api/chatbot/my-logs` - Get my chatbot logs (Citizen)
- `PUT /api/chatbot/log/:id/feedback` - Update log feedback (Citizen)
- `GET /api/chatbot/logs` - Get all chatbot logs (Admin)
- `GET /api/chatbot/stats/overview` - Get chatbot statistics (Admin)

## Database Backup

Run manual backup:
```bash
node backup/backup.js
```

Schedule daily backups using cron (Linux/Mac):
```bash
# Add to crontab (runs daily at 2 AM)
0 2 * * * cd /path/to/smart-municipal-backend && node backup/backup.js
```

## Security Features

- ✅ Password encryption with bcrypt
- ✅ JWT token authentication
- ✅ Role-based authorization
- ✅ SQL injection prevention (Sequelize ORM)
- ✅ Helmet security headers
- ✅ CORS configuration
- ✅ Rate limiting
- ✅ Input validation
- ✅ File upload restrictions

## Development

- The server runs on `http://localhost:3000` by default
- Database models are automatically synced in development mode
- Use `npm run dev` for development with nodemon

## Production Deployment

1. Set `NODE_ENV=production` in `.env`
2. Use a strong `JWT_SECRET` (minimum 32 characters)
3. Configure proper database credentials
4. Set up SMTP for email notifications
5. Configure CORS with your frontend URL
6. Set up daily database backups
7. Use a process manager like PM2

## License

ISC

## Author

Smart Municipal Corporation Backend Team






