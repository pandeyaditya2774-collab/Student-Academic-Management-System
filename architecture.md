# Student Academic Management System (SAMS)

## System Architecture

**Project type:** Full-stack web application\
**Frontend:** React + TypeScript + Tailwind CSS\
**Backend:** Node.js + Express\
**Database:** MySQL\
**API style:** REST\
**Authentication:** JWT with bcrypt password hashing

------------------------------------------------------------------------

## 1. Purpose and Scope

The Student Academic Management System (SAMS) centralizes academic and
administrative operations for a college or university. It provides
separate role-based interfaces for administrators, faculty members, and
students.

The system is intended to manage:

-   User authentication and role-based access
-   Student and faculty records
-   Departments, courses, semesters, and course offerings
-   Student course enrollment
-   Attendance records
-   Assessment marks and grades
-   Timetables and announcements
-   Dashboard summaries and academic reports

This document describes the intended logical architecture. Exact
implementation details should be kept in sync with the source code as
the project evolves.

## 2. Architectural Style

SAMS follows a **three-tier client-server architecture**:

1.  **Presentation tier:** React application running in the user's
    browser.
2.  **Application tier:** Express REST API running on Node.js. It
    validates requests, enforces permissions, applies business rules,
    and coordinates database operations.
3.  **Data tier:** MySQL relational database, which stores application
    and academic records.

The frontend communicates with the backend over HTTP/HTTPS using JSON.
The backend accesses MySQL through a database driver and parameterized
SQL queries.

``` mermaid
flowchart TD
    U[Admin / Faculty / Student] --> B[Web Browser]
    B --> F[React + TypeScript Frontend]
    F -->|HTTPS / JSON REST requests| API[Node.js + Express API]
    API --> AUTH[Authentication & Authorization]
    API --> BL[Business Logic & Validation]
    AUTH --> BL
    BL --> DBL[Database Access Layer]
    DBL --> MYSQL[(MySQL Database)]
    MYSQL --> DBL
    DBL --> BL
    BL --> API
    API -->|JSON response| F
```

## 3. High-Level Components

### 3.1 Frontend

The React frontend is responsible for rendering the user interface and
managing client-side interaction.

**Responsibilities:**

-   Display login and role-specific dashboards.
-   Collect and validate form input before submission.
-   Call backend REST endpoints.
-   Display tables, filters, charts, notifications, and reports.
-   Handle loading, empty, success, and error states.
-   Restrict navigation based on the authenticated user's role.

**Suggested frontend organization:**

``` text
frontend/
├── index.html
├── package.json
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── components/
    │   ├── Layout/
    │   ├── Sidebar/
    │   ├── Header/
    │   ├── DataTable/
    │   └── FormControls/
    ├── pages/
    │   ├── Login.tsx
    │   ├── admin/
    │   ├── faculty/
    │   └── student/
    ├── services/
    │   └── api.ts
    ├── context/
    │   └── AuthContext.tsx
    ├── hooks/
    ├── types/
    └── styles/
```

This is a recommended organization; filenames can differ in the actual
implementation.

### 3.2 Backend

The Express backend exposes REST endpoints and contains the
application's business rules.

**Responsibilities:**

-   Receive and validate API requests.
-   Authenticate users and authorize access by role.
-   Hash and verify passwords.
-   Enforce academic rules, such as valid enrollment and attendance
    ownership.
-   Execute parameterized database queries.
-   Return consistent JSON responses and appropriate HTTP status codes.
-   Handle errors centrally and log relevant server events.

**Suggested backend organization:**

``` text
backend/
├── package.json
├── .env
└── src/
    ├── server.js
    ├── db.js
    ├── middleware/
    │   ├── authenticate.js
    │   └── authorize.js
    ├── routes/
    │   ├── auth.js
    │   ├── dashboard.js
    │   ├── students.js
    │   ├── faculty.js
    │   ├── departments.js
    │   ├── courses.js
    │   ├── enrollments.js
    │   ├── attendance.js
    │   ├── grades.js
    │   └── announcements.js
    ├── controllers/
    ├── services/
    └── utils/
```

