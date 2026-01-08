# Smart Municipal Corporation — Complete API Reference

**Version:** 1.0.0 | **Base URL:** `http://localhost:5000/api`

---

## Table of Contents
1. [Authentication Endpoints](#authentication)
2. [Complaint Management](#complaints)
3. [Predictions & Analytics](#predictions)
4. [Certificates](#certificates)
5. [Feedback](#feedback)
6. [Error Responses](#error-responses)
7. [Rate Limiting](#rate-limiting)
8. [Example Workflows](#example-workflows)

---

## Authentication

### 1. User Registration

**Endpoint:** `POST /api/auth/register`

**Description:** Create a new user account (citizen or admin)

**Request Body:**
```json
{
  "fullName": "Rajesh Kumar",
  "email": "rajesh@example.com",
  "password": "SecurePass123!",
  "phone": "+91-9876543210",
  "ward": "Ward-A1",
  "role": "citizen"
}
```

**Validation Rules:**
- `fullName`: 2-100 characters, letters + spaces only
- `email`: Valid email format, unique in database
- `password`: Minimum 8 characters, must include uppercase, lowercase, number, special character
- `phone`: Valid phone number format (optional)
- `ward`: Alphanumeric (optional)
- `role`: Either `"citizen"` or `"admin"` (default: `"citizen"`)

**Response (Success - 201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": "usr_123abc",
    "email": "rajesh@example.com",
    "fullName": "Rajesh Kumar",
    "role": "citizen",
    "ward": "Ward-A1",
    "createdAt": "2025-01-07T10:30:00Z"
  },
  "tokens": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Response (Validation Error - 400):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "password",
      "message": "Password must contain at least one uppercase letter"
    },
    {
      "field": "email",
      "message": "Email already registered"
    }
  ],
  "timestamp": "2025-01-07T10:30:00Z"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Rajesh Kumar",
    "email": "rajesh@example.com",
    "password": "SecurePass123!",
    "phone": "+91-9876543210",
    "ward": "Ward-A1"
  }'
```

---

### 2. User Login

**Endpoint:** `POST /api/auth/login`

**Description:** Authenticate user and receive tokens

**Request Body:**
```json
{
  "email": "rajesh@example.com",
  "password": "SecurePass123!"
}
```

**Response (Success - 200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "id": "usr_123abc",
    "email": "rajesh@example.com",
    "fullName": "Rajesh Kumar",
    "role": "citizen",
    "ward": "Ward-A1"
  },
  "tokens": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Response (Invalid Credentials - 401):**
```json
{
  "success": false,
  "message": "Invalid email or password",
  "timestamp": "2025-01-07T10:35:00Z"
}
```

**Rate Limit:** 5 attempts per 15 minutes  
**Rate Limit Error (429):**
```json
{
  "success": false,
  "message": "Too many login attempts. Please try again after 15 minutes.",
  "retryAfter": 900
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "rajesh@example.com",
    "password": "SecurePass123!"
  }'
```

---

### 3. Refresh Access Token

**Endpoint:** `POST /api/auth/refresh-token`

**Description:** Get new access token using refresh token (access token expires in 15 minutes)

**Headers:**
```
Authorization: Bearer <refreshToken>
```

**Response (Success - 200):**
```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": "15m"
  }
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:5000/api/auth/refresh-token \
  -H "Authorization: Bearer <refreshToken>"
```

---

### 4. Request Password Reset

**Endpoint:** `POST /api/auth/forgot-password`

**Description:** Initiate password reset flow (sends email with reset link)

**Request Body:**
```json
{
  "email": "rajesh@example.com"
}
```

**Response (Success - 200):**
```json
{
  "success": true,
  "message": "Password reset link sent to your email. Link expires in 1 hour."
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:5000/api/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email": "rajesh@example.com"}'
```

---

## Complaints

### 1. Create Complaint

**Endpoint:** `POST /api/complaints`

**Authentication:** Required (Bearer token)

**Description:** File a new complaint (automatically enriched with AI predictions)

**Request Body:**
```json
{
  "category": "water_shortage",
  "title": "No water supply in residential area",
  "description": "No water in taps for 3 days. Emergency situation.",
  "location": "Ward-A1, Sector 5",
  "priority": "urgent",
  "attachments": ["file1.jpg", "file2.jpg"]
}
```

**Validation Rules:**
- `category`: One of `["water_shortage", "garbage", "pothole", "street_light", "other"]`
- `title`: 5-200 characters
- `description`: 20-5000 characters
- `location`: 5-200 characters
- `priority`: Optional, one of `["low", "medium", "high", "urgent"]` (AI may override)
- `attachments`: Array of file URLs (optional, max 5 files)

**Response (Success - 201):**
```json
{
  "success": true,
  "message": "Complaint registered successfully",
  "data": {
    "id": "cmp_xyz789",
    "category": "water_shortage",
    "title": "No water supply in residential area",
    "description": "No water in taps for 3 days. Emergency situation.",
    "location": "Ward-A1, Sector 5",
    "status": "pending",
    "priority": "urgent",
    "createdBy": "usr_123abc",
    "createdAt": "2025-01-07T11:00:00Z",
    "prediction": {
      "waterRiskScore": 0.87,
      "garbageRiskScore": 0.23,
      "overallRiskScore": 0.81,
      "suggestedPriority": "urgent",
      "explanation": "Ward-A1 has 87% risk for water shortage. Historical data: 12 similar complaints in past 30 days."
    }
  }
}
```

**Response (Validation Error - 400):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "title",
      "message": "Title must be between 5 and 200 characters"
    },
    {
      "field": "category",
      "message": "Invalid category. Must be one of: water_shortage, garbage, pothole, street_light, other"
    }
  ],
  "timestamp": "2025-01-07T11:00:00Z"
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:5000/api/complaints \
  -H "Authorization: Bearer <accessToken>" \
  -H "Content-Type: application/json" \
  -d '{
    "category": "water_shortage",
    "title": "No water supply in residential area",
    "description": "No water in taps for 3 days. Emergency situation.",
    "location": "Ward-A1, Sector 5",
    "priority": "urgent"
  }'
```

---

### 2. Get All Complaints

**Endpoint:** `GET /api/complaints`

**Authentication:** Required (Bearer token)

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Results per page (default: 10, max: 50)
- `status`: Filter by status (pending, in_progress, resolved)
- `priority`: Filter by priority (low, medium, high, urgent)
- `category`: Filter by category
- `ward`: Filter by ward
- `sortBy`: Sort field (createdAt, priority, status; default: createdAt)
- `sortOrder`: asc or desc (default: desc)

**Response (Success - 200):**
```json
{
  "success": true,
  "message": "Complaints retrieved successfully",
  "data": [
    {
      "id": "cmp_xyz789",
      "category": "water_shortage",
      "title": "No water supply in residential area",
      "status": "in_progress",
      "priority": "urgent",
      "location": "Ward-A1, Sector 5",
      "createdAt": "2025-01-07T11:00:00Z",
      "updatedAt": "2025-01-07T12:30:00Z",
      "prediction": {
        "waterRiskScore": 0.87,
        "overallRiskScore": 0.81,
        "suggestedPriority": "urgent"
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 45,
    "pages": 5
  }
}
```

**cURL Example:**
```bash
curl -X GET "http://localhost:5000/api/complaints?status=pending&priority=urgent&limit=20" \
  -H "Authorization: Bearer <accessToken>"
```

---

### 3. Get Single Complaint

**Endpoint:** `GET /api/complaints/:id`

**Authentication:** Required (Bearer token)

**Response (Success - 200):**
```json
{
  "success": true,
  "message": "Complaint retrieved successfully",
  "data": {
    "id": "cmp_xyz789",
    "category": "water_shortage",
    "title": "No water supply in residential area",
    "description": "No water in taps for 3 days. Emergency situation.",
    "location": "Ward-A1, Sector 5",
    "status": "in_progress",
    "priority": "urgent",
    "createdBy": "usr_123abc",
    "createdAt": "2025-01-07T11:00:00Z",
    "updatedAt": "2025-01-07T12:30:00Z",
    "attachments": ["url/to/file1.jpg", "url/to/file2.jpg"],
    "prediction": {
      "waterRiskScore": 0.87,
      "garbageRiskScore": 0.23,
      "overallRiskScore": 0.81,
      "suggestedPriority": "urgent",
      "explanation": "Ward-A1 has 87% risk for water shortage..."
    },
    "notes": "Work in progress. Water pipes being repaired.",
    "assignedTo": "admin_456def"
  }
}
```

**cURL Example:**
```bash
curl -X GET http://localhost:5000/api/complaints/cmp_xyz789 \
  -H "Authorization: Bearer <accessToken>"
```

---

### 4. Update Complaint Status

**Endpoint:** `PATCH /api/complaints/:id/status`

**Authentication:** Required (Bearer token, admin only)

**Request Body:**
```json
{
  "status": "resolved",
  "notes": "Water pipes repaired. Supply restored."
}
```

**Validation Rules:**
- `status`: One of `["pending", "in_progress", "resolved", "rejected"]`
- `notes`: Optional, max 1000 characters

**Response (Success - 200):**
```json
{
  "success": true,
  "message": "Complaint status updated successfully",
  "data": {
    "id": "cmp_xyz789",
    "status": "resolved",
    "updatedAt": "2025-01-07T14:00:00Z",
    "notes": "Water pipes repaired. Supply restored."
  }
}
```

**cURL Example:**
```bash
curl -X PATCH http://localhost:5000/api/complaints/cmp_xyz789/status \
  -H "Authorization: Bearer <accessToken>" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "resolved",
    "notes": "Water pipes repaired. Supply restored."
  }'
```

---

## Predictions & Analytics

### 1. Get AI Predictions for Ward

**Endpoint:** `GET /api/predictions/ward/:wardId`

**Authentication:** Required (Bearer token, admin only)

**Query Parameters:**
- `days`: Number of days to forecast (default: 30, max: 90)

**Response (Success - 200):**
```json
{
  "success": true,
  "message": "Predictions retrieved successfully",
  "data": {
    "ward": "Ward-A1",
    "predictions": {
      "waterShortage": {
        "riskScore": 0.87,
        "trend": "increasing",
        "confidence": 0.92,
        "historicalComplaints": 12,
        "forecastComplaints": 15,
        "explanation": "Recent complaints increasing. Historical pattern suggests high risk in next 30 days."
      },
      "garbage": {
        "riskScore": 0.23,
        "trend": "stable",
        "confidence": 0.88,
        "historicalComplaints": 3,
        "forecastComplaints": 3,
        "explanation": "No significant risk. Current status stable."
      }
    },
    "recommendations": [
      "Increase water tanker allocation to Ward-A1",
      "Schedule preventive maintenance on major water lines",
      "Alert residents about potential water shortage"
    ],
    "forecastPeriod": {
      "start": "2025-01-07T00:00:00Z",
      "end": "2025-02-06T23:59:59Z"
    }
  }
}
```

**cURL Example:**
```bash
curl -X GET "http://localhost:5000/api/predictions/ward/Ward-A1?days=30" \
  -H "Authorization: Bearer <accessToken>"
```

---

### 2. Get Dashboard Analytics

**Endpoint:** `GET /api/analytics/dashboard`

**Authentication:** Required (Bearer token, admin only)

**Response (Success - 200):**
```json
{
  "success": true,
  "message": "Dashboard analytics retrieved successfully",
  "data": {
    "summary": {
      "totalComplaints": 156,
      "pendingComplaints": 34,
      "resolvedComplaints": 98,
      "resolutionRate": 0.628,
      "avgResolutionTime": "2.4 days",
      "satisfactionIndex": 0.76
    },
    "byCategory": {
      "water_shortage": 45,
      "garbage": 32,
      "pothole": 28,
      "street_light": 18,
      "other": 33
    },
    "byWard": {
      "Ward-A1": { "complaints": 24, "riskScore": 0.87 },
      "Ward-A2": { "complaints": 18, "riskScore": 0.45 },
      "Ward-B1": { "complaints": 31, "riskScore": 0.92 },
      "Ward-B2": { "complaints": 12, "riskScore": 0.23 }
    },
    "trends": {
      "last7Days": 23,
      "last30Days": 89,
      "monthlyAverage": 29.7
    },
    "highRiskWards": ["Ward-B1", "Ward-A1"],
    "chatbotStats": {
      "totalInteractions": 1200,
      "uniqueUsers": 340,
      "avgSentiment": 0.68,
      "topIssues": ["water_shortage", "garbage"]
    }
  }
}
```

**cURL Example:**
```bash
curl -X GET http://localhost:5000/api/analytics/dashboard \
  -H "Authorization: Bearer <accessToken>"
```

---

## Certificates

### 1. Request Certificate

**Endpoint:** `POST /api/certificates`

**Authentication:** Required (Bearer token)

**Description:** Request a property/tax/character certificate

**Request Body:**
```json
{
  "certificateType": "property",
  "propertyAddress": "Ward-A1, Sector 5, House No. 123",
  "purpose": "Bank loan application"
}
```

**Validation Rules:**
- `certificateType`: One of `["property", "tax", "character"]`
- `propertyAddress`: 10-500 characters (required for property certificates)
- `purpose`: 5-200 characters

**Response (Success - 201):**
```json
{
  "success": true,
  "message": "Certificate request created successfully",
  "data": {
    "id": "cert_abc123",
    "certificateType": "property",
    "status": "pending",
    "requestedBy": "usr_123abc",
    "requestedAt": "2025-01-07T15:00:00Z",
    "estimatedDelivery": "2025-01-14T23:59:59Z",
    "trackingId": "CERT-2025-0001234"
  }
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:5000/api/certificates \
  -H "Authorization: Bearer <accessToken>" \
  -H "Content-Type: application/json" \
  -d '{
    "certificateType": "property",
    "propertyAddress": "Ward-A1, Sector 5, House No. 123",
    "purpose": "Bank loan application"
  }'
```

---

## Feedback

### 1. Submit Feedback

**Endpoint:** `POST /api/feedback`

**Authentication:** Required (Bearer token)

**Description:** Submit feedback on service experience or resolved complaint

**Request Body:**
```json
{
  "complaintId": "cmp_xyz789",
  "rating": 4,
  "comment": "Good service. Resolved quickly."
}
```

**Validation Rules:**
- `complaintId`: Valid complaint ID (optional)
- `rating`: Integer 1-5 (required)
- `comment`: 10-500 characters (optional)

**Response (Success - 201):**
```json
{
  "success": true,
  "message": "Feedback submitted successfully",
  "data": {
    "id": "fdback_123",
    "complaintId": "cmp_xyz789",
    "rating": 4,
    "comment": "Good service. Resolved quickly.",
    "submittedAt": "2025-01-07T16:00:00Z"
  }
}
```

**cURL Example:**
```bash
curl -X POST http://localhost:5000/api/feedback \
  -H "Authorization: Bearer <accessToken>" \
  -H "Content-Type: application/json" \
  -d '{
    "complaintId": "cmp_xyz789",
    "rating": 4,
    "comment": "Good service. Resolved quickly."
  }'
```

---

## Error Responses

### Standard Error Format

All errors follow this structure:

```json
{
  "success": false,
  "message": "Human-friendly error message",
  "errors": [
    {
      "field": "fieldName (if applicable)",
      "message": "Specific error for this field"
    }
  ],
  "timestamp": "2025-01-07T10:35:00Z"
}
```

### Common HTTP Status Codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | Success | Complaint retrieved |
| 201 | Created | Complaint registered |
| 400 | Bad Request | Invalid input data |
| 401 | Unauthorized | Missing/invalid token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Complaint ID doesn't exist |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Server Error | Unexpected server error |

### Example Error Responses

**400 Bad Request (Validation Error):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ],
  "timestamp": "2025-01-07T10:35:00Z"
}
```

**401 Unauthorized (Missing Token):**
```json
{
  "success": false,
  "message": "Authentication required. Please provide a valid access token.",
  "timestamp": "2025-01-07T10:36:00Z"
}
```

**403 Forbidden (Insufficient Permissions):**
```json
{
  "success": false,
  "message": "You do not have permission to access this resource. Admin access required.",
  "timestamp": "2025-01-07T10:37:00Z"
}
```

**429 Too Many Requests (Rate Limit):**
```json
{
  "success": false,
  "message": "Too many requests. Please try again after 60 seconds.",
  "retryAfter": 60,
  "timestamp": "2025-01-07T10:38:00Z"
}
```

---

## Rate Limiting

All API endpoints implement rate limiting for security:

| Endpoint | Limit | Window | Error Code |
|----------|-------|--------|-----------|
| POST /auth/register | 3 | 1 hour | 429 |
| POST /auth/login | 5 | 15 minutes | 429 |
| POST /api/complaints | 10 | 1 hour per user | 429 |
| GET /api/* | 100 | 1 minute | 429 |

**Rate Limit Headers (in response):**
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 94
X-RateLimit-Reset: 2025-01-07T10:39:00Z
```

---

## Example Workflows

### Workflow 1: Citizen Files Complaint

```bash
# Step 1: Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Rajesh Kumar",
    "email": "rajesh@example.com",
    "password": "SecurePass123!",
    "ward": "Ward-A1"
  }'

# Response includes accessToken and refreshToken

# Step 2: Create Complaint (using accessToken from Step 1)
curl -X POST http://localhost:5000/api/complaints \
  -H "Authorization: Bearer <accessToken>" \
  -H "Content-Type: application/json" \
  -d '{
    "category": "water_shortage",
    "title": "No water supply",
    "description": "No water for 3 days",
    "location": "Ward-A1, Sector 5"
  }'

# Response includes complaint ID and AI predictions

# Step 3: Check Complaint Status
curl -X GET http://localhost:5000/api/complaints/cmp_xyz789 \
  -H "Authorization: Bearer <accessToken>"

# Step 4: Submit Feedback (after complaint resolved)
curl -X POST http://localhost:5000/api/feedback \
  -H "Authorization: Bearer <accessToken>" \
  -H "Content-Type: application/json" \
  -d '{
    "complaintId": "cmp_xyz789",
    "rating": 5,
    "comment": "Excellent service!"
  }'
```

---

### Workflow 2: Admin Manages Complaints

```bash
# Step 1: Admin Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@city.gov",
    "password": "AdminPass123!"
  }'

# Step 2: View Pending Complaints
curl -X GET "http://localhost:5000/api/complaints?status=pending&limit=50" \
  -H "Authorization: Bearer <adminToken>"

# Step 3: Get Ward Predictions
curl -X GET "http://localhost:5000/api/predictions/ward/Ward-A1?days=30" \
  -H "Authorization: Bearer <adminToken>"

# Step 4: Update Complaint Status
curl -X PATCH http://localhost:5000/api/complaints/cmp_xyz789/status \
  -H "Authorization: Bearer <adminToken>" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "resolved",
    "notes": "Water pipes repaired."
  }'

# Step 5: View Dashboard
curl -X GET http://localhost:5000/api/analytics/dashboard \
  -H "Authorization: Bearer <adminToken>"
```

---

## Testing the API

### Using Postman

1. **Create Collection:** "Smart Municipal API"
2. **Add Environment Variables:**
   - `base_url`: `http://localhost:5000/api`
   - `accessToken`: (updated after login)
   - `refreshToken`: (updated after login)

3. **Create Requests:** Use examples above, replace `<accessToken>` with `{{accessToken}}`

### Using cURL

All examples above use cURL. Replace `<accessToken>` with actual token from login response.

### Using Python Requests

```python
import requests

BASE_URL = "http://localhost:5000/api"

# Register
response = requests.post(f"{BASE_URL}/auth/register", json={
    "fullName": "Rajesh Kumar",
    "email": "rajesh@example.com",
    "password": "SecurePass123!",
    "ward": "Ward-A1"
})
access_token = response.json()["tokens"]["accessToken"]

# Create Complaint
response = requests.post(
    f"{BASE_URL}/complaints",
    headers={"Authorization": f"Bearer {access_token}"},
    json={
        "category": "water_shortage",
        "title": "No water supply",
        "description": "No water for 3 days",
        "location": "Ward-A1, Sector 5"
    }
)
print(response.json())
```

---

## Support

For issues or questions:
1. Check [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) troubleshooting section
2. Review error message and response code
3. Check rate limiting status (X-RateLimit-Remaining header)
4. Verify authentication token is valid and not expired

---

**Last Updated:** January 7, 2026  
**API Version:** 1.0.0
