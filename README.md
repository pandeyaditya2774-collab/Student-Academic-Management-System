# Student Academic Management System (SAMS)

Full-stack academic management capstone starter: React + TypeScript frontend, Express REST API, and MySQL relational database.

## Included
- Login (JWT; bcrypt password hash)
- Admin role checks on student/course creation, updates and deletes
- Overview dashboard with student/faculty/course/enrollment counts
- Student CRUD (create, list, update, delete)
- Faculty, department and course lists
- Course offerings and enrollments
- Attendance and grade entry endpoints
- Announcements
- Seed sample data for demonstration
- Responsive dashboard UI

## Requirements
Install Node.js LTS, MySQL Server, and VS Code.

## Setup database
1. Open MySQL Workbench or terminal and run `database/schema.sql`.
2. Then run `database/seed.sql`.

## Backend setup
```bash
cd backend
npm install
cp .env.example .env
```
Edit `.env` and enter your MySQL password. Set a long JWT_SECRET.
Then:
```bash
npm run dev
```
API runs at `http://localhost:5000`.
In a second terminal, create the demo admin:
```bash
cd backend
node src/create-admin.js
```
Demo login: `admin@sams.edu` / `Admin@123`.

## Frontend setup
In a third terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL shown (normally `http://localhost:5173`).

## API routes
- `POST /api/auth/login`
- `GET /api/dashboard`
- `GET/POST/PUT/DELETE /api/students`
- `GET /api/faculty`
- `GET /api/departments`
- `GET/POST /api/courses`
- `GET /api/offerings`
- `GET/POST /api/enrollments`
- `GET/POST /api/attendance`
- `GET/POST /api/grades`
- `GET/POST /api/announcements`

All `/api` routes except login and health require a bearer JWT. Role restrictions are enforced on write operations. This is an academic demo starter: before real deployment, add production-grade validation, rate limiting, audit logs, password reset, secure cookie/token handling, stricter role/ownership rules, and privacy controls.
