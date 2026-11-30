# campusEvents – Entity Relationship (ER) & Relational Schema Documentation

**Course:** Database Management Systems (1BCS303)  
**Department:** Computer Science and Engineering  
**Institution:** BMS Institute of Technology & Management (BMSIT&M)  
**Project Title:** campusEvents – Centralized Campus Event Management System  
**Core Entities:** Student, Club, Event, Registration, Venue, Certificate (extended to 12 normalized relational entities)

---

## 1. Executive Summary of Database Architecture

The **campusEvents** database (`campusevents_db`) is engineered to resolve the campus-wide problem of decentralized event coordination. Prior to this system, clubs announced events over WhatsApp, registered attendees on ad-hoc Google Forms, marked attendance on paper sheets, and manually distributed certificates weeks later.

The relational model implements:
- **12 Normalized Tables (in Third Normal Form - 3NF)**
- **18 Foreign Key constraints** enforcing referential integrity with cascading updates/deletes where appropriate
- **6 Check constraints** verifying semester bounds (1–8), event timing logic, and positive capacities
- **5 Relational Views** encapsulating reporting and analytical aggregation
- **3 Stored Procedures** enforcing atomic transactions with row-level pessimistic locking (`FOR UPDATE`)
- **5 Active Triggers** ensuring venue conflict prevention and automated operational side-effects
- **12 Performance Indexes** optimizing query execution paths for lookups and joins

---

## 2. Conceptual Entity Relationship (ER) Diagram

The conceptual model models entities, their attributes, and semantic associations.

**Chen notation ER diagram (12 entities, attributes, relationship diamonds and participation cardinalities):**

- [Open the complete 3-page Chen ER diagram (PDF)](campusEvents_ER_Diagram_Chen.pdf)
- [Open the high-resolution first-page preview (PNG)](campusEvents_ER_Diagram_Preview.png)
- Editable vector diagrams: `01_identity_governance.svg`, `02_event_setup.svg`, and `03_registration_lifecycle.svg`.

**Shape legend:** rectangles = entities; ovals = attributes; diamonds = relationships; orange ovals = primary keys (PK); pink ovals = foreign keys (FK); endpoint labels = minimum/maximum cardinality (for example, `0..N`). Unique keys are marked `(UK)` in their attribute ovals. The full model is split into three connected subject-area views so attributes and relationship labels remain legible at report size.

---

## 3. Relational Schema & Foreign Key Map

The physical implementation maps to the following relational schemas:

### Core Relational Notation
1. **USERS** ($\underline{\text{id}}$, email, password\_hash, full\_name, role, avatar\_url, is\_active, created\_at, updated\_at)
2. **STUDENTS** ($\underline{\text{id}}$, $\text{user\_id}^*$, usn, department, semester, section, phone\_number, created\_at)
   - Foreign Key: `user_id` $\to$ `USERS(id)` ON DELETE CASCADE
3. **CLUBS** ($\underline{\text{id}}$, club\_name, club\_code, description, logo\_url, $\text{lead\_coordinator\_id}^*$, is\_active, created\_at)
   - Foreign Key: `lead_coordinator_id` $\to$ `USERS(id)` ON DELETE SET NULL
4. **CLUB\_COORDINATORS** ($\underline{\text{id}}$, $\text{club\_id}^*$, $\text{user\_id}^*$, role\_title, appointed\_at)
   - Foreign Key: `club_id` $\to$ `CLUBS(id)` ON DELETE CASCADE
   - Foreign Key: `user_id` $\to$ `USERS(id)` ON DELETE CASCADE
   - Unique Constraint: `(club_id, user_id)`
5. **VENUES** ($\underline{\text{id}}$, venue\_name, building, capacity, has\_projector, has\_sound\_system, is\_available, created\_at)
6. **EVENT\_CATEGORIES** ($\underline{\text{id}}$, category\_name, description, icon, is\_active)
7. **EVENTS** ($\underline{\text{id}}$, $\text{club\_id}^*$, $\text{category\_id}^*$, $\text{venue\_id}^*$, title, description, event\_date, start\_time, end\_time, registration\_deadline, max\_capacity, registration\_fee, banner\_url, approval\_status, rejection\_reason, status, $\text{created\_by}^*$, created\_at, updated\_at)
   - Foreign Key: `club_id` $\to$ `CLUBS(id)` ON DELETE RESTRICT
   - Foreign Key: `category_id` $\to$ `EVENT_CATEGORIES(id)` ON DELETE RESTRICT
   - Foreign Key: `venue_id` $\to$ `VENUES(id)` ON DELETE RESTRICT
   - Foreign Key: `created_by` $\to$ `USERS(id)` ON DELETE RESTRICT
