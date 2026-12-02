# Production Readiness Checklist

- [x] **Multi-Tenancy**: `organization_id` & `branch_id` isolation via `TenantContext` and JWT claims.
- [x] **Authentication & RBAC**: Stateless JWT + Refresh Token rotation, BCrypt hashing, `@PreAuthorize` role enforcement, OAuth2 client support.
- [x] **OWASP Top 10**: Parameterized JPA/JPQL queries, Bean Validation (`@Valid`), CORS allowlisting, stateless CSRF handling, non-root Docker user.
- [x] **Database Integrity**: Normalized MySQL 8.0 schema with foreign keys, unique constraints, composite indexes, and full-text search.
- [x] **Observability**: Spring Boot Actuator (`/actuator/health`, `/actuator/prometheus`), Micrometer metrics, Prometheus scrape config, Grafana container, and AOP `audit_logs`.
- [x] **Caching & Performance**: Redis cache integration, Spring Data `Pageable` pagination, lazy-loaded JPA relations.
- [x] **CI/CD & Testing**: GitHub Actions pipeline with JUnit 5, Mockito, JaCoCo coverage report, React Testing Library, and Docker image builds.
- [ ] **Pre-Go-Live Ops**: Rotate `JWT_SECRET`, configure production TLS certificates on Nginx/Load Balancer, set `SPRING_JPA_HIBERNATE_DDL_AUTO=validate`, and configure AWS S3/Azure Blob credentials.