The structure above is a recommended target structure. If the current
code combines routes and data operations in fewer files, it can be
refactored into these layers incrementally.

### 3.3 Database

MySQL is the persistent data store. The relational model uses primary
keys, foreign keys, unique constraints, and indexes to preserve data
integrity and support common queries.

Core entities include:

-   `users`
-   `students`
-   `faculty`
-   `departments`
-   `courses`
-   `semesters`
-   `course_offerings`
-   `enrollments`
-   `attendance`
-   `grades`
-   `announcements`

The exact column names and constraints are defined by
`database/schema.sql`.

------------------------------------------------------------------------

## 4. Role-Based Access

SAMS has three principal roles.

  -----------------------------------------------------------------------
  Role                                Main permissions
  ----------------------------------- -----------------------------------
  Admin                               Manage users, students, faculty,
                                      departments, courses, semesters,
                                      offerings, enrollments, and
                                      announcements; view
                                      institution-wide reports

  Faculty                             View assigned course offerings and
                                      enrolled students; record
                                      attendance and assessment marks for
                                      assigned offerings

  Student                             View own profile, enrolled courses,
                                      timetable, attendance, grades, and
                                      announcements
  -----------------------------------------------------------------------

Authorization must be enforced on the **backend**, not only by hiding
frontend navigation items. Every protected endpoint must verify the
authenticated user's identity and role. Faculty and student endpoints
must also check record ownership or assignment.

## 5. Core Data Relationships

The following conceptual relationships describe the main academic data
flow:

``` mermaid
erDiagram
    USERS ||--o| STUDENTS : "student account"
    USERS ||--o| FACULTY : "faculty account"
    DEPARTMENTS ||--o{ STUDENTS : "has"
    DEPARTMENTS ||--o{ FACULTY : "employs"
    DEPARTMENTS ||--o{ COURSES : "offers"
    COURSES ||--o{ COURSE_OFFERINGS : "scheduled as"
    SEMESTERS ||--o{ COURSE_OFFERINGS : "contains"
    FACULTY ||--o{ COURSE_OFFERINGS : "teaches"
    STUDENTS ||--o{ ENROLLMENTS : "registers"
    COURSE_OFFERINGS ||--o{ ENROLLMENTS : "has"
    ENROLLMENTS ||--o{ ATTENDANCE : "has records"
    ENROLLMENTS ||--o{ GRADES : "receives"
```

**Relationship notes:**

-   A user account has one role. Student and faculty profile records
    extend the corresponding user account.
-   A department can contain many students, faculty members, and
    courses.
-   A course offering represents a course delivered in a particular
    semester or section, normally assigned to a faculty member.
-   Enrollment connects a student to a course offering.
-   Attendance and grade records belong to a student's enrollment in a
    specific course offering.

The final schema should enforce appropriate uniqueness rules, such as
one enrollment per student per course offering, and prevent duplicate
attendance entries for the same enrollment and class date.

## 6. Main Application Workflows

### 6.1 Login

``` mermaid
sequenceDiagram
    actor User
    participant UI as React Frontend
    participant API as Express API
    participant DB as MySQL

    User->>UI: Enter email and password
    UI->>API: POST /api/auth/login
    API->>DB: Find account by email
    DB-->>API: Account and password hash
    API->>API: Verify password using bcrypt
    API-->>UI: JWT and user role (on success)
    UI-->>User: Open role-specific dashboard
```

Passwords must never be stored or returned in plaintext. Tokens should
be handled securely; for browser applications, secure, HttpOnly cookies
are generally preferable to persistent browser storage when the
deployment architecture supports them.

### 6.2 Student enrollment

1.  An administrator selects a student and an available course offering.
2.  The backend verifies that both records exist and that enrollment is
    permitted.
