# 📚 API Documentation

Complete API documentation for the College Placement Management System.

## Base URL

```
Development: http://localhost:5000/api
Production: https://api.yourcompany.com/api
```

## Authentication

All protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

## Response Format

### Success Response
```json
{
  "success": true,
  "data": {},
  "message": "Optional message"
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error message"
}
```

---

## Authentication Endpoints

### Register User
**POST** `/auth/register`

Register a new user (student, company, or admin).

**Request Body:**
```json
{
  "email": "student@example.com",
  "password": "password123",
  "role": "student",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "1234567890",
  "enrollmentNumber": "CS2020001",
  "branch": "CSE",
  "semester": 6,
  "batch": "2024",
  "cgpa": 8.5
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "email": "student@example.com",
    "role": "student"
  }
}
```

---

### Login
**POST** `/auth/login`

Authenticate user and receive JWT token.

**Request Body:**
```json
{
  "email": "student@example.com",
  "password": "password123",
  "twoFactorCode": "123456" // Optional, if 2FA enabled
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "email": "student@example.com",
    "role": "student"
  }
}
```

---

### Get Current User
**GET** `/auth/me`

Get currently authenticated user details.

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "success": true,
  "user": {
    "id": "user_id",
    "email": "student@example.com",
    "role": "student",
    "isVerified": true,
    "isActive": true
  },
  "profile": {
    "firstName": "John",
    "lastName": "Doe",
    "branch": "CSE",
    "cgpa": 8.5
  }
}
```

---

### Enable Two-Factor Authentication
**POST** `/auth/2fa/enable`

Generate QR code for 2FA setup.

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`
```json
{
  "success": true,
  "secret": "base32_secret",
  "qrCode": "data:image/png;base64,..."
}
```

---

### Verify Two-Factor Code
**POST** `/auth/2fa/verify`

Verify and activate 2FA.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "token": "123456"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Two-factor authentication enabled successfully"
}
```

---

## Student Endpoints

### Get Student Profile
**GET** `/students/profile`

Get complete student profile with applications and offers.

**Headers:** `Authorization: Bearer <token>`

**Role:** Student

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "1234567890",
    "enrollmentNumber": "CS2020001",
    "branch": "CSE",
    "semester": 6,
    "batch": "2024",
    "cgpa": 8.5,
    "skills": [
      {
        "name": "JavaScript",
        "level": "Advanced"
      }
    ],
    "applications": [],
    "profileCompletion": 85
  }
}
```

---

### Update Student Profile
**PUT** `/students/profile`

Update student profile information.

**Headers:** `Authorization: Bearer <token>`

**Role:** Student

**Request Body:**
```json
{
  "phone": "9876543210",
  "linkedIn": "https://linkedin.com/in/johndoe",
  "github": "https://github.com/johndoe",
  "cgpa": 8.7
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    // Updated profile
  }
}
```

---

### Upload Resume
**POST** `/students/resume`

Upload and parse student resume.

**Headers:** 
- `Authorization: Bearer <token>`
- `Content-Type: multipart/form-data`

**Role:** Student

**Request Body:** FormData with PDF file

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "url": "https://cloudinary.com/...",
    "uploadedAt": "2024-01-01T00:00:00.000Z",
    "parsedData": {
      "skills": ["JavaScript", "React", "Node.js"],
      "email": "john@example.com",
      "phone": "1234567890"
    }
  },
  "message": "Resume uploaded successfully"
}
```

---

### Add Skill
**POST** `/students/skills`

Add a skill to student profile.

**Headers:** `Authorization: Bearer <token>`

**Role:** Student

**Request Body:**
```json
{
  "name": "Python",
  "level": "Intermediate"
}
```

**Response:** `200 OK`

---

### Add Certification
**POST** `/students/certifications`

Add certification to profile.

**Request Body:**
```json
{
  "name": "AWS Certified Developer",
  "organization": "Amazon Web Services",
  "issueDate": "2024-01-01",
  "credentialId": "ABC123",
  "credentialUrl": "https://..."
}
```

---

### Add Project
**POST** `/students/projects`

Add project to portfolio.

**Request Body:**
```json
{
  "title": "E-commerce Platform",
  "description": "Built a full-stack e-commerce platform",
  "technologies": ["React", "Node.js", "MongoDB"],
  "githubUrl": "https://github.com/user/project",
  "liveUrl": "https://project.com",
  "startDate": "2023-06-01",
  "endDate": "2023-12-01"
}
```

---

### Get Eligible Jobs
**GET** `/students/eligible-jobs`

Get jobs matching student's eligibility criteria.

**Headers:** `Authorization: Bearer <token>`

**Role:** Student

**Response:** `200 OK`
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "_id": "job_id",
      "title": "Software Developer",
      "company": {
        "name": "Tech Corp",
        "logo": "https://..."
      },
      "location": "Bangalore",
      "package": {
        "ctc": {
          "min": 6,
          "max": 8
        }
      },
      "applicationDeadline": "2024-12-31"
    }
  ]
}
```

