# MITAOE – Smart Placement and Career Management Portal

## 1. Project Overview

The **MITAOE Smart Placement and Career Management Portal** is dedicated institutional placement software built for **MIT Academy of Engineering (MITAOE), Alandi, Pune**. It coordinates the complete campus recruitment workflow across five roles—**Student**, **Faculty**, **Recruiter**, **Training & Placement Officer (TPO)**, and **Super Admin**—with responsive dashboards, interactive forms, stateful workflows, and simulated client-side persistence.

> **Frontend Prototype Note**: This application currently runs completely in the browser using interconnected mock services (`src/services/`) and `localStorage` persistence. Future integration will connect each domain service to separate Spring Boot microservices.

---

## 2. Architecture Overview

- **Application Type**: Dedicated Single-Page Application (SPA) with protected role routing (no public marketing homepage; root `/` redirects directly to `/login`).
- **State & Persistence**: React Context (`AuthContext`, `DemoDataContext`, `ToastContext`) backed by browser `localStorage` (`src/services/storage.ts`).
- **Security Design**:
  - Passwords are validated in-memory (`src/data/testAccounts.ts`) and are **never stored** inside `localStorage`.
  - Protected routes enforce role isolation in the frontend; backend JWT and ownership checks will enforce authorization in production microservices.

---

## 3. Technology Stack

- **UI Framework**: React 18 + TypeScript
- **Build Tool**: Vite 6
- **Styling**: Tailwind CSS 3 + Custom CSS Design Tokens (`src/styles/tokens.css`, `src/styles/global.css`)
- **Routing**: React Router v6
- **Icons & Charts**: Lucide React & Recharts
- **Testing**: Vitest (`src/__tests__/workflow.test.ts`)

---

## 4. Folder Structure

```text
├── public/img/
│   ├── branding/           # Official MITAOE logo and favicon
│   ├── campus/             # MITAOE academic building exterior (login visual)
│   ├── companies/          # Default corporate placeholder logo
│   ├── ui/                 # Default profile avatar
│   └── image-sources.md    # Image provenance and attribution log
├── src/
│   ├── __tests__/          # End-to-end Vitest workflow tests
│   ├── components/
│   │   ├── charts/         # Recharts placement analytics visualizations
│   │   ├── common/         # Reusable UI primitives (Card, Badge, Button, DataTable, Modal)
│   │   └── layout/         # Shared PortalShell (header, collapsible sidebar, inbox drawer)
│   ├── context/            # AuthContext, DemoDataContext, ToastContext
│   ├── data/               # Modular seed datasets & in-memory frontend credentials
│   ├── pages/
│   │   ├── auth/           # Login, Student/Company Signup, Forgot Password
│   │   ├── student/        # 12 Student modules
│   │   ├── faculty/        # 8 Faculty Coordinator modules
│   │   ├── recruiter/      # 10+ Recruiter modules
│   │   ├── tpo/            # 13+ TPO governance modules
│   │   └── admin/          # 11+ Super Admin modules
│   ├── services/           # Microservice-aligned business logic & localStorage layer
│   ├── styles/             # MITAOE Institutional palette tokens and base styles
│   └── types/              # Strict TypeScript interfaces for all entities
```

---

## 5. Application Entry & Routing Map

There is **no public homepage**. Opening the root URL routes directly to authentication:

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Redirects immediately to `/login` |
| `/login` | Public | Split-screen institutional login with Remember Me and validation |
| `/signup` | Public | Student self-registration + separate Company Registration Request form (`Pending`) |
| `/forgot-password` | Public | Password recovery request & institutional contact guidance |
| `/student/*` | `STUDENT` | Authenticated Student workspace (12 routes) |
| `/faculty/*` | `FACULTY` | Authenticated Faculty Coordinator workspace (8 routes) |
| `/recruiter/*` | `RECRUITER` | Authenticated Recruiter workspace (13 routes) |
| `/tpo/*` | `TPO` | Authenticated TPO Governance console (16 routes) |
| `/admin/*` | `SUPER_ADMIN` | Authenticated Super Admin console (14 routes) |

---

## 6. Roles & Responsibilities