3.  The backend checks for an existing enrollment to prevent duplicates.
4.  The backend inserts the enrollment.
5.  The frontend refreshes the student's course list and displays the
    result.

### 6.3 Attendance recording

1.  Faculty selects a course offering assigned to them.
2.  The backend returns the enrolled students after checking faculty
    assignment.
3.  Faculty submits attendance for a class date.
4.  The backend validates the date, enrollment, and attendance status.
5.  The backend saves the records, preferably in a database transaction.
6.  Students can view their own attendance summary.

### 6.4 Grade entry

1.  Faculty selects an assigned course offering.
2.  Faculty enters marks for enrolled students and the relevant
    assessment.
3.  The backend validates marks against the assessment's maximum score.
4.  The backend saves the results and prevents unauthorized edits.
5.  Students can view their own published results.

------------------------------------------------------------------------

## 7. REST API Design

All API routes use the `/api` prefix and exchange JSON unless otherwise
specified.

  ----------------------------------------------------------------------------
  Method            Endpoint               Purpose           Typical access
  ----------------- ---------------------- ----------------- -----------------
  POST              `/api/auth/login`      Authenticate a    Public
                                           user              

  GET               `/api/dashboard`       Get role-specific Authenticated
                                           dashboard data    

  GET / POST        `/api/students`        List or create    Admin
                                           students          

  GET / PUT /       `/api/students/:id`    Read, update, or  Admin; restricted
  DELETE                                   delete a student  self-read where
                                                             applicable

  GET / POST        `/api/faculty`         List or create    Admin
                                           faculty           

  GET / POST        `/api/departments`     List or create    Admin
                                           departments       

  GET / POST        `/api/courses`         List or create    Admin
                                           courses           

  GET / POST        `/api/enrollments`     List or create    Admin; restricted
                                           enrollments       student read

  GET / POST        `/api/attendance`      Read or record    Faculty;
                                           attendance        restricted
                                                             student read

  GET / POST        `/api/grades`          Read or record    Faculty;
                                           grades            restricted
                                                             student read

  GET / POST        `/api/announcements`   Read or publish   Authenticated
                                           announcements     read; Admin write
  ----------------------------------------------------------------------------

The table is the target API contract. The implemented routes should be
checked against it during development.

**Response conventions:**

Successful response:

``` json
{
  "success": true,
  "data": {}
}
```

Error response:

``` json
{
  "success": false,
  "message": "A helpful error message"
}
```

Use standard HTTP status codes, for example `200` for successful reads,
`201` for created records, `400` for invalid input, `401` for
unauthenticated requests, `403` for forbidden actions, `404` for missing
records, and `500` for unexpected server errors. Avoid returning SQL
errors, stack traces, password hashes, or secrets to clients.

------------------------------------------------------------------------

## 8. Security Architecture

The application should apply these controls:

1.  **Password security:** Hash passwords using bcrypt with an
    appropriate work factor. Never store plaintext passwords.
2.  **Authentication:** Verify JWT signatures, expiry, and required
    claims on protected requests.
3.  **Authorization:** Apply role and record-level checks in backend
    middleware or service logic.
4.  **Input validation:** Validate request bodies, path parameters,
    query parameters, lengths, types, and allowed values.
5.  **SQL injection prevention:** Use parameterized queries; never
    concatenate untrusted input into SQL statements.
6.  **Secrets management:** Keep database credentials and JWT secrets in
    environment variables. Do not commit `.env` files.
7.  **Transport security:** Use HTTPS in production.
8.  **Browser security:** Configure CORS for trusted origins and use
    secure cookie settings if cookie-based authentication is used.
9.  **Abuse protection:** Apply rate limiting to login and other
    sensitive endpoints.
10. **Data privacy:** Return only the records and fields a particular
    role is permitted to access.

## 9. Database Integrity and Transactions

-   Give every entity a primary key.
-   Use foreign keys for relationships.
-   Add unique constraints for email, student registration number,
    faculty identifier, and other institution-specific identifiers.
-   Index frequently searched columns and foreign keys where
    appropriate.