---

### Get Dashboard Stats
**GET** `/students/dashboard`

Get student dashboard statistics.

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "profileCompletion": 85,
    "totalApplications": 10,
    "shortlisted": 3,
    "selected": 1,
    "rejected": 2,
    "placementStatus": "placed",
    "totalOffers": 1
  }
}
```

---

## Job Endpoints

### Get All Jobs
**GET** `/jobs`

Get list of all jobs with optional filters.

**Query Parameters:**
- `branch` - Filter by branch (CSE, IT, etc.)
- `jobType` - Filter by type (Full-Time, Internship, etc.)
- `minPackage` - Minimum package filter
- `status` - Job status (default: active)

**Response:** `200 OK`
```json
{
  "success": true,
  "count": 10,
  "data": [
    {
      "_id": "job_id",
      "title": "Software Developer",
      "description": "Job description...",
      "company": {
        "name": "Tech Corp",
        "logo": {...}
      },
      "location": "Bangalore",
      "jobType": "Full-Time",
      "workMode": "Hybrid",
      "package": {
        "ctc": {
          "min": 6,
          "max": 8
        }
      },
      "eligibility": {
        "branches": ["CSE", "IT"],
        "minCGPA": 7.0,
        "maxBacklogs": 0
      },
      "applicationDeadline": "2024-12-31",
      "applicationsCount": 50
    }
  ]
}
```

---

### Get Job Details
**GET** `/jobs/:id`

Get detailed information about a specific job.

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "_id": "job_id",
    "title": "Software Developer",
    "description": "Detailed job description...",
    "responsibilities": [
      "Develop web applications",
      "Write clean code"
    ],
    "requirements": [
      "Bachelor's degree in CS",
      "2+ years experience"
    ],
    "selectionProcess": [
      {
        "roundName": "Aptitude Test",
        "type": "Aptitude",
        "description": "Online test",
        "duration": "60 minutes",
        "order": 1
      }
    ]
  }
}
```

---

### Create Job
**POST** `/jobs`

Create a new job posting.

**Headers:** `Authorization: Bearer <token>`

**Role:** Company, Admin

**Request Body:**
```json
{
  "title": "Software Developer",
  "description": "We are looking for...",
  "jobType": "Full-Time",
  "location": "Bangalore",
  "workMode": "Hybrid",
  "package": {
    "ctc": {
      "min": 6,
      "max": 8
    },
    "fixedPay": 6,
    "variablePay": 2
  },
  "eligibility": {
    "branches": ["CSE", "IT"],
    "minCGPA": 7.0,
    "maxBacklogs": 0,
    "batches": ["2024"],
    "requiredSkills": ["JavaScript", "React", "Node.js"]
  },
  "applicationDeadline": "2024-12-31",
  "openings": 5,
  "selectionProcess": [
    {
      "roundName": "Aptitude Test",
      "type": "Aptitude",
      "description": "Online MCQ test",
      "duration": "60 minutes",
      "order": 1
    }
  ],
  "notifyStudents": true
}
```

**Response:** `201 Created`

---

### Apply for Job
**POST** `/jobs/:id/apply`

Submit application for a job.

**Headers:** `Authorization: Bearer <token>`

