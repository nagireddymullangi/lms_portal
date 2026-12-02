# Entity-Relationship (ER) Diagram & Database Architecture

## 1. ER Diagram (Mermaid)

```mermaid
erDiagram
    ORGANIZATIONS ||--o{ BRANCHES : has
    ORGANIZATIONS ||--o{ DEPARTMENTS : has
    ORGANIZATIONS ||--o{ USERS : employs
    ORGANIZATIONS ||--o{ COURSES : owns
    ROLES ||--o{ USER_ROLES : assigned
    USERS ||--o{ USER_ROLES : has
    ROLES ||--o{ ROLE_PERMISSIONS : grants
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : included_in

    COURSE_CATEGORIES ||--o{ COURSES : categorizes
    COURSES ||--o{ COURSE_BATCHES : has
    COURSES ||--o{ COURSE_CONTENTS : contains
    COURSES ||--o{ LIVE_SESSIONS : schedules
    COURSES ||--o{ ASSESSMENTS : evaluates
    COURSES ||--o{ COURSE_ENROLLMENTS : tracks
    COURSES ||--o{ CERTIFICATES : awards

    COURSE_BATCHES ||--o{ COURSE_SCHEDULES : defines
    COURSE_BATCHES ||--o{ COURSE_ENROLLMENTS : groups

    USERS ||--o{ COURSE_ENROLLMENTS : enrolls
    USERS ||--o{ LEARNING_PROGRESS : records
    USERS ||--o{ SKILL_MATRIX : tracks
    USERS ||--o{ SUBMISSIONS : submits
    USERS ||--o{ CERTIFICATES : earns
    USERS ||--o{ NOTIFICATIONS : receives
    USERS ||--o{ AUDIT_LOGS : generates

    ASSESSMENTS ||--o{ QUESTIONS : contains
    QUESTIONS ||--o{ ANSWERS : has_options
    ASSESSMENTS ||--o{ SUBMISSIONS : receives
    ASSIGNMENTS ||--o{ SUBMISSIONS : receives

    COMPANIES ||--o{ JOB_OPENINGS : posts
    JOB_OPENINGS ||--o{ PLACEMENTS : leads_to
    USERS ||--o{ PLACEMENTS : placed_in
    PLACEMENTS ||--o{ INTERVIEW_ROUNDS : tracks
```

## 2. Core Tables Summary (MySQL 8.0)

| Domain | Tables | Key Constraints & Indexes |
|---|---|---|
| **Multi-Tenancy & IAM** | `organizations`, `branches`, `departments`, `roles`, `permissions`, `role_permissions`, `users`, `user_roles`, `refresh_tokens` | Unique `email`, `employee_code`, `student_code`, `tenant_code`; composite index `(organization_id, status)` |
| **Courses & Content** | `course_categories`, `courses`, `course_batches`, `course_schedules`, `course_enrollments`, `course_contents` | Unique `(organization_id, course_code)`, unique `(course_id, learner_id, batch_id)`; index on `approval_status`, `version` |
| **Live Learning** | `live_sessions`, `session_attendances` | FK to `courses`, `users` (trainer); index on `(start_time, status)` |
| **Assessments** | `assessments`, `questions`, `answers`, `assignments`, `submissions` | FK to `courses`, `assessments`, `users`; index on `(assessment_id, learner_id)` |
| **Certification & Progress** | `certificates`, `learning_progress`, `skill_matrix` | Unique `certificate_number`; unique `(learner_id, course_id)` on `learning_progress`; unique `(user_id, skill_name)` on `skill_matrix` |
| **Placement Tracking** | `companies`, `job_openings`, `placements`, `interview_rounds` | FK to `companies`, `job_openings`, `users`; index on `placement_status` |
| **Platform Ops** | `notifications`, `audit_logs` | Index on `(user_id, is_read)`, `(organization_id, created_at)`, `(module, action)` |
