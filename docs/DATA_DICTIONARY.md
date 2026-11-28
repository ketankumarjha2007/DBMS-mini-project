# campusEvents – Comprehensive Data Dictionary

**Course:** Database Management Systems (1BCS303)  
**Department:** Computer Science and Engineering  
**Institution:** BMS Institute of Technology & Management (BMSIT&M)  
**Database Name:** `campusevents_db` | **Engine:** MySQL 8.0 (InnoDB) | **Charset:** `utf8mb4_unicode_ci`

---

## Table of Contents
1. [users](#1-table-users)
2. [students](#2-table-students)
3. [clubs](#3-table-clubs)
4. [club_coordinators](#4-table-club_coordinators)
5. [venues](#5-table-venues)
6. [event_categories](#6-table-event_categories)
7. [events](#7-table-events)
8. [registrations](#8-table-registrations)
9. [attendance](#9-table-attendance)
10. [certificates](#10-table-certificates)
11. [notifications](#11-table-notifications)
12. [audit_logs](#12-table-audit_logs)

---

### 1. Table: `users`
Stores all registered system accounts across student, coordinator, and administrator roles.

| Column | Data Type | Nullable | Key / Constraint | Default | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | INT | NO | PRIMARY KEY, AUTO_INCREMENT | - | Unique system user ID |
| `email` | VARCHAR(120) | NO | UNIQUE | - | Unique user login email address |
| `password_hash` | VARCHAR(255) | NO | - | - | bcrypt hashed password (salt rounds: 10) |
| `full_name` | VARCHAR(100) | NO | - | - | Full legal name of user |
| `role` | ENUM | NO | CHECK ('admin', 'coordinator', 'student') | 'student' | System authorization role |
| `avatar_url` | VARCHAR(255) | YES | - | NULL | URL to profile picture |
| `is_active` | BOOLEAN | NO | - | TRUE | Account activity status flag |
| `created_at` | TIMESTAMP | YES | - | CURRENT_TIMESTAMP | Account creation timestamp |
| `updated_at` | TIMESTAMP | YES | - | CURRENT_TIMESTAMP ON UPDATE | Account last updated timestamp |

---

### 2. Table: `students`
Stores academic profile information for users with role `student`.

| Column | Data Type | Nullable | Key / Constraint | Default | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | INT | NO | PRIMARY KEY, AUTO_INCREMENT | - | Unique student entity ID |
| `user_id` | INT | NO | UNIQUE, FK (`users.id`) | - | Link to base authentication user |
| `usn` | VARCHAR(20) | NO | UNIQUE | - | University Seat Number (e.g. 1BY23CS001) |
| `department` | VARCHAR(60) | NO | - | - | Academic department (CSE, ISE, ECE, MECH, etc.) |
| `semester` | INT | NO | CHECK (`semester` BETWEEN 1 AND 8) | - | Current undergraduate semester |
| `section` | VARCHAR(5) | YES | - | NULL | Class section identifier (e.g., A, B, C) |
| `phone_number` | VARCHAR(15) | YES | - | NULL | Contact mobile number |
| `created_at` | TIMESTAMP | YES | - | CURRENT_TIMESTAMP | Record creation timestamp |

*Referential Action:* `user_id` $\to$ `users(id)` ON DELETE CASCADE ON UPDATE CASCADE.

---

### 3. Table: `clubs`
Stores information about recognized student clubs and societies.

| Column | Data Type | Nullable | Key / Constraint | Default | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | INT | NO | PRIMARY KEY, AUTO_INCREMENT | - | Unique club ID |
| `club_name` | VARCHAR(100) | NO | UNIQUE | - | Formal club name |
| `club_code` | VARCHAR(20) | NO | UNIQUE | - | Acronym/code (e.g., CODECHEF, IEEE, ROTARACT) |
| `description` | TEXT | YES | - | NULL | Club mission statement and overview |
| `logo_url` | VARCHAR(255) | YES | - | NULL | URL to club official logo |
| `lead_coordinator_id` | INT | YES | FK (`users.id`) | NULL | User ID of primary faculty/student head |
| `is_active` | BOOLEAN | NO | - | TRUE | Club active operational status |
| `created_at` | TIMESTAMP | YES | - | CURRENT_TIMESTAMP | Club registration timestamp |

*Referential Action:* `lead_coordinator_id` $\to$ `users(id)` ON DELETE SET NULL ON UPDATE CASCADE.

---

### 4. Table: `club_coordinators`
Associative table modeling the $M:N$ assignment of coordinators to clubs.

| Column | Data Type | Nullable | Key / Constraint | Default | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | INT | NO | PRIMARY KEY, AUTO_INCREMENT | - | Unique coordination assignment ID |
| `club_id` | INT | NO | FK (`clubs.id`) | - | Assigned club ID |
| `user_id` | INT | NO | FK (`users.id`) | - | Assigned user ID |
| `role_title` | VARCHAR(60) | NO | - | 'Club Coordinator' | Position title (e.g., President, Tech Lead) |
| `appointed_at` | DATE | NO | - | (CURDATE()) | Appointment date |

*Constraints:* UNIQUE KEY (`club_id`, `user_id`).  
*Referential Action:* ON DELETE CASCADE ON UPDATE CASCADE.

---

### 5. Table: `venues`
Maintains campus facilities (auditoriums, seminar halls, labs, grounds).

| Column | Data Type | Nullable | Key / Constraint | Default | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | INT | NO | PRIMARY KEY, AUTO_INCREMENT | - | Unique venue ID |
| `venue_name` | VARCHAR(100) | NO | UNIQUE | - | Facility name (e.g., Main Auditorium) |
| `building` | VARCHAR(100) | NO | - | - | Campus building (e.g., Academic Block 4) |
| `capacity` | INT | NO | CHECK (`capacity` > 0) | - | Maximum seating capacity |
| `has_projector` | BOOLEAN | NO | - | TRUE | Presence of AV projector |
| `has_sound_system` | BOOLEAN | NO | - | TRUE | Presence of audio/PA system |
| `is_available` | BOOLEAN | NO | - | TRUE | Facility maintenance status |
| `created_at` | TIMESTAMP | YES | - | CURRENT_TIMESTAMP | Facility registration timestamp |

---

### 6. Table: `event_categories`
Classification taxonomy for campus events (Technical, Cultural, Sports, etc.).

| Column | Data Type | Nullable | Key / Constraint | Default | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | INT | NO | PRIMARY KEY, AUTO_INCREMENT | - | Category identifier |
| `category_name` | VARCHAR(50) | NO | UNIQUE | - | Category label |
| `description` | VARCHAR(255) | YES | - | NULL | Category scope |
| `icon` | VARCHAR(50) | NO | - | 'Tag' | Lucide-React icon name |
| `is_active` | BOOLEAN | NO | - | TRUE | Active status |

---

### 7. Table: `events`
Core entity storing all planned, approved, and executed campus events.

| Column | Data Type | Nullable | Key / Constraint | Default | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | INT | NO | PRIMARY KEY, AUTO_INCREMENT | - | Unique event ID |
| `club_id` | INT | NO | FK (`clubs.id`) | - | Hosting club ID |
| `category_id` | INT | NO | FK (`event_categories.id`) | - | Event category ID |
| `venue_id` | INT | NO | FK (`venues.id`) | - | Assigned campus venue ID |
| `title` | VARCHAR(150) | NO | - | - | Public event title |
| `description` | TEXT | NO | - | - | Detailed event description & agenda |
| `event_date` | DATE | NO | - | - | Scheduled date of occurrence |
| `start_time` | TIME | NO | - | - | Scheduled event start time |
| `end_time` | TIME | NO | - | - | Scheduled event end time |
| `registration_deadline` | DATETIME | NO | - | - | Cutoff timestamp for registrations |
| `max_capacity` | INT | NO | CHECK (`max_capacity` > 0) | - | Maximum attendee ceiling |
| `registration_fee` | DECIMAL(8,2) | NO | CHECK (`registration_fee` >= 0) | 0.00 | Registration fee in INR (0.00 = Free) |
| `banner_url` | VARCHAR(255) | YES | - | NULL | Promotional event banner URL |
| `approval_status` | ENUM | NO | 'pending', 'approved', 'rejected' | 'pending' | Administrative moderation status |
| `rejection_reason` | TEXT | YES | - | NULL | Admin explanation if rejected |
| `status` | ENUM | NO | 'draft', 'registration_open', 'completed', 'cancelled' | 'draft' | Lifecycle operational state |
| `created_by` | INT | NO | FK (`users.id`) | - | Coordinator user ID who proposed event |
| `created_at` | TIMESTAMP | YES | - | CURRENT_TIMESTAMP | Creation timestamp |
| `updated_at` | TIMESTAMP | YES | - | CURRENT_TIMESTAMP ON UPDATE | Last update timestamp |

*Constraints:* CHECK (`end_time` > `start_time`).  
*Triggers:* `trg_prevent_venue_overlap` executes BEFORE INSERT & BEFORE UPDATE.

---

### 8. Table: `registrations`
Tracks individual student registrations for approved events.

| Column | Data Type | Nullable | Key / Constraint | Default | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | INT | NO | PRIMARY KEY, AUTO_INCREMENT | - | Unique registration ID |
| `event_id` | INT | NO | FK (`events.id`) | - | Event registered for |
| `student_id` | INT | NO | FK (`students.id`) | - | Student registering |
| `registration_token` | VARCHAR(64) | NO | UNIQUE | - | Unique cryptographic pass token |
| `qr_code_url` | MEDIUMTEXT | YES | - | NULL | Base64 PNG QR code data URL |
| `status` | ENUM | NO | 'confirmed', 'cancelled', 'waitlisted' | 'confirmed' | Registration state |
| `registered_at` | TIMESTAMP | YES | - | CURRENT_TIMESTAMP | Registration timestamp |

*Constraints:* UNIQUE KEY (`event_id`, `student_id`) [Prevents double registration].  
*Trigger:* `trg_after_registration_insert` automatically creates empty `attendance` entry and student notification.

---

### 9. Table: `attendance`
Stores physical attendance verification records for each confirmed registration.

| Column | Data Type | Nullable | Key / Constraint | Default | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | INT | NO | PRIMARY KEY, AUTO_INCREMENT | - | Unique attendance record ID |
| `registration_id` | INT | NO | UNIQUE, FK (`registrations.id`) | - | Registration pass reference (1:1) |
| `event_id` | INT | NO | FK (`events.id`) | - | Denormalized event reference for fast joins |
| `student_id` | INT | NO | FK (`students.id`) | - | Denormalized student reference |
| `status` | ENUM | NO | 'PRESENT', 'ABSENT', 'NOT_MARKED' | 'NOT_MARKED' | Verification outcome |
| `marked_at` | TIMESTAMP | YES | - | NULL | Timestamp of check-in |
| `marked_by` | INT | YES | FK (`users.id`) | NULL | Coordinator user who scanned QR or marked manual |
| `verification_method` | ENUM | NO | 'QR_SCAN', 'MANUAL_OVERRIDE' | 'QR_SCAN' | Audit trail of verification channel |
| `remarks` | VARCHAR(255) | YES | - | NULL | Additional coordinator notes |

---

### 10. Table: `certificates`
Stores tamper-evident credentials generated for attendees with status `PRESENT`.

| Column | Data Type | Nullable | Key / Constraint | Default | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | INT | NO | PRIMARY KEY, AUTO_INCREMENT | - | Unique certificate ID |
| `registration_id` | INT | NO | UNIQUE, FK (`registrations.id`) | - | Link to attendance registration |
| `event_id` | INT | NO | FK (`events.id`) | - | Event credential is for |
| `student_id` | INT | NO | FK (`students.id`) | - | Student credential is for |
| `certificate_number` | VARCHAR(64) | NO | UNIQUE | - | Public serial number (e.g. CAMPUS-2026-E1-0001) |
| `verification_hash` | VARCHAR(64) | NO | UNIQUE | - | Cryptographic SHA-256 integrity hash |
| `issue_date` | DATE | NO | - | - | Date of certificate issuance |
| `pdf_file_path` | VARCHAR(255) | NO | - | - | File path to generated PDFKit document |
| `download_count` | INT | NO | - | 0 | Number of times PDF was downloaded |
| `created_at` | TIMESTAMP | YES | - | CURRENT_TIMESTAMP | Creation timestamp |

---

### 11. Table: `notifications`
Stores in-app notifications delivered to users.

| Column | Data Type | Nullable | Key / Constraint | Default | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | INT | NO | PRIMARY KEY, AUTO_INCREMENT | - | Unique notification ID |
| `user_id` | INT | NO | FK (`users.id`) | - | Recipient user ID |
| `title` | VARCHAR(120) | NO | - | - | Brief subject headline |
| `message` | TEXT | NO | - | - | Full notification message |
| `type` | VARCHAR(30) | NO | - | 'info' | Notification category (`success`, `warning`, `event`) |
| `is_read` | BOOLEAN | NO | - | FALSE | Read acknowledgement flag |
| `created_at` | TIMESTAMP | YES | - | CURRENT_TIMESTAMP | Generation timestamp |

---

### 12. Table: `audit_logs`
Provides non-repudiation audit tracking of administrative and coordinator activities.

| Column | Data Type | Nullable | Key / Constraint | Default | Description |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | INT | NO | PRIMARY KEY, AUTO_INCREMENT | - | Unique audit log ID |
| `user_id` | INT | YES | FK (`users.id`) | NULL | User responsible for operation |
| `action` | VARCHAR(60) | NO | - | - | Action name (e.g. APPROVE_EVENT, ISSUE_CERT) |
| `entity_type` | VARCHAR(40) | NO | - | - | Modified entity (events, certificates, etc.) |
| `entity_id` | INT | YES | - | NULL | Primary key ID of modified record |
| `details` | TEXT | YES | - | NULL | JSON or textual description of changes |
| `ip_address` | VARCHAR(45) | YES | - | NULL | Client IP address |
| `created_at` | TIMESTAMP | YES | - | CURRENT_TIMESTAMP | Audit log timestamp |
