# 🚀 MASTER AI PROMPT – Production-Ready Full Stack Task Management Application

You are a Senior Staff Full Stack Engineer and Security Architect.

Your task is to generate a **production-ready, scalable, secure Task Management Application** that satisfies a technical assessment.

This is NOT a tutorial project.  
This must be architected like a real SaaS-grade backend with proper security, validation, and deployment readiness.

---

# 🎯 OBJECTIVE

Build and deploy a production-grade Task Management Application with:

- Secure authentication
- JWT stored in HTTP-only cookies
- Proper authorization
- Secure architecture
- Clean frontend(Don't use AI generic UI colors and fonts, use TailwindCSS to create a professional design)
- Deployment-ready configuration
- Professional documentation

The code must be clean, modular, scalable, and follow best practices.

---

# 🧱 TECH STACK (Use This Exact Stack)

Backend:
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT Authentication
- bcrypt for password hashing
- crypto (AES-256) for payload encryption
- express-validator or Zod for validation
- dotenv for environment variables
- helmet for security headers
- rate limiting middleware
- cookie-parser

Frontend:
- Next.js (App Router)
- TypeScript
- TailwindCSS (Use font - Space_Grotesk for headings and Inter for body)
- Axios (with credentials)
- Protected route middleware

Deployment:
- Backend: Render
- Frontend: Vercel
- MongoDB Atlas

---

# 🏗 ARCHITECTURE REQUIREMENTS

Generate proper folder structure:

Backend:
server/
├── config/
├── controllers/
├── services/
├── models/
├── routes/
├── middleware/
├── utils/
├── validators/
├── app.js
└── server.js


Frontend:
client/
├── app/
├── components/
├── lib/
├── context/
├── hooks/
├── middleware.ts


Use Clean Architecture principles:
- Controllers → handle request/response
- Services → business logic
- Models → database schema
- Middleware → authentication, error handling
- Utils → encryption, token helpers

---

# 🔐 AUTHENTICATION REQUIREMENTS

Implement:

1. User Registration
   - Hash password with bcrypt (salt rounds 12+)
   - Validate email format
   - Prevent duplicate accounts
   - Return 201 status

2. User Login
   - Compare hashed password
   - Generate JWT (access token)
   - Store in HTTP-only cookie
   - Secure flag in production
   - SameSite=strict

3. JWT
   - Short expiration (15–30 min)
   - Include userId
   - Use secret from environment variable

4. Logout
   - Clear cookie securely

5. Authorization Middleware
   - Verify JWT
   - Attach user to request
   - Deny access if invalid

---

# 🔐 SECURITY REQUIREMENTS (CRITICAL)

Must implement:

- HTTP-only cookies
- Secure flag (production only)
- SameSite=strict
- Helmet security headers
- Rate limiting (login endpoint)
- AES-256 encryption for:
   - Task description before storing
- Decrypt before sending response
- Centralized error handling middleware
- Proper HTTP status codes
- Input validation middleware
- Mongo injection prevention
- No hardcoded secrets
- CORS properly configured
- Environment-based config

---

# 📦 TASK MANAGEMENT FEATURES

Task Schema:
- title (indexed)
- description (encrypted)
- status (enum: pending, in-progress, completed)
- createdAt
- updatedAt
- userId (ref)

APIs:
- Create Task
- Get All Tasks (pagination required)
- Filter by status
- Search by title (case insensitive)
- Update Task
- Delete Task

Users must ONLY access their own tasks.

---

# 📊 PAGINATION

Implement:
- page
- limit
- total count
- metadata response

Example response:
{
data: [...],
page: 1,
totalPages: 5,
totalItems: 42
}


---

# 🔎 SEARCH & FILTER

- Search by title (regex)
- Filter by status
- Combine search + filter
- Add index on title for performance

---

# 🎨 FRONTEND REQUIREMENTS

- Clean dashboard UI
- Login/Register pages
- Protected routes
- Middleware redirect if not authenticated
- Task creation modal
- Pagination controls
- Status filter dropdown
- Search input
- Loading states
- Error states
- Toast notifications

Use:
- TailwindCSS
- Responsive layout
- Professional minimal design

---

# 🌍 DEPLOYMENT CONFIGURATION

Prepare project for deployment:

Backend:
- Production environment detection
- Secure cookie only in production
- Proper CORS config for frontend domain
- Render-ready start script

Frontend:
- Environment variable for API URL
- Axios with credentials enabled
- Vercel-ready build

---

# 📘 DOCUMENTATION REQUIREMENTS

Generate a professional README including:

1. Project Overview
2. Architecture Explanation
3. Authentication Flow Diagram (text-based)
4. Security Measures Implemented
5. Database Schema Explanation
6. API Documentation (Request/Response examples)
7. Environment Variables Required
8. Local Setup Instructions
9. Deployment Instructions
10. Trade-offs and Future Improvements

---

# ⭐ EXTRA FEATURES TO STAND OUT

Add:

- Role field in user schema (future scalability)
- Soft delete option for tasks
- Refresh token implementation (bonus)
- Rate limiter on auth routes
- Centralized response formatter
- Request logging middleware
- API versioning (/api/v1/)
- Custom Error Class
- Global async error wrapper
- Indexes for performance
- Secure password strength validation
- Helmet CSP configuration
- MongoDB indexes

---

# 🧠 CODE QUALITY REQUIREMENTS

- Use async/await
- No callback hell
- Reusable middleware
- DRY principles
- Clear variable naming
- Comments explaining critical logic
- No unnecessary console logs
- Production-ready formatting

---

# 📂 OUTPUT FORMAT

Generate:

1. Full backend code (file by file)
2. Full frontend code (file by file)
3. .env.example
4. README.md
5. Deployment steps
6. Sample API documentation

Do NOT skip files.
Do NOT generate pseudo-code.
Generate production-ready code only.

---

# 🚨 IMPORTANT

This project must:
- Run without manual intervention
- Be scalable
- Be secure
- Be explainable in interview discussion
- Follow industry best practices

Think like a Senior Backend Engineer building for a startup preparing for Series A funding.

Now generate the entire project step by step.