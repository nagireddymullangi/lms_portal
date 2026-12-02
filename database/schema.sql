-- ============================================================================
-- AI-Powered Enterprise Learning Management System (LMS)
-- MySQL 8.0 Production Schema
-- ============================================================================

CREATE DATABASE IF NOT EXISTS lms_enterprise
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE lms_enterprise;

-- ----------------------------------------------------------------------------
-- 1. Multi-Tenancy: Organizations, Branches, Departments, System Settings
-- ----------------------------------------------------------------------------
CREATE TABLE organizations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    tenant_code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    org_type ENUM('ENTERPRISE', 'COLLEGE', 'INSTITUTE', 'HR_ORG') NOT NULL DEFAULT 'ENTERPRISE',
    subscription_plan ENUM('FREE', 'STARTER', 'PRO', 'ENTERPRISE') NOT NULL DEFAULT 'ENTERPRISE',
    subscription_status ENUM('ACTIVE', 'TRIAL', 'SUSPENDED', 'EXPIRED') NOT NULL DEFAULT 'ACTIVE',
    subscription_expires_at DATETIME NULL,
    max_users INT NOT NULL DEFAULT 1000,
    contact_email VARCHAR(150) NOT NULL,
    contact_phone VARCHAR(30),
    website VARCHAR(255),
    logo_url VARCHAR(500),
    status ENUM('ACTIVE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    updated_by VARCHAR(100),
    deleted TINYINT(1) NOT NULL DEFAULT 0,
    INDEX idx_org_status (status, deleted),
    INDEX idx_org_tenant (tenant_code)
) ENGINE=InnoDB;

