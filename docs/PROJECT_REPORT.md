# BMS INSTITUTE OF TECHNOLOGY & MANAGEMENT
### (Autonomous Institution Affiliated to VTU, Belagavi, Approved by AICTE)
### Yelahanka, Bengaluru – 560064
### DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING

---

# A DBMS MINI-PROJECT REPORT
### On
## **campusEvents: Centralized Campus Event Management System**

**Submitted in partial fulfillment of the requirements for the course:**  
**Database Management Systems Laboratory (Course Code: 1BCS303)**  
**Semester: III | Academic Year: 2026 – 2027**

---

### **Submitted By:**
**Name:** Ketan Kumar Jha  
**USN:** 1BY23CS001  
**Batch / Section:** CSE – Batch 1  

### **Under the Guidance of:**
**Prof. Malini M**  
Assistant Professor  
Department of Computer Science & Engineering  
BMS Institute of Technology & Management  

---

## CERTIFICATE

This is to certify that the mini-project entitled **"campusEvents: Centralized Campus Event Management System"** is a bona fide work carried out by **Ketan Kumar Jha (USN: 1BY23CS001)** in partial fulfillment of the academic requirements for the award of III Semester Bachelor of Engineering in Computer Science & Engineering of Visvesvaraya Technological University, Belagavi and BMS Institute of Technology & Management during the academic year 2026–2027.

It is certified that all corrections/suggestions indicated for internal assessment have been incorporated in this report. The project has been approved as it satisfies the academic requirements in respect of the mini-project work prescribed for the said degree.

<br><br>

----------------------------------- &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; -----------------------------------  
**Prof. Malini M** &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; **Dr. Thippeswamy G**  
Course Faculty &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Head of Department, Dept. of CSE  

---

## DECLARATION

I, **Ketan Kumar Jha (USN: 1BY23CS001)**, student of the Third Semester B.E. in Computer Science and Engineering at BMS Institute of Technology & Management, Yelahanka, hereby declare that the project work titled **"campusEvents: Centralized Campus Event Management System"** has been independently executed by me under the supervision of **Prof. Malini M**.

I further declare that this system adheres to all DBMS course outcomes (CO1 through CO5) including third normal form (3NF) database normalization, transactional ACID compliance, stored procedures, triggers, views, and full-stack DB-UI integration.

**Date:** 28th November 2026  
**Place:** Bengaluru  
**Signature:** *Ketan Kumar Jha*

---

## ABSTRACT

The traditional extracurricular event management process across collegiate institutions is plagued by structural fragmentation. Event notices are circulated informally across student WhatsApp groups, registrations are recorded on uncoordinated Google Forms without real-time seat capping, attendance is physically recorded on sheets of paper vulnerable to proxy attendance, and certificate generation is delayed by weeks or done manually without verifiable authentication.

To address these vulnerabilities, **campusEvents** was developed as a centralized, enterprise-grade, relational database-driven web application. Built on an enterprise MySQL 8.0 relational back-end and modern React.js client, the system manages the complete campus event lifecycle across three distinct operational roles: **Institutional Administrators**, **Club Coordinators**, and **Students**.

The database architecture features **12 normalized relational entities** strictly designed up to **Third Normal Form (3NF) and BCNF**, eliminating insertion, update, and deletion anomalies. Advanced relational database concepts are leveraged to guarantee data consistency: **Stored Procedures** with transaction management (`COMMIT`/`ROLLBACK`) and pessimistic row locking (`FOR UPDATE`) prevent seat over-subscription under high concurrency; **Active Database Triggers** prevent physical venue double-booking and automate attendance records; and **Indexed Relational Views** provide aggregated analytical reporting. The application integrates cryptographically signed QR code passes for student check-in, an automated **PDFKit** landscape certificate generation engine, and a public verification registry utilizing SHA-256 integrity hashes.

An automated 12-point database verification suite was authored to mathematically and experimentally validate all relational constraints, triggers, and procedures, achieving 100% pass rates.

