# Madinaty (مدينتي) — R5 Graduation Documentation Suite

**Program:** Digital Egypt Pioneers Initiative (DEPI — رواد مصر الرقمية)  
**Track:** Software Development (React Frontend Web Developer)  
**Team:** Demian Eid (Team Leader) · Giovani Joseph (Team Member)  
**Supervisor:** Eng. Mohamed Abdelsalam  
**Production URL:** [https://madinaty-ten.vercel.app](https://madinaty-ten.vercel.app)  
**Repository:** [https://github.com/demianeid/madinaty](https://github.com/demianeid/madinaty)  
**Last Verified:** December 4, 2026 (`main` branch, 91/91 Vitest unit tests passing, 0 ESLint/TSC errors, 36 clean Next.js build routes)

---

## R5 Deliverable Traceability Matrix (Steps 1–7)

| R5 Documentation Step | Required Deliverables | File in `project-documentation/` |
|---|---|---|
| **Step 1: Project Planning & Management** | Project Proposal, Phased Gantt Chart (visual embedded), Milestones, Team Roles, Resource Allocation, Risk Matrix & KPIs | [`01_Project_Planning_and_Management.docx`](./01_Project_Planning_and_Management.docx) |
| **Step 2: Lecturer Review** | Milestone Instructor Feedback, Executed Codebase Improvements & Final R5 Grading Alignment | [`02_Lecturer_Review_and_Evaluation.docx`](./02_Lecturer_Review_and_Evaluation.docx) |
| **Step 3: Requirements Gathering** | Stakeholder Analysis, User Stories & Acceptance Criteria, Functional Requirements (FR-01–FR-12) & Non-Functional Requirements (NFR-01–NFR-05) | [`03_Requirements_Gathering.docx`](./03_Requirements_Gathering.docx) |
| **Step 4: System Analysis & Design** | Problem & Objectives, Use Case Diagram, Software Architecture, ERD (22 Tables / 12 Enums), DFD Level 0 & 1, Sequence, 10-State Lifecycle, Class, Activity & Component Diagrams, 15-Screen UI/UX Inventory & Cloud Deployment Topology | [`04_System_Analysis_and_Design.docx`](./04_System_Analysis_and_Design.docx) |
| **Step 5: Implementation (Source Code & Execution)** | Directory Structure, Security & Coding Standards, GitHub Feature-Branch CI/CD Flow, System Requirements, Local Setup, `.env.example` Template Reference & Live Deployment Runbook | [`05_Implementation_and_Execution.docx`](./05_Implementation_and_Execution.docx) |
| **Step 6: Testing & Quality Assurance** | QA Strategy, 10 Vitest Suites (91 Passing Tests), Playwright E2E Specs, Static Analysis (`eslint`, `tsc`, `build`) & Bug Resolution Log | [`06_Testing_and_QA.docx`](./06_Testing_and_QA.docx) |
| **Step 7A: User Manual** | End-User Guide for Citizen/Resident, Authority Staff (6 Alexandria Agencies), System Admin & Public `/track` Visitor + Emergency Notice | [`07_User_Manual.docx`](./07_User_Manual.docx) |
| **Step 7B: Technical & API Documentation** | All 23 REST API Endpoints Reference, Complete 22-Model & 12-Enum Database Dictionary + Embedded Infographic | [`08_Technical_and_API_Documentation.docx`](./08_Technical_and_API_Documentation.docx) |
| **Reference: Literature Review** | Comparative Civic Issue-Tracking Systems, Workflow State Machines & Privacy Architecture (Zero Fabricated Citations Policy) | [`09_Literature_Review.docx`](./09_Literature_Review.docx) |
| **Step 7C: Project Presentation** | 12-Slide 16:9 Landscape Keynote Presentation Deck | [`10_Project_Presentation.pdf`](./10_Project_Presentation.pdf) |
| **DEPI Executive Infographic** | 2560 × 1440 Visual Summary Poster compliant with DEPI Template Guide | [`Madinaty_DEPI_Infographic.png`](./Madinaty_DEPI_Infographic.png) |

---

## Domain Snapshot (Alexandria Governorate Coverage)

- **6 Active Official Authorities:** `asdco-drainage`, `awco-water`, `nahdet-misr-waste`, `aedc-electricity`, `alex-roads`, `alex-tourism-beaches`.
- **4 Geographic Macro-Sectors & 10 Official Districts (`lib/alexandria/sectors.ts`):**
  1. **`ALX_EAST` — قطاع شرق الإسكندرية:** حي المنتزه أول (`ALX-MON1`)، حي المنتزه ثان (`ALX-MON2`)، حي شرق (`ALX-EAST`).
  2. **`ALX_CENTRAL` — قطاع وسط والمدينة التاريخية:** حي وسط (`ALX-MID`)، حي الجمرك (`ALX-GOM`)، حي غرب (`ALX-WEST`).
  3. **`ALX_WEST` — قطاع غرب والساحل:** حي العجمي شاملاً الدخيلة والبيطاش والهانوفيل وأبو يوسف والكيلو 21 (`ALX-AGM`).
  4. **`ALX_SOUTH` — قطاع العامرية والجنوب الصناعي:** حي العامرية أول (`ALX-AMR1`)، حي العامرية ثان (`ALX-AMR2`)، مركز ومدينة برج العرب (`ALX-BRG`).
- **10 Deterministic Report States:** `NEW`, `UNDER_REVIEW`, `ASSIGNED`, `IN_PROGRESS`, `WAITING_FOR_RESIDENT`, `RESOLVED`, `REJECTED`, `CLOSED`, `CLOSED_NO_RESPONSE`, `REOPENED`.
- **Automated Daily Appeal Cron:** Runs daily at `02:00 UTC` via `/api/cron/process-appeals` protected by fail-closed `CRON_SECRET` Bearer verification.
