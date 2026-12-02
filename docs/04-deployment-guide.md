# Deployment Guide

## 1. Local Docker Compose Deployment (Recommended)
1. Ensure Docker Desktop / Docker Engine is running.
2. Optionally set `OPENAI_API_KEY` in your environment for live OpenAI-compatible AI responses.
3. Run:
   ```bash
   docker compose up -d --build
   ```
4. Access Services:
   - **Frontend (React 18)**: `http://localhost:3000`
   - **Backend API (Spring Boot 3)**: `http://localhost:8080`
   - **Swagger UI**: `http://localhost:8080/swagger-ui.html`
   - **Prometheus**: `http://localhost:9090`
   - **Grafana**: `http://localhost:3001` (`admin` / `admin_password`)

## 2. Demo Credentials
All seeded accounts use password `Admin@123`:
- **Super Admin**: `superadmin@lms.com`
- **Org Admin**: `orgadmin@lms.com`
- **Trainer**: `trainer@lms.com`
- **Learner**: `learner@lms.com`
- **HR Manager**: `hr@lms.com`

## 3. Manual Local Development
- **Database**: Run `database/schema.sql` and `database/seed.sql` on MySQL 8.0.
- **Backend**: `cd backend && mvn spring-boot:run`
- **Frontend**: `cd frontend && npm install && npm start`
