# AI-Powered Enterprise Learning Management System (LMS)
## Software Architecture, High-Level Design (HLD) & Low-Level Design (LLD)

---

## 1. Complete Software Architecture

### 1.1 Architectural Vision
The **AI-Powered Learning Management System** is designed as a **multi-tenant, multi-organization, multi-branch, cloud-native enterprise platform** serving enterprises, colleges, training institutes, and HR organizations.

It follows **Clean Architecture**, **Layered Architecture**, and **SOLID** principles, structured in modular domain boundaries so individual bounded contexts (Auth/IAM, Course/Content, Assessment, Certification, AI Assistant, Placement, Analytics) can be extracted into independent microservices without rewriting business logic.

### 1.2 Architectural Style & Patterns
- **Backend**: Spring Boot 3.2 (Java 17) modular monolith with microservice-ready domain packages (`controller` -> `service` -> `repository` -> `entity`), DTO isolation via explicit mappers, Bean Validation (`jakarta.validation`), AOP-driven Audit Logging (`@Auditable`), and centralized exception handling (`@RestControllerAdvice`).
- **Multi-Tenancy**: Discriminator-based tenant isolation (`organization_id`, `branch_id`) enforced via `TenantContext` (ThreadLocal populated from JWT claims) and Hibernate/JPA query scoping, with Super Admin cross-tenant governance.
- **Security**: Stateless JWT access tokens + persisted Refresh Tokens, BCrypt password hashing, RBAC (`@PreAuthorize` + method-level permission checks), OAuth2 Login integration, CORS/CSRF hardening, and OWASP Top 10 mitigations.
- **Caching & Performance**: Redis-backed distributed caching (`@Cacheable`, `@CacheEvict`) for courses, dashboards, and user permissions; Spring Data `Pageable` pagination; lazy-loaded JPA associations; and React Query client-side caching.
- **Storage Abstraction**: Strategy pattern (`StorageService`) supporting **Local Filesystem**, **AWS S3**, and **Azure Blob Storage** via configuration.
- **AI Engine**: OpenAI-compatible REST client (`WebClient`) powering Skill Gap Analysis, Course/Certification Recommendations, and an interactive Learning Assistant Chatbot with graceful fallback heuristics when external API keys are not configured.
- **Observability**: Spring Boot Actuator (`/actuator/health`, `/actuator/prometheus`), Micrometer metrics, Prometheus scraping, and Grafana dashboards.

### 1.3 System Context Diagram

```mermaid
flowchart TB
    Users["Users: Super Admin, Org Admin, Trainer, Learner, HR Manager"]
    Web["React 18 SPA (MUI + Redux Toolkit + React Query)"]
    LB["Nginx / API Gateway"]
    API["Spring Boot 3.2 REST API (Java 17)"]
    DB[("MySQL 8.0 Primary DB")]
    Redis[("Redis 7 Cache")]
    Storage["Object Storage (Local / AWS S3 / Azure Blob)"]
    AI["OpenAI-Compatible LLM API"]
    Video["Zoom / MS Teams APIs"]
    Notify["Email (SMTP) / SMS / Push Providers"]
    Mon["Prometheus + Grafana"]

    Users --> Web
    Web --> LB
    LB --> API
    API --> DB
    API --> Redis
    API --> Storage
    API --> AI
    API --> Video
    API --> Notify
    Mon --> API
```

---

## 2. High-Level Design (HLD)

### 2.1 Logical Layers
| Layer | Responsibility | Key Technologies |
|---|---|---|
| **Presentation Layer** | Responsive dark-themed SPA, role-based navigation, data grids, charts, forms | React 18, Material UI v5, Redux Toolkit, React Query, Formik, Yup, Recharts, Chart.js |
| **API & Security Gateway** | TLS termination, static asset serving, reverse proxy, JWT validation, RBAC, rate/audit filters | Nginx, Spring Security 6, `jjwt`, OAuth2 Client |
| **Application / Service Layer** | Use-case orchestration, transaction boundaries (`@Transactional`), tenant checks, caching | Spring Boot Services, Spring AOP, Spring Scheduler |
| **Domain & Persistence Layer** | Entities, relationships, constraints, specifications, custom JPQL/native analytics queries | Spring Data JPA, Hibernate 6, MySQL 8 |
| **Integration & Infrastructure** | PDF/QR generation, OpenAI REST calls, S3/Azure/Local storage, SMTP/SMS notifications | OpenPDF, ZXing, Spring WebClient, JavaMailSender |

### 2.2 Multi-Tenant & RBAC Matrix
| Role | Scope | Core Capabilities |
|---|---|---|
| `SUPER_ADMIN` | Global (all tenants) | Manage organizations, subscriptions, global users, system settings, platform analytics |
| `ORG_ADMIN` | Organization / Branch | Create departments, manage courses, assign trainers, manage learners, generate reports |
| `TRAINER` | Assigned Courses / Batches | Create courses, upload/version content, schedule live sessions, build assessments, grade submissions |
| `LEARNER` | Enrolled Courses | Enroll, attend live sessions, watch/download content, take assessments, view/download certificates |
| `HR_MANAGER` | Organization | Track employee learning, skill matrix dashboard, placement tracking, training effectiveness reports |

