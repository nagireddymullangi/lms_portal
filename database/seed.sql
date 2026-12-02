-- ============================================================================
-- Seed Data for AI-Powered Enterprise LMS
-- Default password for all seeded users: Admin@123
-- BCrypt hash generated with cost 10
-- ============================================================================

USE lms_enterprise;

INSERT INTO organizations (id, tenant_code, name, org_type, subscription_plan, subscription_status, max_users, contact_email, status)
VALUES
(1, 'ACME-ENT', 'Acme Global Enterprise', 'ENTERPRISE', 'ENTERPRISE', 'ACTIVE', 5000, 'admin@acme-lms.com', 'ACTIVE'),
(2, 'TECH-UNI', 'Apex Institute of Technology', 'COLLEGE', 'PRO', 'ACTIVE', 2000, 'registrar@apex.edu', 'ACTIVE')
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO branches (id, organization_id, branch_code, name, city, country, status)
VALUES
(1, 1, 'HQ-BLR', 'Bengaluru Global Campus', 'Bengaluru', 'India', 'ACTIVE'),
(2, 1, 'NYC-01', 'New York Operations', 'New York', 'USA', 'ACTIVE'),
(3, 2, 'MAIN', 'Main Engineering Campus', 'Austin', 'USA', 'ACTIVE')
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO departments (id, organization_id, branch_id, code, name, description, status)
VALUES
(1, 1, 1, 'ENG', 'Cloud & Platform Engineering', 'Software engineering and cloud architecture', 'ACTIVE'),
(2, 1, 1, 'HRD', 'Human Resources & L&D', 'Talent development and HR operations', 'ACTIVE'),
(3, 2, 3, 'CSE', 'Computer Science & AI', 'Undergraduate and graduate AI programs', 'ACTIVE')
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO roles (id, name, description) VALUES
(1, 'SUPER_ADMIN', 'Platform-wide super administrator'),
(2, 'ORG_ADMIN', 'Organization and branch administrator'),
(3, 'TRAINER', 'Course instructor and evaluator'),
(4, 'LEARNER', 'Employee or student learner'),
(5, 'HR_MANAGER', 'HR learning, skill matrix, and placement manager')
ON DUPLICATE KEY UPDATE description = VALUES(description);

INSERT INTO permissions (id, name, module, description) VALUES
(1, 'ORG_MANAGE', 'ORGANIZATION', 'Manage organizations and subscriptions'),
(2, 'USER_MANAGE', 'USER', 'Create, update, delete, activate users'),
(3, 'COURSE_MANAGE', 'COURSE', 'Create, publish, archive courses'),
(4, 'CONTENT_UPLOAD', 'CONTENT', 'Upload and version learning materials'),
(5, 'ASSESSMENT_MANAGE', 'ASSESSMENT', 'Create tests and evaluate submissions'),
(6, 'CERTIFICATE_ISSUE', 'CERTIFICATE', 'Issue and verify certificates'),
(7, 'PLACEMENT_MANAGE', 'PLACEMENT', 'Manage companies, jobs, and placements'),
(8, 'ANALYTICS_VIEW', 'ANALYTICS', 'View dashboards and export reports')
ON DUPLICATE KEY UPDATE description = VALUES(description);

-- Default password for all demo users: Admin@123
INSERT INTO users (id, organization_id, branch_id, department_id, employee_code, student_code, first_name, last_name, email, password_hash, mobile, department, designation, joining_date, status)
VALUES
(1, 1, 1, 1, 'EMP-0001', NULL, 'Elena', 'Vance', 'superadmin@lms.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+1-555-0100', 'Platform', 'Chief Platform Architect', '2024-01-10', 'ACTIVE'),
(2, 1, 1, 1, 'EMP-0002', NULL, 'Marcus', 'Chen', 'orgadmin@lms.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+1-555-0101', 'Cloud & Platform Engineering', 'Director of L&D', '2024-02-01', 'ACTIVE'),
(3, 1, 1, 1, 'EMP-0003', NULL, 'Priya', 'Sharma', 'trainer@lms.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+1-555-0102', 'Cloud & Platform Engineering', 'Principal Instructor', '2024-03-15', 'ACTIVE'),
(4, 1, 1, 1, 'EMP-0004', 'STU-2026-01', 'Alex', 'Rivera', 'learner@lms.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+1-555-0103', 'Cloud & Platform Engineering', 'Senior Software Engineer', '2025-01-05', 'ACTIVE'),
(5, 1, 1, 2, 'EMP-0005', NULL, 'Sophia', 'Patel', 'hr@lms.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+1-555-0104', 'Human Resources & L&D', 'HR Talent Lead', '2024-05-20', 'ACTIVE')
ON DUPLICATE KEY UPDATE email = VALUES(email);

