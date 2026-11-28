# campusEvents – Centralized Campus Event Management System

<div align="center">

> **"One Campus. Every Event. One Platform."**

A production-grade, full-stack relational database web application engineered for end-to-end collegiate event lifecycle management.

**Academic Course:** Database Management Systems (Course Code: 1BCS303)  
**Institution:** BMS Institute of Technology & Management (BMSIT&M), Yelahanka, Bengaluru  
**Department:** Computer Science & Engineering | Academic Year: 2026 – 2027  
**Candidate:** Ketan Kumar Jha (USN: 1BY23CS001) | **Faculty Mentor:** Prof. Malini M  

[![MySQL 8.0](https://img.shields.io/badge/MySQL-8.0_InnoDB-blue.svg?logo=mysql)](https://dev.mysql.com/)
[![React 18](https://img.shields.io/badge/Frontend-React_18_+_Vite-61dafb.svg?logo=react)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/UI-Tailwind_CSS_Dark-38bdf8.svg?logo=tailwindcss)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js_+_Express-green.svg?logo=node.js)](https://nodejs.org/)
[![Tests](https://img.shields.io/badge/Tests-12%2F12_PASS-success.svg)](server/tests/db_tests.js)
[![Database](https://img.shields.io/badge/Normal_Form-3NF_%2F_BCNF-purple.svg)](docs/NORMALIZATION.md)

</div>

---

## 📋 Table of Contents
- [Project Overview](#-project-overview)
- [Key Features](#-key-features)
- [System Architecture](#-system-architecture)
- [Database Architecture & DBMS Rigor](#-database-architecture--dbms-rigor)
- [Role-Based Portals & Demo Accounts](#-role-based-portals--demo-accounts)
- [Automated Test Suite (12/12 Passing)](#-automated-test-suite-1212-passing)
- [Academic Documentation Catalog](#-academic-documentation-catalog)
- [Quick Start Guide](#-quick-start-guide)
- [Project Structure](#-project-structure)

---

## 🌟 Project Overview

Collegiate event management across student clubs (e.g. CodeChef, IEEE, Rotaract) is historically fragmented across WhatsApp announcements, uncoordinated Google Forms without real-time seat capping, physical paper attendance rosters, and delayed certificate distribution.

**campusEvents** solves these challenges with a unified relational web application:
1. **Club Event Discovery & Approval Workflow**: Club coordinators draft proposals; administrators moderate and approve events with recorded reasoning.
2. **ACID-Compliant Seat Reservation**: Pessimistic row locking (`FOR UPDATE`) within stored procedures prevents race conditions and over-booking.
3. **Venue Double-Booking Prevention**: Active MySQL triggers reject overlapping venue allocations at the database level (`SQLSTATE '45000'`).
4. **Instant Optical QR Check-In**: Students receive unique cryptographic QR passes. Coordinators verify attendees in real time via live camera scanning or manual token fallback.
5. **Tamper-Evident Digital Certificates**: Automated PDFKit landscape certificate generation with unique serial numbers, SHA-256 integrity hashes, and a public verification registry.

---

## 🔑 Key Features

### 🛡️ Institutional Administrator Portal
- **System KPIs**: Total registered students, active clubs, approved/completed events, attendance rates, and issued certificates.
- **Visual Analytics**: Interactive Recharts graphs (monthly registrations trend, category distributions, club performance bars).
- **Club Directory**: Create, update, and manage student clubs and faculty coordinators.
- **Venue Management**: Monitor facility capacities, AV equipment, and availability.
- **Event Moderation**: One-click approval or rejection with justification feedback.
- **Student Roster**: Directory with USN, department, semester, and participation status.

### 🎯 Club Coordinator Portal
- **Event Proposal Form**: Create events with seat limits, registration deadlines, venue selection, and banner assets.
- **Live Optical QR Scanner**: High-speed camera scanner powered by `html5-qrcode` with audible and visual feedback.
- **Attendee Roster**: Real-time attendance ledger with manual override capabilities.
- **Certificate Issuance**: One-click certificate generation for verified `PRESENT` attendees.

### 🎓 Student Portal
- **Events Explorer**: Instant search by keywords and filter by club or category.
- **Seat Availability Meter**: Dynamic countdown displaying remaining capacity.
- **Digital Registration Pass**: Modal with high-resolution QR pass and unique cryptographic token.
- **Participation History**: Complete ledger of registered events, attendance statuses, and issued certificates.
- **Certificate Vault**: One-click download of landscape PDF certificates.

### 🌐 Public Certificate Verification
- Public lookup page at `/verify/:identifier` allowing prospective employers or academic bodies to authenticate certificates via **Certificate Number** or **SHA-256 Hash**.

---

## 🏗️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS (Custom Dark Palette: `#090F20`, `#6957F5`), Lucide React, Recharts, Axios, `html5-qrcode` |
| **Backend** | Node.js, Express.js, JWT, bcryptjs, PDFKit, QRCode, CORS, dotenv |
| **Database** | MySQL 8.0 (InnoDB), `mysql2` driver with multi-statement procedure calls |
| **Security** | Role-based JWT authentication, salted password hashing, SHA-256 integrity hashing, parameterized SQL queries |

---

## 🗄️ Database Architecture & DBMS Rigor

The application database (`campusevents_db`) satisfies all VTU / BMSIT&M syllabus rubrics:

- **12 Normalized Relational Tables** in Third Normal Form (3NF) and Boyce-Codd Normal Form (BCNF).
- **18 Foreign Key Constraints** maintaining referential integrity with appropriate cascading actions.
- **6 Check Constraints** verifying positive capacities, non-negative fees, and semester boundaries (`1..8`).
- **5 Relational Views**:
  - `upcoming_events_view`: Chronological public event listings.
  - `event_registration_summary`: Calculated registration counts, seats remaining, and capacity percentage.
  - `student_participation_view`: Individual student attendance metrics and participation rate (%).
  - `certificate_eligibility_view`: Filtered roster of `PRESENT` attendees awaiting credentials.
  - `club_analytics_view`: Club-level aggregated events, registrations, and certificate counts.
- **3 Stored Procedures** with transaction management (`COMMIT`/`ROLLBACK`):
  - `sp_register_student_for_event`: Concurrency-safe seat reservation with `FOR UPDATE` row locking.
  - `sp_mark_event_attendance`: QR check-in recording with duplicate scan prevention.
  - `sp_generate_certificate_record`: Atomic credential issuance with attendance validation.
- **5 Active Triggers**:
  - `trg_prevent_venue_overlap`: Blocks overlapping event bookings on the same venue/date/time.
  - `trg_after_registration_insert`: Automatically creates empty attendance entry and in-app notification.
  - `trg_after_attendance_update`: Notifies student upon attendance verification.
  - `trg_after_certificate_insert`: Generates award notification and audit record.

---

## 👥 Role-Based Portals & Demo Accounts

Pre-seeded demonstration accounts for testing and academic evaluation:

| Role | Email | Password | Access Capabilities |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@campusevents.edu` | `Admin@123` | Full administrative control, approvals, clubs, venues, analytics |
| **Coordinator** | `codechef@campusevents.edu` | `Coord@123` | Event creation, QR scanning, attendee roster, certificate generation |
| **Student** | `student1@campusevents.edu` | `Student@123` | Event browsing, registration, QR passes, certificate downloads |
| **Student** | `student2@campusevents.edu` | `Student@123` | Additional student account for multi-user testing |

*(The login screen also features 1-click demo autofill buttons for rapid grading).*

---

## 🧪 Automated Test Suite (12/12 Passing)

Run the automated verification suite to execute 12 programmatic assertions against MySQL:

```bash
node server/tests/db_tests.js
```

```
========================================================
🧪 campusEvents – Automated Database & Backend Test Suite
========================================================

[Group 1: Database Connectivity]
  ✅ PASS: Connected to campusevents_db database

[Group 2: Core Table Cardinality]
  ✅ PASS: All 6 mandatory core entities + normalized tables exist

[Group 3: Constraints & Integrity]
  ✅ PASS: Prevent duplicate student USN via UNIQUE constraint
  ✅ PASS: Enforce CHECK constraint (semester BETWEEN 1 AND 8)

[Group 4: Stored Procedures & Transactions]
  ✅ PASS: Stored Procedure sp_register_student_for_event rollbacks duplicate registration
  ✅ PASS: Stored Procedure sp_mark_event_attendance prevents duplicate check-ins
  ✅ PASS: Stored Procedure rejects certificate issuance for non-PRESENT students

[Group 5: Triggers]
  ✅ PASS: Trigger trg_prevent_venue_overlap blocks overlapping bookings with SQLSTATE 45000

[Group 6: Database Views]
  ✅ PASS: View upcoming_events_view returns operational data
  ✅ PASS: View event_registration_summary computes analytics
  ✅ PASS: View student_participation_view aggregates student attendance rate

[Group 7: PDF Certificate Generation Service]
  ✅ PASS: PDFKit generates valid landscape certificate file

========================================================
📊 Test Summary: Total: 12 | Passed: 12 | Failed: 0
========================================================
```

---

## 📚 Academic Documentation Catalog

Comprehensive academic documentation matching BMSIT&M assessment rubrics (CO1 to CO5):

| Document | Description | Assessment Component |
| :--- | :--- | :--- |
| [**PROJECT_REPORT.md**](docs/PROJECT_REPORT.md) | Complete formal mini-project report with certificate, declaration, abstract, and chapters 1–9 | Full Report Submission |
| [**ER_DIAGRAM.md**](docs/ER_DIAGRAM.md) | Conceptual ER diagram (Mermaid ERD), cardinality analysis, and relational schema mapping | CO2: ER Diagram & Conceptual Design |
| [**NORMALIZATION.md**](docs/NORMALIZATION.md) | Step-by-step mathematical proof of 1NF $\to$ 2NF $\to$ 3NF $\to$ BCNF with functional dependencies | CO4: Normalization & Schema Design |
| [**DATA_DICTIONARY.md**](docs/DATA_DICTIONARY.md) | Technical catalog of all 12 tables, column types, constraints, defaults, and foreign keys | CO2 & CO4: Schema Documentation |
| [**SQL_QUERIES.md**](docs/SQL_QUERIES.md) | Detailed analysis of all 22 SQL queries with joins, aggregates, subqueries, and `EXISTS` | CO3: SQL Query Development |

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v18 or higher)
- MySQL Server 8.0 running locally

### 1. Database Initialization
```bash
mysql -u root -p < server/database/schema.sql
mysql -u root -p < server/database/indexes.sql
mysql -u root -p < server/database/views.sql
mysql -u root -p < server/database/procedures.sql
mysql -u root -p < server/database/triggers.sql
mysql -u root -p < server/database/seed.sql
```

### 2. Backend Setup
```bash
cd server
npm install
npm start
# Server listens on http://localhost:5000
# Health check: http://localhost:5000/api/health
```

### 3. Frontend Setup
```bash
cd client
npm install
npm run dev
# Application opens at http://localhost:5173
```

---

## 📁 Project Structure

```
DBMS Mini project/
├── client/                      # React.js 18 + Vite Frontend
│   ├── src/
│   │   ├── api/axios.js         # Axios instance with JWT interceptors
│   │   ├── components/common/   # Navbar, Sidebar, StatCard, EventCard, QRPassModal
│   │   ├── context/AuthContext  # Role authentication state management
│   │   ├── pages/
│   │   │   ├── admin/           # AdminDashboard, ManageClubs, ManageVenues, EventApprovals, ManageStudents
│   │   │   ├── coordinator/     # CoordinatorDashboard, CreateEvent, QRScanner, EventAttendees
│   │   │   ├── student/         # StudentDashboard, MyRegistrations, MyCertificates
│   │   │   ├── LandingPage.jsx  # Public SaaS landing page
│   │   │   ├── LoginPage.jsx    # Auth portal with 1-click demo logins
│   │   │   └── VerifyCertificatePage.jsx # Public credential verification
│   │   ├── index.css            # Tailwind CSS & glassmorphism theme
│   │   └── App.jsx              # Role-protected route definitions
│   └── package.json
├── server/                      # Node.js + Express.js REST API
│   ├── config/db.js             # MySQL connection pool configuration
│   ├── controllers/             # Express route controllers
│   ├── database/                # Relational SQL architecture scripts
│   │   ├── schema.sql           # 12 Normalized relational tables (3NF)
│   │   ├── indexes.sql          # Performance B-Tree indexes
│   │   ├── views.sql            # 5 Relational reporting views
│   │   ├── procedures.sql       # 3 Stored procedures with ACID transactions
│   │   ├── triggers.sql         # 5 Active database triggers
│   │   ├── seed.sql             # Comprehensive academic test dataset
│   │   └── queries.sql          # 22 Documented academic queries
│   ├── middleware/              # Auth, RBAC, and error-handling middleware
│   ├── routes/                  # Express REST API route mappers
│   ├── services/                # PDFKit certificate & QRCode generation services
│   ├── tests/db_tests.js        # Automated 12-point validation test runner
│   └── server.js                # Express application entry point
├── docs/                        # Academic documentation
│   ├── PROJECT_REPORT.md        # Comprehensive academic project report
│   ├── ER_DIAGRAM.md            # Conceptual ER diagram and schema mapping
│   ├── NORMALIZATION.md         # 1NF, 2NF, 3NF, BCNF normalization proof
│   ├── DATA_DICTIONARY.md       # Complete 12-table data dictionary
│   └── SQL_QUERIES.md           # 22 Documented SQL queries
└── README.md
```

---

<div align="center">
Developed with 💜 by <b>Ketan Kumar Jha</b> (1BY23CS001)<br>
Department of Computer Science and Engineering<br>
<b>BMS Institute of Technology & Management</b>, Bengaluru
</div>