### 2.3 Core Request Flow (JWT + Tenant + Audit)
1. Client sends `Authorization: Bearer <accessToken>` to `/api/v1/**`.
2. `JwtAuthenticationFilter` validates signature & expiration, loads `UserPrincipal`, sets `SecurityContextHolder` and `TenantContext` (`organizationId`, `branchId`, `userId`).
3. Controller validates DTOs (`@Valid`) and enforces `@PreAuthorize` role/permission rules.
4. Service executes business logic inside `@Transactional`, reads/writes via Repositories, updates Redis cache if applicable.
5. `AuditAspect` captures `@Auditable` controller/service invocations asynchronously into `audit_logs` (`action`, `user`, `module`, `timestamp`, `ipAddress`, `device`).
6. `GlobalExceptionHandler` normalizes all exceptions into structured `ApiResponse` / `ApiError` payloads.

---

## 3. Low-Level Design (LLD)

### 3.1 Backend Package Structure (`com.lms.enterprise`)
- `config/`: `SecurityConfig`, `OpenApiConfig`, `RedisConfig`, `CorsConfig`, `AsyncConfig`, `JpaAuditConfig`, `WebClientConfig`
- `security/`: `JwtTokenProvider`, `JwtAuthenticationFilter`, `CustomUserDetailsService`, `UserPrincipal`, `TenantContext`, `OAuth2AuthenticationSuccessHandler`
- `entity/`: All 24+ JPA entities extending `BaseEntity` (`id`, `createdAt`, `updatedAt`, `createdBy`, `updatedBy`, `deleted`)
- `repository/`: Spring Data JPA repositories with `JpaSpecificationExecutor` and pagination queries
- `dto/`: `request/` and `response/` records/classes + `ApiResponse<T>` & `PagedResponse<T>`
- `mapper/`: `UserMapper`, `CourseMapper`, `AssessmentMapper`, `PlacementMapper`, etc.
- `exception/`: `GlobalExceptionHandler`, `ResourceNotFoundException`, `BadRequestException`, `UnauthorizedException`, `DuplicateResourceException`
- `service/` & `service/impl/`: Interface + implementation separation for every module
- `controller/`: Versioned REST controllers (`/api/v1/...`)
- `scheduler/`: `LmsScheduledTasks` (assessment due reminders, certificate expiry alerts)
- `util/`: `StorageService` (`LocalStorageService`, `S3StorageService`, `AzureBlobStorageService`), `PdfCertificateGenerator`, `QrCodeGenerator`, `AuditAspect`

### 3.2 Key Workflows

#### Assessment Auto & Manual Evaluation
- Objective questions (`MCQ`, `TRUE_FALSE`, `FILL_BLANK`) are auto-scored upon submission, applying `negativeMarks` when configured and `isCorrect == false`.
- Subjective/Coding questions (`DESCRIPTIVE`, `CODING`) mark the submission status as `PENDING_EVALUATION`; trainers submit manual scores & feedback via `POST /api/v1/assessments/submissions/{id}/evaluate`.
- Final percentage updates `learning_progress` and triggers automatic certificate issuance if the course completion threshold is met.

#### Certificate Generation & Verification
- Generates unique `certificateNumber` (e.g., `LMS-2026-XXXXXX`) and `verificationUrl`.
- `QrCodeGenerator` (ZXing) encodes the verification URL into a PNG QR code embedded into a styled PDF via `PdfCertificateGenerator` (OpenPDF).
- Public verification endpoint `GET /api/v1/certificates/verify/{certificateNumber}` validates authenticity without exposing sensitive PII.

#### AI Learning Assistant
- **Skill Gap Analysis**: Compares user's `skill_matrix` (`currentLevel` vs `requiredLevel`) to compute gaps and rank matching courses/certifications.
- **AI Chatbot**: Sends structured system context (user role, enrolled courses, skill gaps) + user prompt to OpenAI-compatible `/v1/chat/completions` endpoint, with deterministic local fallback when offline/unconfigured.

### 3.3 Frontend Architecture (`frontend/src`)
- `theme/`: MUI v5 dark/light theme configuration (`createTheme`) with responsive typography and custom surface tokens
- `redux/`: `store.js`, `authSlice.js`, `uiSlice.js` (theme mode, sidebar state, notifications)
- `services/`: `apiClient.js` (Axios instance with JWT request interceptor & refresh-token 401 retry queue) + domain API modules
- `hooks/`: `useAuth.js`, `useDebounce.js`, `usePermissions.js`
- `layouts/`: `DashboardLayout.jsx` (collapsible role-based sidebar, topbar, notifications, theme toggle), `AuthLayout.jsx`
- `routes/`: `AppRoutes.jsx`, `ProtectedRoute.jsx` (role-guarded routing)
- `pages/`: Auth (`Login`, `ForgotPassword`, `ResetPassword`), Dashboards (`AdminDashboard`, `TrainerDashboard`, `LearnerDashboard`, `HrDashboard`), Modules (`UsersPage`, `CoursesPage`, `ContentLibraryPage`, `LiveSessionsPage`, `AssessmentsPage`, `CertificatesPage`, `AnalyticsPage`, `PlacementsPage`, `AiAssistantPage`, `NotificationsPage`, `AuditLogsPage`)
- `components/`: Reusable `StatCard`, `DataTable`, `PageHeader`, `ConfirmDialog`, `LoadingState`
