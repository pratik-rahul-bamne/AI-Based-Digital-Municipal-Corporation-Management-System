# Backend Folder Structure

```
smart-municipal-backend/
├── server.js                    # Server entry point - starts Express server
├── app.js                       # Express app configuration and middleware
├── package.json                 # Node.js dependencies and scripts
├── .env.example                 # Environment variables template
├── .gitignore                   # Git ignore rules
├── README.md                    # Project documentation
│
├── config/                      # Configuration files
│   ├── db.js                   # Database connection (Sequelize)
│   ├── jwt.js                  # JWT token generation/verification
│   └── mail.js                 # SMTP email configuration
│
├── models/                      # Sequelize database models
│   ├── User.js                 # User model (citizen/admin)
│   ├── Complaint.js           # Complaint model
│   ├── Notice.js              # Notice model
│   ├── Certificate.js         # Certificate model (birth/death)
│   ├── Feedback.js            # Feedback model
│   └── ChatbotLog.js          # Chatbot interaction logs
│
├── controllers/                 # Business logic controllers
│   ├── auth.controller.js     # Authentication (register, login, OTP)
│   ├── complaint.controller.js # Complaint management
│   ├── notice.controller.js    # Notice management
│   ├── certificate.controller.js # Certificate requests
│   ├── feedback.controller.js # Feedback submission
│   └── chatbot.controller.js  # Chatbot log management
│
├── routes/                      # API route definitions
│   ├── auth.routes.js         # Authentication routes
│   ├── complaint.routes.js    # Complaint routes
│   ├── notice.routes.js       # Notice routes
│   ├── certificate.routes.js # Certificate routes
│   ├── feedback.routes.js    # Feedback routes
│   └── chatbot.routes.js     # Chatbot routes
│
├── middleware/                  # Custom middleware
│   ├── auth.middleware.js     # JWT authentication
│   ├── role.middleware.js     # Role-based authorization
│   └── error.middleware.js    # Error handling
│
├── utils/                       # Utility functions
│   └── validators.js          # Express-validator rules
│
├── backup/                      # Database backup scripts
│   └── backup.js              # Daily backup script
│
└── uploads/                     # File uploads directory
    ├── notices/                # Notice attachments
    ├── certificates/          # Certificate documents
    └── certificates/issued/   # Issued certificate files
```

## Key Files Description

### Core Files
- **server.js**: Entry point that initializes database, starts Express server
- **app.js**: Express application setup with middleware, routes, error handling

### Configuration
- **config/db.js**: Sequelize database connection and sync
- **config/jwt.js**: JWT token generation and verification
- **config/mail.js**: Nodemailer SMTP configuration for emails

### Models (Database Tables)
- **User**: Stores citizen and admin user accounts
- **Complaint**: Citizen complaints with status tracking
- **Notice**: Public notices published by admin
- **Certificate**: Birth/death certificate applications
- **Feedback**: Citizen feedback and survey responses
- **ChatbotLog**: AI chatbot interaction logs

### Controllers (Business Logic)
Each controller handles CRUD operations and business logic for its domain:
- Authentication: Registration, OTP login, password management
- Complaints: Create, track, update status (admin)
- Notices: Publish, retrieve active notices
- Certificates: Apply, track, approve/issue (admin)
- Feedback: Submit, view, review (admin)
- Chatbot: Log interactions, retrieve statistics

### Routes (API Endpoints)
RESTful API routes with validation and authentication:
- `/api/auth/*` - Authentication endpoints
- `/api/complaints/*` - Complaint endpoints
- `/api/notices/*` - Notice endpoints
- `/api/certificates/*` - Certificate endpoints
- `/api/feedback/*` - Feedback endpoints
- `/api/chatbot/*` - Chatbot endpoints

### Middleware
- **auth.middleware.js**: Verifies JWT tokens, attaches user to request
- **role.middleware.js**: Checks user roles (citizen/admin)
- **error.middleware.js**: Centralized error handling

### Utilities
- **validators.js**: Express-validator rules for request validation

### Backup
- **backup.js**: Database backup script (PostgreSQL/MySQL)






