# API Documentation & Swagger / OpenAPI Reference

- **Swagger UI**: `http://localhost:8080/swagger-ui.html`
- **OpenAPI 3.0 Spec**: `http://localhost:8080/v3/api-docs`
- **Postman Collection**: [LMS_API.postman_collection.json](file:///c:/Users/Hi/LMS_Final/docs/postman/LMS_API.postman_collection.json)

## Core Endpoints (`/api/v1`)

| Module | Method & Path | Roles | Description |
|---|---|---|---|
| **Auth** | `POST /auth/login` | Public | Authenticate and issue JWT + Refresh Token |
| **Auth** | `POST /auth/register` | Public | Register employee, student, or trainer |
| **Auth** | `POST /auth/refresh` | Public | Refresh expired JWT access token |
| **Auth** | `POST /auth/forgot-password` | Public | Request password reset token |
| **Auth** | `POST /auth/reset-password` | Public | Complete password reset |
| **Users** | `GET /users?search=&status=&page=&size=` | Admin, HR, Trainer | Search & paginate users |
| **Users** | `POST /users` | Super Admin, Org Admin, HR | Create user |
| **Users** | `PATCH /users/{id}/activate` | Super Admin, Org Admin | Activate user |
| **Courses** | `GET /courses?search=&level=&status=` | Public / Authenticated | Search & filter courses |
| **Courses** | `POST /courses` | Admin, Trainer | Create course |
| **Courses** | `POST /courses/{id}/enroll` | Authenticated | Enroll learner |
| **Courses** | `POST /courses/{id}/contents` | Admin, Trainer | Upload Video/PDF/PPT/SCORM/URL |
| **Sessions** | `POST /sessions` | Admin, Trainer | Schedule Zoom/MS Teams live class |
| **Assessments** | `POST /assessments/submit` | Learner | Submit test (auto-graded + negative marking) |
| **Assessments** | `POST /assessments/submissions/{id}/evaluate` | Trainer, Admin | Manual evaluation for descriptive/coding |
| **Certificates** | `POST /certificates/issue` | Admin, Trainer | Generate QR + PDF certificate |
| **Certificates** | `GET /certificates/verify/{number}` | Public | Verify certificate authenticity |
| **Certificates** | `GET /certificates/{number}/download` | Authenticated | Download PDF certificate |
| **AI Assistant** | `GET /ai/skill-gap` | Authenticated | Skill gap analysis & course recommendations |
| **AI Assistant** | `POST /ai/chat` | Authenticated | OpenAI-compatible AI learning chatbot |
| **Analytics** | `GET /analytics/dashboard` | Authenticated | KPIs and chart data |
| **Analytics** | `GET /analytics/export/course-completion` | Authenticated | Export CSV completion report |
| **Placements** | `GET /placements/jobs` | Authenticated | List open job requisitions |
| **Placements** | `POST /placements` | Admin, HR | Create candidate placement record |
| **Audit** | `GET /audit-logs` | Super Admin, Org Admin | View activity audit trail |