---

## TABLE OF CONTENTS

1. [CHAPTER 1: INTRODUCTION & PROBLEM STATEMENT](#chapter-1-introduction--problem-statement)
2. [CHAPTER 2: REQUIREMENT SPECIFICATION (CO1)](#chapter-2-requirement-specification-co1)
3. [CHAPTER 3: SYSTEM ARCHITECTURE & DESIGN](#chapter-3-system-architecture--design)
4. [CHAPTER 4: DATABASE MODELING & NORMALIZATION (CO2, CO4)](#chapter-4-database-modeling--normalization-co2-co4)
5. [CHAPTER 5: ADVANCED DBMS FEATURES IMPLEMENTED (CO5)](#chapter-5-advanced-dbms-features-implemented-co5)
6. [CHAPTER 6: SQL QUERY IMPLEMENTATION & RELATIONAL ALGEBRA (CO3)](#chapter-6-sql-query-implementation--relational-algebra-co3)
7. [CHAPTER 7: USER INTERFACE & FULL-STACK INTEGRATION (CO5)](#chapter-7-user-interface--full-stack-integration-co5)
8. [CHAPTER 8: SYSTEM TESTING & VERIFICATION](#chapter-8-system-testing--verification)
9. [CHAPTER 9: CONCLUSION & FUTURE SCOPE](#chapter-9-conclusion--future-scope)
10. [REFERENCES](#references)

---

## CHAPTER 1: INTRODUCTION & PROBLEM STATEMENT

### 1.1 Background & Motivation
BMS Institute of Technology & Management hosts numerous vibrant student clubs, cultural societies, technical chapters (such as CodeChef, IEEE, and Rotaract), and departmental student bodies. Each semester, over 50 technical symposiums, hackathons, sports tournaments, and workshops are conducted. 

### 1.2 Limitations of the Existing System
Prior to this project, event logistics were executed through decentralized, ad-hoc mechanisms:
1. **Unregulated Seat Capacities:** Google Forms do not support real-time concurrency locking. If an auditorium accommodates 150 students, a viral link often receives 250+ submissions, forcing organizers to turn away students at the venue.
2. **Double-Booking of Physical Facilities:** Multiple clubs routinely reserved the Main Seminar Hall or Amphitheater for the same date and time slot because reservations were tracked in disconnected physical logbooks.
3. **Proxy Attendance & Paper Inefficiencies:** Attendance collected via sign-in sheets led to rampant proxy attendance, damaged records, and hours spent transcribing physical signatures into spreadsheets.
4. **Certificate Fraud & Processing Latency:** Coordinators manually edited certificate templates in design software, leading to typographical errors, weeks of administrative delay, and certificates lacking cryptographic authenticity.

### 1.3 Proposed System Objectives
The **campusEvents** system provides an end-to-end relational solution:
- **Centralized Event Catalog:** Institutional calendar of approved events filtered by club, category, and date.
- **ACID-Compliant Registration Engine:** Enforcing capacity limits through pessimistic row-locking (`FOR UPDATE`) within stored procedures.
- **Venue Conflict Prevention Trigger:** Database-level enforcement rejecting overlapping venue allocations.
- **Contactless QR-Pass Check-in:** Instant attendance recording with fraud-prevention checks.
- **On-the-Fly Tamper-Evident Certification:** Automated generation of digitally signed PDF certificates containing public verification hashes and serial numbers.

---

## CHAPTER 2: REQUIREMENT SPECIFICATION (CO1)

### 2.1 Functional Requirements

#### Module A: Authentication & Identity
- Secure login and registration for students with USN and college email validation.
- Role-Based Access Control (RBAC) separating Admin, Coordinator, and Student permissions.
- Password hashing using industry-standard bcrypt (salt factor: 10).

#### Module B: Event Proposal & Administrative Moderation
- Coordinators can draft and submit event proposals including title, description, category, venue, capacity, date, start time, end time, and registration deadlines.
- Institutional Administrators can approve or reject proposals with recorded justification.

#### Module C: Student Registration & Pass Issuance
- Real-time seat availability countdown.
- Unique cryptographic registration token and QR pass generation upon registration.
- Duplicate registration rejection via composite unique constraints.

#### Module D: Attendance Verification
- High-speed QR scanning via device camera or optical scanner.
- Manual check-in fallback for exceptional edge cases.
- Duplicate scan prevention.

#### Module E: Automated Certification Engine
- Dynamic PDF generation for attendees with verified `PRESENT` status.
- Unique certificate serial numbers (e.g. `CAMPUS-2026-E4-97195669`) and SHA-256 hashes.
- Public certificate verification page accessible to potential employers and academic bodies.

### 2.2 Non-Functional Requirements
- **Data Integrity & Consistency:** Zero partial registrations or seat overbooking under race conditions.
- **High Performance:** Query response times under 50ms achieved through strategic indexing.
- **Usability:** Commercial SaaS dark-mode UI inspired by Vercel and Linear, with responsive layouts for mobile and desktop screens.

---

## CHAPTER 3: SYSTEM ARCHITECTURE & DESIGN

```
┌─────────────────────────────────────────────────────────────┐
│                    REACT.JS CLIENT (Vite)                   │
│  - Tailwind CSS Glassmorphism Dark UI (#090F20, #6957F5)    │
│  - Recharts Visual Analytics (Area, Bar, Pie charts)        │
│  - html5-qrcode Live Optical Scanner Camera Engine          │
│  - Axios Client with JWT Bearer Token Interceptors          │
└──────────────────────────────┬──────────────────────────────┘
                               │ HTTP / REST APIs (JSON)
┌──────────────────────────────▼──────────────────────────────┐
│                    NODE.JS / EXPRESS BACKEND                │
│  - JWT Authentication & RBAC Middleware                     │
│  - PDFKit Landscape High-Resolution Certificate Generator   │
│  - Crypto Module (SHA-256 Hashing & Tokenization)           │
│  - Centralized Exception & Validation Error Handlers        │
└──────────────────────────────┬──────────────────────────────┘
                               │ mysql2 Connection Pool
┌──────────────────────────────▼──────────────────────────────┐
│                    MYSQL 8.0 RELATIONAL DATABASE            │
│  - 12 Tables in 3NF / BCNF                                  │
│  - 3 Stored Procedures with ACID Transactions & Locks       │
│  - 5 Triggers (Overlap Prevention, Auto Attendance)         │
│  - 5 Materialized Analytical Views & 12 Performance Indexes │
└─────────────────────────────────────────────────────────────┘
```

---

## CHAPTER 4: DATABASE MODELING & NORMALIZATION (CO2, CO4)

### 4.1 Conceptual Entity Relationship Diagram
The conceptual ER diagram models the 6 mandatory core entities (`Student`, `Club`, `Event`, `Registration`, `Venue`, `Certificate`) along with extended supporting entities (`Users`, `Club Coordinators`, `Event Categories`, `Attendance`, `Notifications`, `Audit Logs`).

The system uses standard academic **Peter Chen Notation** (entities in rectangles, relationships in diamonds, total participation in double lines, primary keys underlined in ovals) alongside industry-standard **Crow's Foot Relational Notation**:

```mermaid
flowchart TD
    classDef strongEntity fill:#0f172a,stroke:#38bdf8,stroke-width:2px,color:#f8fafc,rx:3,ry:3;
    classDef weakEntity fill:#1e1b4b,stroke:#a855f7,stroke-width:2px,stroke-dasharray: 4 2,color:#f8fafc,rx:3,ry:3;
    classDef assocEntity fill:#1e293b,stroke:#06b6d4,stroke-width:2px,color:#f8fafc,rx:3,ry:3;
    classDef relDiamond fill:#312e81,stroke:#818cf8,stroke-width:1.5px,color:#e0e7ff;
    classDef idRelDiamond fill:#4c0519,stroke:#fb7185,stroke-width:1.5px,color:#ffe4e6;

    U["<b>USERS</b>"]:::strongEntity
    S["<b>STUDENTS</b>"]:::strongEntity
    C["<b>CLUBS</b>"]:::strongEntity
    V["<b>VENUES</b>"]:::strongEntity
    CAT["<b>CATEGORIES</b>"]:::strongEntity
    E["<b>EVENTS</b>"]:::strongEntity
    CC["<b>CLUB_COORDINATORS</b>"]:::assocEntity
    R["<b>REGISTRATIONS</b>"]:::assocEntity
    ATT["<b>ATTENDANCE</b>"]:::weakEntity
    CRT["<b>CERTIFICATES</b>"]:::weakEntity

    r_ext{{"<b>EXTENDS</b><br/><i>1:1</i>"}}:::relDiamond
    r_lead{{"<b>LEADS</b><br/><i>0..1:N</i>"}}:::relDiamond
    r_cc{{"<b>COORDINATES</b><br/><i>M:N</i>"}}:::relDiamond
    r_host{{"<b>HOSTS</b><br/><i>1:N</i>"}}:::relDiamond
    r_ven{{"<b>BOOKED_AT</b><br/><i>N:1</i>"}}:::relDiamond
    r_cat{{"<b>TAGGED_AS</b><br/><i>N:1</i>"}}:::relDiamond
    r_reg{{"<b>REGISTERS</b><br/><i>M:N</i>"}}:::relDiamond
    r_att{{"<b>VERIFIES</b><br/><i>1:1</i>"}}:::idRelDiamond
    r_crt{{"<b>AWARDS</b><br/><i>1:0..1</i>"}}:::idRelDiamond

    U ---|"1 (1,1)"| r_ext ===|"1 (1,1) [Total]"| S
    U ---|"0..1"| r_lead ---|"N"| C
    U --- r_cc --- C
    C ---|"1"| r_host ===|"N [Total]"| E
    V ---|"1"| r_ven ===|"N [Total]"| E
    CAT ---|"1"| r_cat ===|"N [Total]"| E
    S --- r_reg --- E
    R ---|"1 (1,1)"| r_att ===|"1 (1,1) [Total]"| ATT
    R ---|"1 (1,1)"| r_crt ===|"0..1 (0,1)"| CRT
```

> **Full Detailed ER Diagram Specification:**  
> For the exhaustive 3-module detailed Chen diagrams (with all 80+ attribute ovals, key markers, and $(min, max)$ structural constraints), complete 12-table physical Crow's foot ERD, cascading action matrix, and viva defense guide, refer to the dedicated specification document:  
> 🔗 [**Comprehensive ER Diagram Documentation (docs/ER_DIAGRAM.md)**](ER_DIAGRAM.md).

### 4.2 Normalization Proof: 1NF to 3NF & BCNF

#### Step 1: Unnormalized Form (UNF) to 1NF
- All multi-valued attributes and repeating event arrays were converted into individual tuples.
- Atomic domains enforced for all columns.
- Primary key established: `(StudentUSN, EventID)`.

#### Step 2: 1NF to 2NF (Elimination of Partial Dependencies)
In 1NF, student details (`StudentName`, `StudentDept`) depended solely on `StudentUSN`, while event details (`EventTitle`, `VenueCapacity`) depended solely on `EventID`.
- Decomposed into distinct relations: `STUDENTS`, `EVENTS`, and `REGISTRATIONS`.

#### Step 3: 2NF to 3NF (Elimination of Transitive Dependencies)
In 2NF, `EventID` $\to$ `VenueID` $\to$ `VenueCapacity` represented a transitive dependency ($X \to Y \to Z$).
- Decomposed into dedicated relations: `VENUES`, `CLUBS`, `EVENT_CATEGORIES`, and `USERS`.
- Resulting relations: Every non-key attribute depends strictly on the primary key, the whole key, and nothing but the key.

#### Step 4: Verification of Boyce-Codd Normal Form (BCNF)
In every functional dependency $X \to Y$ across all 12 tables, determinant $X$ is a superkey, confirming compliance with BCNF.

---

## CHAPTER 5: ADVANCED DBMS FEATURES IMPLEMENTED (CO5)

### 5.1 Stored Procedures & Pessimistic Row Locking
To guarantee ACID atomicity and isolation during concurrent student registrations, the system relies on stored procedure `sp_register_student_for_event`:

```sql
-- Pessimistic locking of the event row to prevent over-subscription
SELECT max_capacity, registration_deadline, approval_status, status
INTO v_capacity, v_deadline, v_approval_status, v_event_status
FROM events
WHERE id = p_event_id
FOR UPDATE;

-- Capacity check inside atomic transaction
SELECT COUNT(*) INTO v_registered_count
FROM registrations
WHERE event_id = p_event_id AND status = 'confirmed';

IF v_registered_count >= v_capacity THEN
    ROLLBACK;
    SET p_status_code = 'ERR_CAPACITY_FULL';
    SET p_message = 'Registration closed: Event has reached maximum seating capacity.';
    LEAVE proc_label;
END IF;
```

### 5.2 Venue Overlap Prevention Trigger
Physical facility collisions are programmatically blocked before commit using database trigger `trg_prevent_venue_overlap`:

```sql
CREATE TRIGGER trg_prevent_venue_overlap
BEFORE INSERT ON events
FOR EACH ROW
BEGIN
    DECLARE v_conflict_count INT;
    
    SELECT COUNT(*) INTO v_conflict_count
    FROM events
    WHERE venue_id = NEW.venue_id
      AND event_date = NEW.event_date
      AND status != 'cancelled'
      AND (
          (NEW.start_time >= start_time AND NEW.start_time < end_time) OR
          (NEW.end_time > start_time AND NEW.end_time <= end_time) OR
          (NEW.start_time <= start_time AND NEW.end_time >= end_time)
      );

    IF v_conflict_count > 0 THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Venue Conflict: The selected venue is already booked for this time slot.';
    END IF;
END;
```

### 5.3 Relational Views for Reporting
The system creates 5 relational views to eliminate repeated complex joins:
1. `upcoming_events_view`: Chronological public event listings.
2. `event_registration_summary`: Calculated registration counts, seats remaining, and capacity percentage.
3. `student_participation_view`: Individual student attendance metrics and participation rate (%).
4. `certificate_eligibility_view`: Filtered roster of PRESENT attendees awaiting credentials.
5. `club_analytics_view`: Club-level aggregated events, registrations, and certificate counts.

---

## CHAPTER 6: SQL QUERY IMPLEMENTATION & RELATIONAL ALGEBRA (CO3)

The project implements **22 distinct SQL queries** categorized across:
1. **DML Statements:** INSERT with foreign key checks, conditional UPDATE, and DELETE.
2. **Multi-table Joins:** Inner Joins, Left Outer Joins, and a 5-Table relational star query.
3. **Aggregations:** COUNT, SUM, AVG, MIN, MAX with GROUP BY and HAVING clauses.
4. **Nested Subqueries:** Scalar subqueries using `IN`, derived tables (inline views in FROM), and row-correlated subqueries.
5. **Relational Calculus:** `EXISTS` semi-joins and `NOT EXISTS` anti-semi-joins for student activity auditing.
6. **Analytical CASE Expressions:** Real-time temporal windowing and status classification.

*(Refer to `docs/SQL_QUERIES.md` for full syntax and execution details).*

---

## CHAPTER 7: USER INTERFACE & FULL-STACK INTEGRATION (CO5)

The front-end is crafted as a high-performance Single Page Application (SPA) utilizing:
- **Tailwind CSS Glassmorphism:** Color palette built on Deep Navy (`#090F20`), Card Indigo (`#151F35`), Violet (`#6957F5`), and Emerald (`#17B890`).
- **Visual Analytics:** Interactive Recharts graphs (monthly registrations AreaChart, category distribution PieChart, club performance BarChart).
- **Three Role Dashboards:**
  - **Admin:** System KPIs, Club Management, Venue Provisioning, Event Moderation, and Student Directory.
  - **Coordinator:** Event Proposal Form, Registered Attendee Roster, Optical QR Scanner, and Certificate Generation.
  - **Student:** Event Explorer with instant search and category filters, QR Pass Modal, Registration Ledger, and One-Click Certificate Download.
- **Public Certificate Verification:** Live credential check at `/verify/:identifier` accessible without login.

---

## CHAPTER 8: SYSTEM TESTING & VERIFICATION

### 8.1 Automated Database Verification Suite
An automated test runner (`server/tests/db_tests.js`) programmatically executes 12 rigorous validation checks against the live MySQL instance:

| Test ID | Test Category | Validation Target | Result |
| :--- | :--- | :--- | :--- |
| **T01** | Database Connectivity | Active connection to `campusevents_db` pool | **PASS** |
| **T02** | Schema Cardinality | Existence of all 12 normalized tables | **PASS** |
| **T03** | Integrity Constraints | Rejection of duplicate USN via UNIQUE key | **PASS** |
| **T04** | Check Constraints | Enforcing semester bounds (`1 <= semester <= 8`) | **PASS** |
| **T05** | Stored Procedures | Rollback of duplicate registration via `sp_register` | **PASS** |
| **T06** | Concurrency & Check-in | Rejection of duplicate attendance scan | **PASS** |
| **T07** | Business Logic | Certificate generation rejected for non-PRESENT students | **PASS** |
| **T08** | Database Triggers | Venue double-booking rejected with SQLSTATE 45000 | **PASS** |
| **T09** | Database Views | Execution of `upcoming_events_view` | **PASS** |
| **T10** | Database Views | Execution of `event_registration_summary` | **PASS** |
| **T11** | Database Views | Execution of `student_participation_view` | **PASS** |
| **T12** | Certificate Engine | PDFKit generation of landscape verifiable certificate | **PASS** |

**Summary: 12 Passed | 0 Failed (100% Pass Rate)**

---

## CHAPTER 9: CONCLUSION & FUTURE SCOPE

### 9.1 Conclusion
The **campusEvents** platform successfully transitions collegiate event management from fragmented social media chats and spreadsheets into an enterprise-grade relational database solution. By rigorously complying with academic standards set forth by BMSIT&M (Course Code: 1BCS303), the project demonstrates:
- Academic excellence in **relational normalization up to 3NF/BCNF**.
- Transactional integrity using **stored procedures with pessimistic locking**.
- System automation using **database triggers and relational views**.
- Modern full-stack development with a **production-ready React and Node.js architecture**.

### 9.2 Future Scope
- **Push Notifications via WebSockets:** Real-time alerts when registration opens for high-demand events.
- **Facial Recognition Attendance:** Biometric check-in as an adjunct to QR code scanning.
- **Inter-Collegiate Federation:** Multi-tenant architecture permitting events across VTU-affiliated institutions.

---

## REFERENCES
1. Silberschatz, A., Korth, H. F., & Sudarshan, S. (2020). *Database System Concepts* (7th ed.). McGraw-Hill Education.
2. Elmasri, R., & Navathe, S. B. (2016). *Fundamentals of Database Systems* (7th ed.). Pearson.
3. MySQL 8.0 Reference Manual: Stored Programs, Views, and Triggers. Oracle Corporation.
4. Express.js Documentation: https://expressjs.com/
5. React.js Documentation: https://react.dev/
6. BMS Institute of Technology & Management – Department of CSE, *DBMS Mini Project Guidelines & Titles (1BCS303)*, Academic Year 2026–2027.