-   Use transactions for multi-step operations, including bulk
    attendance submission and enrollment operations that update multiple
    tables.
-   Define deletion behavior deliberately. Prefer restricted deletion or
    soft deletion for academic records that must be retained.
-   Store timestamps consistently and document the timezone used by the
    application.

## 10. Non-Functional Requirements

  -----------------------------------------------------------------------
  Area                                Requirement
  ----------------------------------- -----------------------------------
  Usability                           Clear, responsive interfaces for
                                      desktop and mobile

  Performance                         Pagination for large lists; indexes
                                      for common database queries

  Reliability                         Centralized error handling and
                                      transactional writes

  Security                            Authentication, authorization,
                                      validation, and secure secret
                                      handling

  Maintainability                     Separate UI, routes, business
                                      logic, and database access

  Scalability                         Stateless API design where
                                      practical; database query
                                      optimization

  Accessibility                       Keyboard navigation, labels,
                                      contrast, and meaningful feedback
  -----------------------------------------------------------------------

## 11. Deployment Architecture

A typical production deployment consists of:

``` mermaid
flowchart TD
    Client[User Browser] -->|HTTPS| Host[Frontend Hosting / Web Server]
    Host -->|API requests| Server[Node.js Express Service]
    Server -->|Private database connection| DB[(MySQL Server)]
    Server --> Logs[Application Logs]
    DB --> Backup[Scheduled Database Backups]
```

For local development, the frontend, backend, and MySQL server can run
on the developer's MacBook:

-   React/Vite development server: commonly `http://localhost:5173`
-   Express API: use the port configured by the backend, commonly
    `http://localhost:5000`
-   MySQL: commonly port `3306`

The actual ports must match the project's environment and configuration.
In production, frontend and API should use configured HTTPS origins, and
the database should not be publicly exposed.

## 12. Environment Configuration

Example backend `.env` values:

``` dotenv
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=sams_db
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=1d
```

Use a separate development and production configuration. The example
values are placeholders; use strong, private secrets and never commit
real credentials.

## 13. Testing Strategy

-   **Frontend tests:** Verify form validation, navigation,
    role-specific rendering, and error states.
-   **API tests:** Verify status codes, response formats, validation,
    authentication, and authorization.
-   **Database tests:** Verify foreign keys, unique constraints,
    transactions, and query correctness.
-   **Workflow tests:** Test login, student creation, course creation,
    enrollment, attendance, and grade publication from end to end.
-   **Security tests:** Confirm that students cannot access other
    students' records and faculty cannot modify courses they are not
    assigned to.

## 14. Suggested Development Milestones

1.  Create the MySQL schema and seed data.
2.  Configure the Express server and database connection.
3.  Implement login, password hashing, JWT verification, and role
    authorization.
4.  Implement admin CRUD for students, faculty, departments, courses,
    and semesters.
5.  Implement course offerings and student enrollment.
6.  Implement faculty attendance and grade workflows.
7.  Implement student dashboard, timetable, attendance, and grade views.
8.  Add announcements, analytics, validation, and error handling.
9.  Test database integrity, permissions, and end-to-end workflows.
10. Prepare the final report, ER diagram, DFDs, screenshots, and viva
    demonstration.

------------------------------------------------------------------------

## 15. Assumptions and Design Decisions

-   SAMS is a browser-based application for one institution.
-   The application has three primary roles: Admin, Faculty, and
    Student.
-   MySQL is the source of truth for academic and user records.
-   The backend, not the frontend, is responsible for enforcing business
    rules and permissions.
-   Course offerings distinguish a reusable course definition from its
    delivery in a particular semester or section.
-   Attendance and grades are associated with a student's enrollment in
    a course offering.
-   The architecture can be extended with additional roles, departments,
    programs, fee management, or library functionality if required.

**Document maintenance:** Update this file whenever the implemented
modules, API contracts, database relationships, authentication
mechanism, or deployment setup materially changes.