INSERT INTO user_roles (user_id, role_id) VALUES
(1, 1), (2, 2), (3, 3), (4, 4), (5, 5)
ON DUPLICATE KEY UPDATE role_id = VALUES(role_id);

INSERT INTO course_categories (id, organization_id, name, slug, description) VALUES
(1, 1, 'Cloud & DevOps', 'cloud-devops', 'Kubernetes, Docker, AWS, and CI/CD'),
(2, 1, 'AI & Data Engineering', 'ai-data', 'LLMs, Machine Learning, and MLOps'),
(3, 1, 'Full-Stack Java & React', 'fullstack-java-react', 'Spring Boot 3, Microservices, React 18')
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO courses (id, organization_id, branch_id, category_id, trainer_id, course_code, course_name, description, duration_hours, level, language, tags, price, status, pass_percentage)
VALUES
(1, 1, 1, 3, 3, 'JAVA-SB3-101', 'Enterprise Spring Boot 3 & Microservices', 'Build production-grade REST APIs with Java 17, Spring Security JWT, JPA, and Docker.', 40, 'INTERMEDIATE', 'English', 'Java 17,Spring Boot,JWT,MySQL,Docker', 299.00, 'PUBLISHED', 60.00),
(2, 1, 1, 2, 3, 'AI-ENG-201', 'Applied Generative AI & RAG Systems', 'Design enterprise AI assistants using OpenAI-compatible APIs, embeddings, and vector search.', 32, 'ADVANCED', 'English', 'AI,LLM,OpenAI,RAG,Python', 399.00, 'PUBLISHED', 65.00),
(3, 1, 1, 1, 3, 'DEVOPS-K8S-105', 'Cloud-Native Docker & Kubernetes', 'Containerize Java and React workloads and deploy automated GitHub Actions CI/CD pipelines.', 28, 'BEGINNER', 'English', 'Docker,Kubernetes,CI/CD,Prometheus', 249.00, 'PUBLISHED', 60.00)
ON DUPLICATE KEY UPDATE course_name = VALUES(course_name);

INSERT INTO course_batches (id, organization_id, course_id, trainer_id, batch_code, batch_name, start_date, end_date, max_capacity, status)
VALUES
(1, 1, 1, 3, 'SB3-2026-Q4', 'Spring Boot Q4 Cohort', '2026-11-01', '2026-12-31', 50, 'ONGOING')
ON DUPLICATE KEY UPDATE batch_name = VALUES(batch_name);

INSERT INTO course_enrollments (id, organization_id, course_id, batch_id, learner_id, status, completion_percentage)
VALUES
(1, 1, 1, 1, 4, 'IN_PROGRESS', 65.00),
(2, 1, 2, NULL, 4, 'ENROLLED', 20.00)
ON DUPLICATE KEY UPDATE completion_percentage = VALUES(completion_percentage);

INSERT INTO skill_matrix (organization_id, user_id, skill_name, category, current_level, required_level) VALUES
(1, 4, 'Java 17 & Spring Boot', 'BACKEND', 4, 5),
(1, 4, 'React 18 & Material UI', 'FRONTEND', 3, 4),
(1, 4, 'Docker & Kubernetes', 'DEVOPS', 2, 5),
(1, 4, 'Generative AI & LLMs', 'AI', 2, 4)
ON DUPLICATE KEY UPDATE current_level = VALUES(current_level);

INSERT INTO companies (id, organization_id, name, industry, website, contact_person, contact_email, location, status)
VALUES
(1, 1, 'CloudScale Technologies', 'Cloud Infrastructure', 'https://cloudscale.example.com', 'David Kim', 'talent@cloudscale.example.com', 'San Francisco, CA', 'ACTIVE'),
(2, 1, 'FinCore Systems', 'FinTech', 'https://fincore.example.com', 'Neha Gupta', 'hiring@fincore.example.com', 'Bengaluru, India', 'ACTIVE')
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO job_openings (id, organization_id, company_id, title, description, required_skills, location, salary_package, positions_count, status)
VALUES
(1, 1, 1, 'Senior Java Spring Boot Engineer', 'Design scalable microservices and cloud APIs.', 'Java 17,Spring Boot,MySQL,Docker', 'Remote / San Francisco', '$145,000 - $175,000', 5, 'OPEN'),
(2, 1, 2, 'Full-Stack React & Java Developer', 'Build enterprise fintech dashboards and backend services.', 'React 18,Material UI,Spring Boot,JWT', 'Bengaluru', '28 LPA - 35 LPA', 3, 'OPEN')
ON DUPLICATE KEY UPDATE title = VALUES(title);