1. **Student**: Maintains personal/academic profile & placement preferences, skills, projects, certifications (with Credential ID), local PDF resumes with keyword matcher, checks per-drive eligibility, applies to jobs/internships, tracks interviews, and responds to offers.
2. **Faculty Coordinator**: Reviews assigned branch students, inspects full student profiles, verifies/flags semester CGPA & academic records, records readiness & technical skill assessments, sends candidate recommendations to TPO, and publishes department notices.
3. **Recruiter**: Manages corporate profile & TPO verification, posts multi-step jobs/drives, edits non-closed postings, screens applicants and shortlisted students, schedules interviews, records outcomes, releases offers, and exchanges messages with TPO/Faculty/candidates.
4. **Training & Placement Officer (TPO)**: Overseas campus placement drives, verifies corporate partners, approves/publishes or creates drives, configures and tests drive eligibility cutoffs, monitors recruitment pipelines, coordinates with Faculty on recommendations, broadcasts announcements, and exports placement CSV reports.
5. **Super Admin**: Provisions accounts across all 5 roles, manages role/permission matrix, approves pending company registration requests, configures engineering departments and batch capacity, inspects audit logs, and manages system policies or baseline data resets.

---

## 7. Frontend Testing Accounts

Use any of the following pre-configured accounts on `/login` (passwords are validated in memory and never persisted to `localStorage`):

| Role | Email | Password | Redirect Route | Assigned Holder |
| --- | --- | --- | --- | --- |
| **Student** | `student@mitaoe.test` | `Student@123` | `/student/dashboard` | Vedansh Mahajan (Computer Engg.) |
| **Faculty** | `faculty@mitaoe.test` | `Faculty@123` | `/faculty/dashboard` | Dr. Amit Patil (CSE Coordinator) |
| **Recruiter** | `recruiter@mitaoe.test` | `Recruiter@123` | `/recruiter/dashboard` | Priya Nair (Nexora Cloud Systems) |
| **TPO** | `tpo@mitaoe.test` | `TPO@123` | `/tpo/dashboard` | Dr. Rajendra Patil (Head, T&P Cell) |
| **Super Admin** | `admin@mitaoe.test` | `Admin@123` | `/admin/dashboard` | Sneha Deshpande (System Admin) |

---

## 8. How to Run Locally

```powershell
# 1. Install dependencies
npm install

# 2. Start Vite development server
npm run dev

# 3. Verify TypeScript types, automated workflow tests, and production bundle
npm run typecheck
npm test
npm run build
```

---

## 9. How to Reset Baseline Data

1. Log in as **Super Admin** (`admin@mitaoe.test` / `Admin@123`).
2. Open **System Configuration** (`/admin/settings`).
3. Click **Restore Baseline Data** (restores initial seed records while keeping current setup cleanly usable) or **Clear Storage & Logout** (wipes all browser `localStorage` keys and redirects to `/login`).

---

## 10. Modules Breakdown by Role

- **Student (`/student/*`)**: `Dashboard`, `My Profile` (with Placement Preferences), `Academics`, `Skills`, `Projects`, `Certifications` (with Credential ID & preview), `Resume` (upload/replace/preview/download/match), `Jobs & Internships` (eligibility breakdown), `Applications`, `Interviews`, `Offers`, `Notifications`.
- **Faculty (`/faculty/*`)**: `Dashboard`, `Assigned Students`, `Student Profiles`, `Academic Verification`, `Skill Assessment`, `Placement Recommendations`, `Announcements`, `Notifications`.
- **Recruiter (`/recruiter/*`)**: `Dashboard`, `Company Profile`, `Post a Job`, `Manage Jobs` (edit & submit/close), `Applications`, `Shortlisted Students`, `Interview Scheduling`, `Recruitment Status`, `Messages`, `Notifications` (plus `Offers` and `Reports` analytics).
- **TPO (`/tpo/*`)**: `Dashboard`, `Students`, `Companies`, `Placement Drives` (create & review), `Job Approvals`, `Eligibility Management`, `Applications`, `Interviews`, `Offers`, `Faculty Coordination`, `Announcements`, `Reports` (Recharts + CSV export), `Notifications`.
- **Super Admin (`/admin/*`)**: `Dashboard`, `User Management` (Add/Edit/Toggle status across 5 roles), `Role Management`, `Student Management`, `Faculty Management`, `Company Management` (pending registration approval), `TPO Management`, `Department Management`, `System Configuration` (Single-Offer policy, Company Verification policy, Academic Cycle, Data Reset), `Audit Logs`, `Notifications`.