**Role:** Student

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Application submitted successfully"
}
```

---

### Get Job Applicants
**GET** `/jobs/:id/applicants`

Get list of students who applied for the job.

**Headers:** `Authorization: Bearer <token>`

**Role:** Company, Admin

**Response:** `200 OK`
```json
{
  "success": true,
  "count": 25,
  "data": [
    {
      "firstName": "John",
      "lastName": "Doe",
      "email": "john@example.com",
      "branch": "CSE",
      "cgpa": 8.5,
      "resume": {
        "url": "https://..."
      },
      "applications": [
        {
          "status": "applied",
          "appliedAt": "2024-01-01"
        }
      ]
    }
  ]
}
```

---

## Admin Endpoints

### Get All Students
**GET** `/admin/students`

Get list of all registered students.

**Headers:** `Authorization: Bearer <token>`

**Role:** Admin

**Response:** `200 OK`
```json
{
  "success": true,
  "count": 100,
  "data": [
    {
      "firstName": "John",
      "lastName": "Doe",
      "enrollmentNumber": "CS2020001",
      "branch": "CSE",
      "cgpa": 8.5,
      "placementStatus": "placed",
      "userId": {
        "email": "john@example.com",
        "isActive": true
      }
    }
  ]
}
```

---

### Get All Companies
**GET** `/admin/companies`

Get list of all registered companies.

**Headers:** `Authorization: Bearer <token>`

**Role:** Admin

**Response:** `200 OK`

---

### Verify Company
**PUT** `/admin/companies/:id/verify`

Verify a company registration.

**Headers:** `Authorization: Bearer <token>`

**Role:** Admin

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "name": "Tech Corp",
    "isVerified": true,
    "verifiedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

---

### Get Analytics
**GET** `/admin/analytics`

Get placement analytics and statistics.

**Headers:** `Authorization: Bearer <token>`

**Role:** Admin

**Query Parameters:**
- `year` - Academic year (default: current year)

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "academicYear": "2024",
    "totalStudents": 500,
    "placedStudents": 400,
    "unplacedStudents": 80,
    "higherStudies": 15,
    "notInterested": 5,
    "placementPercentage": 80,
    "packages": {
      "highest": 25,
      "lowest": 3.5,
      "average": 6.5,
      "median": 6
    },
    "branchWise": [
      {
        "branch": "CSE",
        "totalStudents": 150,
        "placed": 140,
        "placementPercentage": 93.33,
        "averagePackage": 8.5,
        "highestPackage": 25
      }
    ]
  }
}
```

---

### Generate Placement Report
**GET** `/admin/reports/placement`

Generate and download placement report.

**Headers:** `Authorization: Bearer <token>`

**Role:** Admin

**Query Parameters:**
- `year` - Academic year
- `format` - Report format (pdf/csv)

**Response:** PDF or JSON data

---

### Broadcast Notification
**POST** `/admin/broadcast`

Send broadcast notification to users.

**Headers:** `Authorization: Bearer <token>`

**Role:** Admin

**Request Body:**
```json
{
  "title": "Important Announcement",
  "message": "Placement drive scheduled for next week",
  "recipients": "students", // or "all", "companies", or array of user IDs
  "type": "announcement"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Notification sent to 500 users"
}
```

---

### Delete User
**DELETE** `/admin/users/:id`

Delete a user and associated profile.

**Headers:** `Authorization: Bearer <token>`

**Role:** Admin

**Response:** `200 OK`

---

## Error Codes

| Code | Description |
|------|-------------|
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Invalid or missing token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource not found |
| 429 | Too Many Requests - Rate limit exceeded |
| 500 | Internal Server Error |

---

## Rate Limiting

- Default: 100 requests per 15 minutes
- Auth endpoints: 5 requests per 15 minutes
- Configurable via environment variables

---

## Pagination

For endpoints returning lists, use query parameters:
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10)

Example: `/api/jobs?page=2&limit=20`

---

## Notes

- All dates are in ISO 8601 format
- Timestamps are in UTC
- File uploads limited to 5MB
- Resume files must be PDF format
- All requests must use HTTPS in production

---

For more information or support, contact: support@cpms.com
