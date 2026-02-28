# IT Job Portal

A full-stack job recruitment platform built with microservice architecture, featuring AI-powered interview preparation chatbot, CV-based job matching, and role-based access control for job seekers, companies, and platform administrators.

## Table of Contents

- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Features](#features)
- [Database Schema](#database-schema)
- [Getting Started](#getting-started)
- [API Documentation](#api-documentation)
- [Screenshots](#screenshots)

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite, Chakra UI, Tailwind CSS v4, Redux Toolkit (RTK Query), React Router v6, React Hook Form, Yup, Chart.js, Framer Motion, SunEditor, react-pdf |
| **Backend API** | NestJS 10, TypeScript, Prisma ORM, Passport.js (JWT), Swagger |
| **AI Chatbot** | Express, TypeScript, OpenAI GPT-4.1, LangChain (Tool Calling), pdf-parse |
| **Database** | PostgreSQL 15 |
| **Message Broker** | RabbitMQ (AMQP) |
| **File Storage** | AWS S3 (pre-signed URLs) |
| **Email** | Nodemailer (Gmail SMTP) |
| **DevOps** | Docker, Docker Compose |

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend (React)                        │
│                        localhost:5173                            │
└──────────┬──────────────────────┬───────────────────┬───────────┘
           │                      │                   │
           ▼                      ▼                   ▼
┌──────────────────┐  ┌───────────────────┐  ┌────────────────────┐
│   Backend API    │  │  Chatbot Service  │  │  Suggest Service   │
│   (NestJS)       │  │  (Express + AI)   │  │  (Microservice)    │
│  localhost:8081  │  │  localhost:8003    │  │  localhost:8088    │
└──────┬───┬───────┘  └──────┬──────┬─────┘  └────────┬───────────┘
       │   │                 │      │                  │
       │   │     ┌───────────┘      │                  │
       │   │     │                  │                  │
       ▼   ▼     ▼                  ▼                  │
┌────────────┐ ┌──────────┐  ┌───────────┐            │
│ PostgreSQL │ │ RabbitMQ │  │  OpenAI   │            │
│  :5432     │ │  :5672   │◄─┼───────────┼────────────┘
└────────────┘ └──────────┘  │   API     │
                             └───────────┘
```

**Event-Driven Communication:** The Backend API publishes recruitment lifecycle events (create/update/delete) to RabbitMQ, enabling the Suggest Service and Chatbot to stay synchronized with the latest job data.

## Features

### For Job Seekers (USER)

- **Job Search & Filtering** — Browse recruitments with filters (title, job type, salary range, experience level) and pagination
- **Company Directory** — Explore companies with detailed profiles and their active job postings
- **Job Application** — Apply to jobs with a cover letter and PDF CV upload; track application status (Pending/Approved/Rejected)
- **AI Interview Preparation** — Real-time chat with an AI assistant that helps prepare for interviews based on applied positions
- **CV Analysis & Job Matching** — Upload a PDF resume; the AI extracts skills, experience, and education to recommend the most suitable jobs
- **Email Notifications** — Receive email notifications when applications are approved or rejected

### For Company (COMPANY_ADMIN / COMPANY_HR)

- **Recruitment Management** — Create, edit, and delete job postings with a rich-text editor (WYSIWYG), salary range, job type, experience requirements, and deadline
- **Application Review** — View all applicants per job posting; read cover letters, preview CV inline (PDF viewer), and approve/reject candidates
- **HR Account Management** — Company admins can create and remove HR accounts for their organization
- **Company Dashboard** — View statistics: total recruitments, application counts by status, and visual breakdown via pie chart

### For Platform Admin (ADMIN)

- **Admin Dashboard** — Platform-wide analytics: total users, companies, recruitments, applications; monthly user registration trend (line chart); top 5 companies by recruitment count (bar chart)
- **Company Management** — CRUD operations on companies; create company with its initial admin account
- **User Management** — View and manage all registered users across the platform

### AI Chatbot Capabilities

| Feature | Description |
|---------|-------------|
| **Interview Prep** | Context-aware interview practice based on user's actual job applications |
| **Job Search** | Natural language job search — the AI queries the database, ranks results by relevance, and returns matching positions |
| **CV Analysis** | Parses uploaded PDF resumes, extracts key information (skills, experience, education), and generates a structured summary |
| **Job Suggestions** | Matches CV profile against available recruitments and recommends the best-fit positions |

The chatbot uses **OpenAI Function Calling** (Tool Use) with three custom tools: `search_applications`, `search_recruitments`, and `suggest_jobs_from_cv`.

## Database Schema

```
┌──────────┐       ┌───────────┐       ┌──────────────┐
│   User   │──────▶│  Company   │◀──────│ Recruitment  │
│          │  N:1  │            │  1:N  │              │
├──────────┤       ├───────────┤       ├──────────────┤
│ id       │       │ id        │       │ id           │
│ email    │       │ code      │       │ title        │
│ firstName│       │ name      │       │ content      │
│ lastName │       │ description│       │ jobType      │
│ password │       │ address   │       │ minSalary    │
│ role     │       │ logo      │       │ maxSalary    │
│ companyId│       └───────────┘       │ experience   │
└──────┬───┘                           │ deadline     │
       │                               │ companyId    │
       │          ┌───────────┐        └──────┬───────┘
       │     1:N  │Application│   N:1         │
       └─────────▶│           │◀──────────────┘
                  ├───────────┤
                  │ id        │        ┌──────────┐
                  │ status    │   1:1  │  File    │
                  │ message   │───────▶│          │
                  │ userId    │        │ id       │
                  │ cvId      │        │ key (S3) │
                  │recruitmentId       │ name     │
                  └───────────┘        │ size     │
                                       └──────────┘
       ┌──────────┐
       │  Token   │
       ├──────────┤
       │ id       │     Enums:
       │ userId   │     ─────────────────────────
       │access_tkn│     Role: USER, COMPANY_HR,
       │refresh_tkn      COMPANY_ADMIN, ADMIN
       │ expiresAt│     JobType: FULL_TIME, PART_TIME,
       └──────────┘      INTERNSHIP, REMOTE
                        ApplicationStatus: PENDING,
                         APPROVED, REJECTED
```

## Getting Started

### Prerequisites

- Node.js >= 18
- Docker & Docker Compose
- AWS S3 bucket (for file uploads)
- OpenAI API key (for chatbot features)

### 1. Start Infrastructure

```bash
cd jp-chatbot-service
docker compose up -d postgres rabbitmq
```

This starts:
- **PostgreSQL** on `localhost:5432` (user: `postgres`, password: `postgres`, database: `job-portal`)
- **RabbitMQ** on `localhost:5672` (management UI at `localhost:15672`, user: `guest`, password: `guest`)

### 2. Backend API Setup

```bash
cd jp-api
npm install
```

Create `.env` file:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/job-portal"
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
AWS_ACCESS_KEY_ID=your_aws_key
AWS_SECRET_ACCESS_KEY=your_aws_secret
AWS_REGION=us-east-1
BUCKET_NAME=your_s3_bucket
MAIL_USER=your_gmail@gmail.com
MAIL_PASSWORD=your_app_password
AMQP_HOST=localhost
AMQP_PORT=5672
AMQP_USER=guest
AMQP_PASSWORD=guest
AMQP_VHOST=/job-portal
PORT=8081
```

Push database schema and start the server:

```bash
npx prisma db push
npm run start:dev
```

The API will be available at `http://localhost:8081` with Swagger docs at `http://localhost:8081/api`.

### 3. Chatbot Service Setup

```bash
cd jp-chatbot-service
npm install
```

Create `.env` file:

```env
PORT=8003
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=job-portal
OPENAI_API_KEY=your_openai_api_key
JWT_SECRET=your_jwt_secret
AMQP_HOST=localhost
AMQP_PORT=5672
AMQP_USER=guest
AMQP_PASSWORD=guest
AMQP_VHOST=/job-portal
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_aws_key
AWS_SECRET_ACCESS_KEY=your_aws_secret
AWS_S3_BUCKET_NAME=your_s3_bucket
```

```bash
npm run dev
```

### 4. Frontend Setup

```bash
cd jp-frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## API Documentation

Interactive Swagger documentation is available at `http://localhost:8081/api` when the backend is running.

### Key Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/auth/register` | Register a new user account | Public |
| POST | `/auth/login` | User login | Public |
| POST | `/admin/auth/login` | Admin / Company login | Public |
| GET | `/recruitments` | List jobs (with filters) | Public |
| GET | `/recruitments/:id` | Job detail | Public |
| POST | `/applications` | Apply to a job | USER |
| GET | `/companies` | List companies | Public |
| POST | `/files` | Upload file to S3 | Authenticated |
| POST | `/admin/companies` | Create company + admin account | ADMIN |
| POST | `/admin/recruitments` | Create job posting | COMPANY |
| PUT | `/admin/applications/:id/status` | Approve/Reject application | COMPANY |
| GET | `/admin/statistics` | Platform-wide analytics | ADMIN |

## Screenshots

> *Screenshots can be added here*