---

## 11. MITAOE Institutional Design System

Defined in `src/styles/tokens.css` and `tailwind.config.js`:

- **Primary Navy**: `#14264B`
- **Institutional Blue**: `#075A96`
- **Page Background**: `#F4F6F9`
- **Card / Panel Surface**: `#FFFFFF`
- **Subtle Border**: `#E2E7EE`
- **Text Hierarchy**: `#202B3C` (Primary), `#667085` (Secondary)
- **Semantic Status**: `#16865B` (Success), `#D99A22` (Warning), `#D64545` (Danger)
- **Typography**: `Inter`, `Source Sans 3`, sans-serif (`tabular-nums` for CGPA, CTC, and metrics).

---

## 12. Security Boundaries & Storage Hygiene

- **No Stored Passwords**: `src/services/storage.ts` strips any password property on write and wipes legacy v1 storage keys automatically.
- **No Demo Clutter**: `/login` displays a clean institutional portal without credential cheat-sheets or role-switching banners.
- **Role-Guarded Routes**: `ProtectedRoute` in `src/App.tsx` blocks cross-role route access and redirects unauthenticated visitors to `/login`.

---

## 13. Mock Service & Future Microservices Alignment

| Frontend Mock Service | Future Microservice | Responsibility |
| --- | --- | --- |
| `mockAuthService` | `auth-service` (`:8081`) | Login, student signup, user status/role governance |
| `mockStudentService` | `student-service` (`:8082`) | Profiles, placement preferences, skills, projects, certs, resumes |
| `mockCompanyService` | `company-service` (`:8083`) | Corporate partners, verification review, registration requests |
| `mockDriveService` | `drive-service` (`:8084`) | Multi-step drives, eligibility evaluation engine, TPO approvals |
| `mockApplicationService` | `application-service` (`:8085`) | Duplicate-safe applications, pipeline transitions |
| `mockRecruitmentService` | `recruitment-service` (`:8086`) | Interview rounds, feedback, offer letters & single-offer rules |
| `mockCoordinationService` | `coordination-service` | Academic verification, faculty skill assessments, recommendations, messages, announcements, departments |
| `mockReportService` | `reporting-service` | Live KPI calculation, charts, CSV export |

---

## 14. Asset Provenance

Purposeful institutional visual assets reside in `public/img/` (`branding/mitaoe-logo.png`, `branding/favicon.png`, `campus/mitaoe-building.jpg`, `companies/company-placeholder.png`, `ui/default-avatar.png`) and are documented in [`public/img/image-sources.md`](./public/img/image-sources.md). Unrelated stock decorative photos were intentionally removed.

---

## 15. End-to-End Demonstration Walkthrough

1. Sign up as a new Student at `/signup` or log in with `student@mitaoe.test` and update **Placement Preferences** in **My Profile**.
2. Log in as **Faculty** (`faculty@mitaoe.test`) to verify a pending student's academic records, submit a **Skill Assessment**, and recommend a candidate to TPO.
3. Log in as **Recruiter** (`recruiter@mitaoe.test`) to post a job drive, submit verification, advance shortlisted applicants, schedule an interview, and release an offer.
4. Log in as **TPO** (`tpo@mitaoe.test`) to verify companies, approve drives, test eligibility cutoffs, review faculty recommendations, publish an institutional announcement, and export CSV reports.
5. Log in as **Super Admin** (`admin@mitaoe.test`) to approve pending company registration requests, manage engineering departments, provision a Faculty user, inspect Audit Logs, or toggle Single-Offer campus policy.

---

## 16. Automated Testing

Automated Vitest suites in [`src/__tests__/workflow.test.ts`](./src/__tests__/workflow.test.ts) verify seed integrity, absence of passwords in serialized data, all 5 institutional logins, eligibility rules, Faculty verification/assessments/recommendations, Student & Company registration workflows, recruiter isolation, and the end-to-end 8-step placement lifecycle.