CREATE TABLE branches (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    organization_id BIGINT NOT NULL,
    branch_code VARCHAR(50) NOT NULL,
    name VARCHAR(150) NOT NULL,
    address VARCHAR(300),
    city VARCHAR(100),
    state VARCHAR(100),
    country VARCHAR(100),
    timezone VARCHAR(60) DEFAULT 'UTC',
    status ENUM('ACTIVE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    updated_by VARCHAR(100),
    deleted TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_branch_org FOREIGN KEY (organization_id) REFERENCES organizations(id),
    CONSTRAINT uk_branch_org_code UNIQUE (organization_id, branch_code),
    INDEX idx_branch_org (organization_id, status)
) ENGINE=InnoDB;

CREATE TABLE departments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    organization_id BIGINT NOT NULL,
    branch_id BIGINT NULL,
    code VARCHAR(50) NOT NULL,
    name VARCHAR(150) NOT NULL,
    description VARCHAR(500),
    head_user_id BIGINT NULL,
    status ENUM('ACTIVE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    updated_by VARCHAR(100),
    deleted TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_dept_org FOREIGN KEY (organization_id) REFERENCES organizations(id),
    CONSTRAINT fk_dept_branch FOREIGN KEY (branch_id) REFERENCES branches(id),
    CONSTRAINT uk_dept_org_code UNIQUE (organization_id, code),
    INDEX idx_dept_org (organization_id, status)
) ENGINE=InnoDB;

CREATE TABLE system_settings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    organization_id BIGINT NULL,
    setting_key VARCHAR(120) NOT NULL,
    setting_value TEXT,
    category VARCHAR(60) DEFAULT 'GENERAL',
    description VARCHAR(300),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_setting_org FOREIGN KEY (organization_id) REFERENCES organizations(id),
    CONSTRAINT uk_setting_org_key UNIQUE (organization_id, setting_key)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 2. IAM & RBAC: Roles, Permissions, Users, Refresh Tokens
-- ----------------------------------------------------------------------------
CREATE TABLE roles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE permissions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    module VARCHAR(60) NOT NULL,
    description VARCHAR(255),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE role_permissions (
    role_id BIGINT NOT NULL,
    permission_id BIGINT NOT NULL,
    PRIMARY KEY (role_id, permission_id),
    CONSTRAINT fk_rp_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    CONSTRAINT fk_rp_perm FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    organization_id BIGINT NOT NULL,
    branch_id BIGINT NULL,
    department_id BIGINT NULL,
    employee_code VARCHAR(50) NULL,
    student_code VARCHAR(50) NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(180) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    mobile VARCHAR(25),
    dob DATE NULL,
    gender ENUM('MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY') NULL,
    department VARCHAR(120),
    designation VARCHAR(120),
    joining_date DATE NULL,
    status ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED', 'PENDING') NOT NULL DEFAULT 'ACTIVE',
    profile_photo VARCHAR(500),
    oauth_provider VARCHAR(40) DEFAULT 'LOCAL',
    oauth_provider_id VARCHAR(150),
    reset_token VARCHAR(255),
    reset_token_expiry DATETIME NULL,
    last_login_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    updated_by VARCHAR(100),
    deleted TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_user_org FOREIGN KEY (organization_id) REFERENCES organizations(id),
    CONSTRAINT fk_user_branch FOREIGN KEY (branch_id) REFERENCES branches(id),
    CONSTRAINT fk_user_dept FOREIGN KEY (department_id) REFERENCES departments(id),
    CONSTRAINT uk_user_emp_code UNIQUE (organization_id, employee_code),
    CONSTRAINT uk_user_stu_code UNIQUE (organization_id, student_code),
    INDEX idx_user_org_status (organization_id, status, deleted),
    INDEX idx_user_email (email),
    INDEX idx_user_name (first_name, last_name)
) ENGINE=InnoDB;

CREATE TABLE user_roles (
    user_id BIGINT NOT NULL,
    role_id BIGINT NOT NULL,
    PRIMARY KEY (user_id, role_id),
    CONSTRAINT fk_ur_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_ur_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE refresh_tokens (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    token VARCHAR(512) NOT NULL UNIQUE,
    expiry_date DATETIME NOT NULL,
    revoked TINYINT(1) NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_rt_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_rt_token (token),
    INDEX idx_rt_user (user_id, revoked)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 3. Course Management & Learning Paths
-- ----------------------------------------------------------------------------
CREATE TABLE course_categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    organization_id BIGINT NOT NULL,
    name VARCHAR(120) NOT NULL,
    slug VARCHAR(120) NOT NULL,
    description VARCHAR(500),
    parent_id BIGINT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_cat_org FOREIGN KEY (organization_id) REFERENCES organizations(id),
    CONSTRAINT fk_cat_parent FOREIGN KEY (parent_id) REFERENCES course_categories(id),
    CONSTRAINT uk_cat_org_slug UNIQUE (organization_id, slug)
) ENGINE=InnoDB;

CREATE TABLE courses (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    organization_id BIGINT NOT NULL,
    branch_id BIGINT NULL,
    category_id BIGINT NULL,
    trainer_id BIGINT NULL,
    course_code VARCHAR(50) NOT NULL,
    course_name VARCHAR(250) NOT NULL,
    description TEXT,
    duration_hours INT NOT NULL DEFAULT 10,
    level ENUM('BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT') NOT NULL DEFAULT 'BEGINNER',
    language VARCHAR(50) NOT NULL DEFAULT 'English',
    tags VARCHAR(500),
    price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    thumbnail VARCHAR(500),
    status ENUM('DRAFT', 'PUBLISHED', 'ARCHIVED') NOT NULL DEFAULT 'DRAFT',
    pass_percentage DECIMAL(5, 2) NOT NULL DEFAULT 60.00,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    updated_by VARCHAR(100),
    deleted TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_course_org FOREIGN KEY (organization_id) REFERENCES organizations(id),
    CONSTRAINT fk_course_branch FOREIGN KEY (branch_id) REFERENCES branches(id),
    CONSTRAINT fk_course_cat FOREIGN KEY (category_id) REFERENCES course_categories(id),
    CONSTRAINT fk_course_trainer FOREIGN KEY (trainer_id) REFERENCES users(id),
    CONSTRAINT uk_course_org_code UNIQUE (organization_id, course_code),
    INDEX idx_course_org_status (organization_id, status, deleted),
    INDEX idx_course_level (level),
    FULLTEXT INDEX ft_course_search (course_name, description, tags)
) ENGINE=InnoDB;

CREATE TABLE course_batches (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    organization_id BIGINT NOT NULL,
    course_id BIGINT NOT NULL,
    trainer_id BIGINT NULL,
    batch_code VARCHAR(60) NOT NULL,
    batch_name VARCHAR(150) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    max_capacity INT NOT NULL DEFAULT 100,
    status ENUM('UPCOMING', 'ONGOING', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'UPCOMING',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_batch_org FOREIGN KEY (organization_id) REFERENCES organizations(id),
    CONSTRAINT fk_batch_course FOREIGN KEY (course_id) REFERENCES courses(id),
    CONSTRAINT fk_batch_trainer FOREIGN KEY (trainer_id) REFERENCES users(id),
    CONSTRAINT uk_batch_code UNIQUE (organization_id, batch_code),
    INDEX idx_batch_course (course_id, status)
) ENGINE=InnoDB;

CREATE TABLE course_schedules (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    batch_id BIGINT NOT NULL,
    title VARCHAR(200) NOT NULL,
    day_of_week ENUM('MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY') NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    topic VARCHAR(255),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_sched_batch FOREIGN KEY (batch_id) REFERENCES course_batches(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE course_enrollments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    organization_id BIGINT NOT NULL,
    course_id BIGINT NOT NULL,
    batch_id BIGINT NULL,
    learner_id BIGINT NOT NULL,
    enrolled_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status ENUM('ENROLLED', 'IN_PROGRESS', 'COMPLETED', 'DROPPED') NOT NULL DEFAULT 'ENROLLED',
    completion_percentage DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
    completed_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_enroll_org FOREIGN KEY (organization_id) REFERENCES organizations(id),
    CONSTRAINT fk_enroll_course FOREIGN KEY (course_id) REFERENCES courses(id),
    CONSTRAINT fk_enroll_batch FOREIGN KEY (batch_id) REFERENCES course_batches(id),
    CONSTRAINT fk_enroll_learner FOREIGN KEY (learner_id) REFERENCES users(id),
    CONSTRAINT uk_enroll_unique UNIQUE (course_id, learner_id),
    INDEX idx_enroll_learner (learner_id, status),
    INDEX idx_enroll_org (organization_id, status)
) ENGINE=InnoDB;

CREATE TABLE learning_paths (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    organization_id BIGINT NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    target_role VARCHAR(120),
    estimated_hours INT DEFAULT 0,
    status ENUM('ACTIVE', 'DRAFT', 'ARCHIVED') NOT NULL DEFAULT 'ACTIVE',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_lp_org FOREIGN KEY (organization_id) REFERENCES organizations(id)
) ENGINE=InnoDB;

CREATE TABLE learning_path_courses (
    learning_path_id BIGINT NOT NULL,
    course_id BIGINT NOT NULL,
    sequence_order INT NOT NULL DEFAULT 1,
    PRIMARY KEY (learning_path_id, course_id),
    CONSTRAINT fk_lpc_path FOREIGN KEY (learning_path_id) REFERENCES learning_paths(id) ON DELETE CASCADE,
    CONSTRAINT fk_lpc_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 4. Content Management
-- ----------------------------------------------------------------------------
CREATE TABLE course_contents (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    organization_id BIGINT NOT NULL,
    course_id BIGINT NOT NULL,
    title VARCHAR(250) NOT NULL,
    description TEXT,
    content_type ENUM('VIDEO', 'PDF', 'PPT', 'DOCUMENT', 'URL', 'SCORM') NOT NULL,
    storage_provider ENUM('LOCAL', 'AWS_S3', 'AZURE_BLOB', 'EXTERNAL_URL') NOT NULL DEFAULT 'LOCAL',
    file_url VARCHAR(1000) NOT NULL,
    file_size_bytes BIGINT DEFAULT 0,
    duration_minutes INT DEFAULT 0,
    version INT NOT NULL DEFAULT 1,
    approval_status ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'APPROVED',
    approved_by BIGINT NULL,
    tags VARCHAR(500),
    sequence_order INT NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    deleted TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_content_org FOREIGN KEY (organization_id) REFERENCES organizations(id),
    CONSTRAINT fk_content_course FOREIGN KEY (course_id) REFERENCES courses(id),
    CONSTRAINT fk_content_approver FOREIGN KEY (approved_by) REFERENCES users(id),
    INDEX idx_content_course (course_id, approval_status, deleted)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 5. Online Learning (Live Sessions & Attendance)
-- ----------------------------------------------------------------------------
CREATE TABLE live_sessions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    organization_id BIGINT NOT NULL,
    course_id BIGINT NOT NULL,
    batch_id BIGINT NULL,
    trainer_id BIGINT NOT NULL,
    title VARCHAR(250) NOT NULL,
    description TEXT,
    platform ENUM('ZOOM', 'MS_TEAMS', 'CUSTOM') NOT NULL DEFAULT 'ZOOM',
    meeting_link VARCHAR(1000) NOT NULL,
    recording_url VARCHAR(1000),
    start_date DATETIME NOT NULL,
    end_date DATETIME NOT NULL,
    status ENUM('SCHEDULED', 'LIVE', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'SCHEDULED',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_session_org FOREIGN KEY (organization_id) REFERENCES organizations(id),
    CONSTRAINT fk_session_course FOREIGN KEY (course_id) REFERENCES courses(id),
    CONSTRAINT fk_session_batch FOREIGN KEY (batch_id) REFERENCES course_batches(id),
    CONSTRAINT fk_session_trainer FOREIGN KEY (trainer_id) REFERENCES users(id),
    INDEX idx_session_course_time (course_id, start_date, status)
) ENGINE=InnoDB;

CREATE TABLE session_attendances (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    session_id BIGINT NOT NULL,
    learner_id BIGINT NOT NULL,
    joined_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    left_at DATETIME NULL,
    duration_minutes INT DEFAULT 0,
    attended TINYINT(1) NOT NULL DEFAULT 1,
    CONSTRAINT fk_att_session FOREIGN KEY (session_id) REFERENCES live_sessions(id) ON DELETE CASCADE,
    CONSTRAINT fk_att_learner FOREIGN KEY (learner_id) REFERENCES users(id),
    CONSTRAINT uk_att_unique UNIQUE (session_id, learner_id)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 6. Assessment Module
-- ----------------------------------------------------------------------------
CREATE TABLE assessments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    organization_id BIGINT NOT NULL,
    course_id BIGINT NOT NULL,
    title VARCHAR(250) NOT NULL,
    description TEXT,
    assessment_type ENUM('OBJECTIVE', 'SUBJECTIVE', 'CODING', 'ASSIGNMENT') NOT NULL DEFAULT 'OBJECTIVE',
    duration_minutes INT NOT NULL DEFAULT 60,
    total_marks DECIMAL(8, 2) NOT NULL DEFAULT 100.00,
    passing_marks DECIMAL(8, 2) NOT NULL DEFAULT 40.00,
    randomize_questions TINYINT(1) NOT NULL DEFAULT 1,
    negative_marking TINYINT(1) NOT NULL DEFAULT 0,
    negative_marks_per_question DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
    due_date DATETIME NULL,
    status ENUM('DRAFT', 'PUBLISHED', 'CLOSED') NOT NULL DEFAULT 'PUBLISHED',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_assess_org FOREIGN KEY (organization_id) REFERENCES organizations(id),
    CONSTRAINT fk_assess_course FOREIGN KEY (course_id) REFERENCES courses(id),
    INDEX idx_assess_course (course_id, status)
) ENGINE=InnoDB;

CREATE TABLE questions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    assessment_id BIGINT NOT NULL,
    question_type ENUM('MCQ', 'TRUE_FALSE', 'FILL_BLANK', 'DESCRIPTIVE', 'CODING') NOT NULL,
    question_text TEXT NOT NULL,
    marks DECIMAL(6, 2) NOT NULL DEFAULT 1.00,
    expected_answer TEXT,
    code_template TEXT,
    sequence_order INT DEFAULT 1,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_q_assess FOREIGN KEY (assessment_id) REFERENCES assessments(id) ON DELETE CASCADE,
    INDEX idx_q_assess (assessment_id)
) ENGINE=InnoDB;

CREATE TABLE answers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    question_id BIGINT NOT NULL,
    answer_text TEXT NOT NULL,
    is_correct TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_ans_question FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
    INDEX idx_ans_question (question_id)
) ENGINE=InnoDB;

CREATE TABLE assignments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    organization_id BIGINT NOT NULL,
    course_id BIGINT NOT NULL,
    title VARCHAR(250) NOT NULL,
    instructions TEXT,
    max_score DECIMAL(8, 2) NOT NULL DEFAULT 100.00,
    due_date DATETIME NOT NULL,
    attachment_url VARCHAR(500),
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_assign_org FOREIGN KEY (organization_id) REFERENCES organizations(id),
    CONSTRAINT fk_assign_course FOREIGN KEY (course_id) REFERENCES courses(id)
) ENGINE=InnoDB;

CREATE TABLE submissions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    organization_id BIGINT NOT NULL,
    assessment_id BIGINT NULL,
    assignment_id BIGINT NULL,
    learner_id BIGINT NOT NULL,
    submitted_answers_json LONGTEXT,
    file_url VARCHAR(500),
    obtained_marks DECIMAL(8, 2) DEFAULT 0.00,
    percentage DECIMAL(5, 2) DEFAULT 0.00,
    evaluation_status ENUM('AUTO_GRADED', 'PENDING_EVALUATION', 'EVALUATED') NOT NULL DEFAULT 'PENDING_EVALUATION',
    passed TINYINT(1) DEFAULT 0,
    evaluator_id BIGINT NULL,
    feedback TEXT,
    submitted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    evaluated_at DATETIME NULL,
    CONSTRAINT fk_sub_org FOREIGN KEY (organization_id) REFERENCES organizations(id),
    CONSTRAINT fk_sub_assess FOREIGN KEY (assessment_id) REFERENCES assessments(id),
    CONSTRAINT fk_sub_assign FOREIGN KEY (assignment_id) REFERENCES assignments(id),
    CONSTRAINT fk_sub_learner FOREIGN KEY (learner_id) REFERENCES users(id),
    CONSTRAINT fk_sub_eval FOREIGN KEY (evaluator_id) REFERENCES users(id),
    INDEX idx_sub_learner (learner_id, evaluation_status),
    INDEX idx_sub_assess (assessment_id)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 7. Certification, Progress Tracking & AI Skill Matrix
-- ----------------------------------------------------------------------------
CREATE TABLE certificates (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    organization_id BIGINT NOT NULL,
    learner_id BIGINT NOT NULL,
    course_id BIGINT NOT NULL,
    certificate_number VARCHAR(80) NOT NULL UNIQUE,
    qr_code_base64 TEXT,
    issue_date DATE NOT NULL,
    expiry_date DATE NULL,
    verification_url VARCHAR(500) NOT NULL,
    pdf_url VARCHAR(500),
    status ENUM('ACTIVE', 'EXPIRED', 'REVOKED') NOT NULL DEFAULT 'ACTIVE',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_cert_org FOREIGN KEY (organization_id) REFERENCES organizations(id),
    CONSTRAINT fk_cert_learner FOREIGN KEY (learner_id) REFERENCES users(id),
    CONSTRAINT fk_cert_course FOREIGN KEY (course_id) REFERENCES courses(id),
    INDEX idx_cert_number (certificate_number),
    INDEX idx_cert_learner (learner_id)
) ENGINE=InnoDB;

CREATE TABLE learning_progress (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    organization_id BIGINT NOT NULL,
    learner_id BIGINT NOT NULL,
    course_id BIGINT NOT NULL,
    completion_percentage DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
    average_assessment_score DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
    attendance_percentage DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
    learning_hours DECIMAL(8, 2) NOT NULL DEFAULT 0.00,
    last_accessed_at DATETIME NULL,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_prog_org FOREIGN KEY (organization_id) REFERENCES organizations(id),
    CONSTRAINT fk_prog_learner FOREIGN KEY (learner_id) REFERENCES users(id),
    CONSTRAINT fk_prog_course FOREIGN KEY (course_id) REFERENCES courses(id),
    CONSTRAINT uk_prog_learner_course UNIQUE (learner_id, course_id),
    INDEX idx_prog_org (organization_id)
) ENGINE=InnoDB;

CREATE TABLE skill_matrix (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    organization_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    skill_name VARCHAR(120) NOT NULL,
    category VARCHAR(80) DEFAULT 'TECHNICAL',
    current_level INT NOT NULL DEFAULT 1,
    required_level INT NOT NULL DEFAULT 5,
    gap_score INT GENERATED ALWAYS AS (GREATEST(required_level - current_level, 0)) STORED,
    assessed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_skill_org FOREIGN KEY (organization_id) REFERENCES organizations(id),
    CONSTRAINT fk_skill_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT uk_skill_user_name UNIQUE (user_id, skill_name),
    INDEX idx_skill_org_gap (organization_id, gap_score)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 8. Placement Tracking Module
-- ----------------------------------------------------------------------------
CREATE TABLE companies (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    organization_id BIGINT NOT NULL,
    name VARCHAR(200) NOT NULL,
    industry VARCHAR(120),
    website VARCHAR(255),
    contact_person VARCHAR(150),
    contact_email VARCHAR(150),
    contact_phone VARCHAR(30),
    location VARCHAR(200),
    status ENUM('ACTIVE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_comp_org FOREIGN KEY (organization_id) REFERENCES organizations(id),
    INDEX idx_comp_org (organization_id, status)
) ENGINE=InnoDB;

CREATE TABLE job_openings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    organization_id BIGINT NOT NULL,
    company_id BIGINT NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    required_skills VARCHAR(500),
    location VARCHAR(150),
    salary_package VARCHAR(100),
    positions_count INT NOT NULL DEFAULT 1,
    application_deadline DATE NULL,
    status ENUM('OPEN', 'CLOSED', 'ON_HOLD') NOT NULL DEFAULT 'OPEN',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT fk_job_org FOREIGN KEY (organization_id) REFERENCES organizations(id),
    CONSTRAINT fk_job_comp FOREIGN KEY (company_id) REFERENCES companies(id),
    INDEX idx_job_status (organization_id, status)
) ENGINE=InnoDB;

CREATE TABLE placements (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    organization_id BIGINT NOT NULL,
    candidate_id BIGINT NOT NULL,
    job_opening_id BIGINT NOT NULL,
    placement_status ENUM('APPLIED', 'SHORTLISTED', 'INTERVIEWING', 'OFFERED', 'ACCEPTED', 'REJECTED', 'JOINED') NOT NULL DEFAULT 'APPLIED',
    offered_ctc VARCHAR(100),
    offer_date DATE NULL,
    joining_date DATE NULL,
    remarks TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_place_org FOREIGN KEY (organization_id) REFERENCES organizations(id),
    CONSTRAINT fk_place_cand FOREIGN KEY (candidate_id) REFERENCES users(id),
    CONSTRAINT fk_place_job FOREIGN KEY (job_opening_id) REFERENCES job_openings(id),
    INDEX idx_place_org_status (organization_id, placement_status)
) ENGINE=InnoDB;

CREATE TABLE interview_rounds (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    placement_id BIGINT NOT NULL,
    round_number INT NOT NULL DEFAULT 1,
    round_name VARCHAR(120) NOT NULL,
    scheduled_at DATETIME NOT NULL,
    interviewer_name VARCHAR(150),
    feedback TEXT,
    result ENUM('PENDING', 'PASSED', 'FAILED') NOT NULL DEFAULT 'PENDING',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_round_place FOREIGN KEY (placement_id) REFERENCES placements(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 9. Notifications & Audit Logs
-- ----------------------------------------------------------------------------
CREATE TABLE notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    organization_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    channel ENUM('IN_APP', 'EMAIL', 'SMS', 'PUSH') NOT NULL DEFAULT 'IN_APP',
    event_type ENUM('ENROLLMENT', 'COURSE_COMPLETION', 'ASSESSMENT_DUE', 'CERTIFICATE_ISSUED', 'SYSTEM') NOT NULL DEFAULT 'SYSTEM',
    is_read TINYINT(1) NOT NULL DEFAULT 0,
    sent_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notif_org FOREIGN KEY (organization_id) REFERENCES organizations(id),
    CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_notif_user_read (user_id, is_read, sent_at)
) ENGINE=InnoDB;

CREATE TABLE audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    organization_id BIGINT NULL,
    user_id BIGINT NULL,
    username VARCHAR(180),
    action VARCHAR(120) NOT NULL,
    module VARCHAR(100) NOT NULL,
    details TEXT,
    ip_address VARCHAR(64),
    device VARCHAR(255),
    event_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_audit_org_time (organization_id, event_time),
    INDEX idx_audit_module (module, action),
    INDEX idx_audit_user (user_id)
) ENGINE=InnoDB;