8. **REGISTRATIONS** ($\underline{\text{id}}$, $\text{event\_id}^*$, $\text{student\_id}^*$, registration\_token, qr\_code\_url, status, registered_at)
   - Foreign Key: `event_id` $\to$ `EVENTS(id)` ON DELETE CASCADE
   - Foreign Key: `student_id` $\to$ `STUDENTS(id)` ON DELETE CASCADE
   - Unique Constraint: `(event_id, student_id)` [Prevents duplicate registrations]
   - Unique Key: `registration_token`
9. **ATTENDANCE** ($\underline{\text{id}}$, $\text{registration\_id}^*$, $\text{event\_id}^*$, $\text{student\_id}^*$, status, marked\_at, $\text{marked\_by}^*$, verification\_method, remarks)
   - Foreign Key: `registration_id` $\to$ `REGISTRATIONS(id)` ON DELETE CASCADE
   - Foreign Key: `event_id` $\to$ `EVENTS(id)` ON DELETE CASCADE
   - Foreign Key: `student_id` $\to$ `STUDENTS(id)` ON DELETE CASCADE
   - Foreign Key: `marked_by` $\to$ `USERS(id)` ON DELETE SET NULL
   - Unique Constraint: `registration_id` [1:1 relationship between Registration and Attendance]
10. **CERTIFICATES** ($\underline{\text{id}}$, $\text{registration\_id}^*$, $\text{event\_id}^*$, $\text{student\_id}^*$, certificate\_number, verification\_hash, issue\_date, pdf\_file\_path, download\_count, created\_at)
    - Foreign Key: `registration_id` $\to$ `REGISTRATIONS(id)` ON DELETE CASCADE
    - Foreign Key: `event_id` $\to$ `EVENTS(id)` ON DELETE CASCADE
    - Foreign Key: `student_id` $\to$ `STUDENTS(id)` ON DELETE CASCADE
    - Unique Constraint: `registration_id` [Ensures at most one certificate per registration]
    - Unique Key: `certificate_number`
    - Unique Key: `verification_hash`
11. **NOTIFICATIONS** ($\underline{\text{id}}$, $\text{user\_id}^*$, title, message, type, is\_read, created\_at)
    - Foreign Key: `user_id` $\to$ `USERS(id)` ON DELETE CASCADE
12. **AUDIT\_LOGS** ($\underline{\text{id}}$, $\text{user\_id}^*$, action, entity\_type, entity\_id, details, ip\_address, created\_at)
    - Foreign Key: `user_id` $\to$ `USERS(id)` ON DELETE SET NULL

---

## 4. Cardinality & Relationship Justification

| Relationship | Entities Involved | Cardinality | Business & Integrity Reason |
| :--- | :--- | :--- | :--- |
| **Authentication Extension** | `USERS` $\leftrightarrow$ `STUDENTS` | **$1:1$** | A user profile of role `student` has exactly one academic profile containing USN, semester, and department. |
| **Club Leadership** | `USERS` $\leftrightarrow$ `CLUB_COORDINATORS` $\leftrightarrow$ `CLUBS` | **$M:N$** | Multiple faculty or student coordinators manage a club, and a senior coordinator may advise more than one club. Resolved via associative entity `CLUB_COORDINATORS`. |
| **Event Organization** | `CLUBS` $\leftrightarrow$ `EVENTS` | **$1:N$** | A club creates multiple events over the academic year. Each event belongs strictly to one host club. |
| **Venue Allocation** | `VENUES` $\leftrightarrow$ `EVENTS` | **$1:N$** | A venue can host multiple events across different dates/times. Prevented from double-booking via database trigger `trg_prevent_venue_overlap`. |
| **Student Enrollment** | `STUDENTS` $\leftrightarrow$ `REGISTRATIONS` $\leftrightarrow$ `EVENTS` | **$M:N$** | Students attend many events, and events host many students. Resolved via `REGISTRATIONS` with unique constraint `(event_id, student_id)`. |
| **Attendance Verification** | `REGISTRATIONS` $\leftrightarrow$ `ATTENDANCE` | **$1:1$** | A confirmed registration has exactly one attendance check-in record. Attendance cannot exist without a valid registration. |
| **Certificate Credentialing** | `REGISTRATIONS` $\leftrightarrow$ `CERTIFICATES` | **$1:0..1$** | Only attendees with status `PRESENT` receive a certificate. Once issued, a unique registration produces exactly one certificate. |