# campusEvents – Database Normalization Proof (1NF, 2NF, 3NF & BCNF)

**Course:** Database Management Systems (1BCS303)  
**Academic Assessment:** Component 4 – Normalization & Schema Design (CO4)  
**Institution:** BMS Institute of Technology & Management (BMSIT&M)

---

## 1. Introduction to Normalization in campusEvents

Database Normalization is the systematic technique of organizing relational database schemas to:
1. **Minimize data redundancy.**
2. **Eliminate insertion, update, and deletion anomalies.**
3. **Ensure data dependencies are logical and integrity-preserving.**

This document provides a formal, step-by-step mathematical decomposition of the campus event management problem from an unnormalized state (UNF) through First Normal Form (1NF), Second Normal Form (2NF), Third Normal Form (3NF), and Boyce-Codd Normal Form (BCNF).

---

## 2. Unnormalized Form (UNF)

Prior to implementing a relational database, campus event records were maintained in flat spreadsheets or Google Forms exports resembling the following single relation:

$$\text{RAW\_EVENT\_RECORD} = \{ \text{StudentUSN}, \text{StudentName}, \text{StudentEmail}, \text{StudentDept}, \text{EventTitle}, \text{EventDate}, \text{ClubName}, \text{LeadCoordName}, \text{VenueName}, \text{VenueCapacity}, \text{RegToken}, \text{AttendanceStatus}, \text{CertNumber} \}$$

### Anomalies in UNF:
- **Repeating Groups:** A student registering for 5 events causes their name, USN, department, and email to repeat 5 times.
- **Insertion Anomaly:** A new club or newly constructed auditorium cannot be added unless an event is scheduled and at least one student registers.
- **Update Anomaly:** If a student changes their contact number or department, every past registration row must be located and modified. Missing one row leads to inconsistent records.
- **Deletion Anomaly:** If the only student registered for an event cancels, deleting that record unintentionally destroys all event details, club information, and venue specifications.

---

## 3. First Normal Form (1NF)

### 1NF Definition
> A relation $R$ is in First Normal Form if and only if all underlying domains contain only **atomic (indivisible) values**, and there are **no repeating groups or multi-valued attributes**. Furthermore, a unique primary key must identify each tuple.

### Transformation from UNF to 1NF:
1. Decompose multi-valued lists (e.g., student registered for multiple workshops represented as comma-separated values) into distinct rows.
2. Establish a composite primary key to uniquely distinguish each registration record:
   $$\text{Candidate Key} = \{ \text{StudentUSN}, \text{EventTitle}, \text{EventDate} \}$$

### 1NF Relational Representation:
$$\text{EVENT\_REGISTRATION\_1NF}(\underline{\text{StudentUSN}}, \underline{\text{EventID}}, \text{StudentName}, \text{StudentEmail}, \text{StudentDept}, \text{EventTitle}, \text{EventDate}, \text{ClubName}, \text{LeadCoordName}, \text{VenueName}, \text{VenueCapacity}, \text{RegToken}, \text{AttendanceStatus}, \text{CertSerial})$$

### Remaining Issues in 1NF:
While atomic, this table suffers from **Partial Dependencies** because non-prime attributes depend only on a subset of the composite primary key $(\text{StudentUSN}, \text{EventID})$.

---

## 4. Second Normal Form (2NF)

### 2NF Definition
> A relation $R$ is in Second Normal Form if it is in **1NF** and **no non-prime attribute is partially dependent on any candidate key**. All non-prime attributes must depend on the **entire (full) primary key**.

### Functional Dependencies in 1NF:
1. $\{\text{StudentUSN}, \text{EventID}\} \to \text{RegToken}, \text{AttendanceStatus}, \text{CertSerial}$ **(Full Key Dependency)**
2. $\text{StudentUSN} \to \text{StudentName}, \text{StudentEmail}, \text{StudentDept}$ **(Partial Dependency on StudentUSN)**
3. $\text{EventID} \to \text{EventTitle}, \text{EventDate}, \text{ClubName}, \text{LeadCoordName}, \text{VenueName}, \text{VenueCapacity}$ **(Partial Dependency on EventID)**

### 2NF Decomposition:
To eliminate partial dependencies, we project the relation into three independent relations:

1. **STUDENT_INFO** ($\underline{\text{StudentUSN}}$, StudentName, StudentEmail, StudentDept)
   - Primary Key: `StudentUSN`
   - All attributes fully depend on `StudentUSN`.

2. **EVENT_INFO** ($\underline{\text{EventID}}$, EventTitle, EventDate, ClubName, LeadCoordName, VenueName, VenueCapacity)
   - Primary Key: `EventID`
   - All attributes fully depend on `EventID`.

3. **REGISTRATION_RECORDS** ($\underline{\text{StudentUSN}}^*, \underline{\text{EventID}}^*$, RegToken, AttendanceStatus, CertSerial)
   - Primary Key: `(StudentUSN, EventID)`
   - All attributes (`RegToken`, `AttendanceStatus`, `CertSerial`) require both the student and the event to be uniquely determined.

---

## 5. Third Normal Form (3NF)

### 3NF Definition
> A relation $R$ is in Third Normal Form if it is in **2NF** and **no non-prime attribute is transitively dependent on the primary key**. That is, for every functional dependency $X \to Y$, either:
> 1. $X$ is a superkey, or
> 2. $Y$ is a prime attribute (part of a candidate key).

*(Informally: Every non-key attribute must depend on the key, the whole key, and nothing but the key, so help me Codd!)*

### Identifying Transitive Dependencies in 2NF Relations:

In **EVENT_INFO** ($\underline{\text{EventID}}$, EventTitle, EventDate, ClubName, LeadCoordName, VenueName, VenueCapacity):
- $\text{EventID} \to \text{ClubName}$ and $\text{ClubName} \to \text{LeadCoordName}$  
  $\implies \text{EventID} \to \text{LeadCoordName}$ is a **Transitive Dependency** ($X \to Y \to Z$).
- $\text{EventID} \to \text{VenueName}$ and $\text{VenueName} \to \text{VenueCapacity}$  
  $\implies \text{EventID} \to \text{VenueCapacity}$ is a **Transitive Dependency** ($X \to Y \to Z$).

In **REGISTRATION_RECORDS** ($\underline{\text{RegID}}$, StudentID, EventID, RegToken, AttendanceStatus, CertSerial, IssueDate):
- $\text{RegID} \to \text{CertSerial}$ and $\text{CertSerial} \to \text{IssueDate}$  
  $\implies \text{RegID} \to \text{IssueDate}$ is a **Transitive Dependency**.

In **STUDENT_INFO** ($\underline{\text{StudentID}}$, UserID, USN, FullName, Email, Role):
- Separating authentication login credentials (`users`) from student academic records (`students`) isolates identity management from student-specific properties.

### 3NF Decomposition (The Implemented Production Schema):

We isolate each determinant into its own relation with proper primary and foreign keys:

1. **USERS** ($\underline{\text{id}}$, email, password_hash, full_name, role)
   - Dependency: $\text{id} \to \text{email}, \text{password\_hash}, \text{full\_name}, \text{role}$
   - Primary Key: `id` (Superkey) $\implies$ **3NF Satisfied**

2. **STUDENTS** ($\underline{\text{id}}$, $\text{user\_id}^*$, usn, department, semester, section, phone_number)
   - Dependencies: $\text{id} \to \text{user\_id}, \text{usn}, \text{department}, \text{semester}$; $\text{usn} \to \text{id}$
   - Determinants are candidate keys $\implies$ **3NF Satisfied**

3. **CLUBS** ($\underline{\text{id}}$, club_name, club_code, description, logo_url, lead_coordinator_id)
   - Dependencies: $\text{id} \to \text{club\_name}, \text{club\_code}, \text{description}$
   - Primary Key: `id` $\implies$ **3NF Satisfied**

4. **VENUES** ($\underline{\text{id}}$, venue_name, building, capacity, has_projector, has_sound_system)
   - Dependencies: $\text{id} \to \text{venue\_name}, \text{building}, \text{capacity}$
   - Primary Key: `id` $\implies$ **3NF Satisfied**

5. **EVENTS** ($\underline{\text{id}}$, club_id, category_id, venue_id, title, description, event_date, start_time, end_time, registration_deadline, max_capacity, registration_fee, approval_status, status, created_by)
   - Dependencies: $\text{id} \to \text{all event attributes}$
   - All references to clubs, venues, categories, and coordinators are foreign key IDs $\implies$ **3NF Satisfied**

6. **REGISTRATIONS** ($\underline{\text{id}}$, event_id, student_id, registration_token, qr_code_url, status, registered_at)
   - Dependencies: $\text{id} \to \text{event\_id}, \text{student\_id}, \text{registration\_token}$; $\text{registration\_token} \to \text{id}$
   - Unique: `(event_id, student_id)` $\implies$ **3NF Satisfied**

7. **ATTENDANCE** ($\underline{\text{id}}$, registration_id, event_id, student_id, status, marked_at, marked_by, verification_method)
   - Dependencies: $\text{id} \to \text{registration\_id}, \text{status}, \text{marked\_at}$; $\text{registration\_id} \to \text{id}$
   - Unique: `registration_id` $\implies$ **3NF Satisfied**

8. **CERTIFICATES** ($\underline{\text{id}}$, registration_id, event_id, student_id, certificate_number, verification_hash, issue_date, pdf_file_path, download_count)
   - Dependencies: $\text{id} \to \text{all cert attributes}$; $\text{certificate\_number} \to \text{id}$; $\text{verification\_hash} \to \text{id}$
   - Determinants are candidate keys $\implies$ **3NF Satisfied**

---

## 6. Functional Dependency (FD) Matrix & BCNF Analysis

| Relation | Candidate Keys | Primary Key | Functional Dependencies ($X \to Y$) | Determinant $X$ is Superkey? | Normal Form Achieved |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **users** | `id`, `email` | `id` | `id -> email, password_hash, full_name, role`<br>`email -> id` | Yes | **BCNF / 3NF** |
| **students** | `id`, `usn`, `user_id` | `id` | `id -> user_id, usn, dept, sem`<br>`usn -> id, user_id` | Yes | **BCNF / 3NF** |
| **clubs** | `id`, `club_name`, `club_code` | `id` | `id -> club_name, club_code, description`<br>`club_code -> id` | Yes | **BCNF / 3NF** |
| **venues** | `id`, `venue_name` | `id` | `id -> venue_name, building, capacity`<br>`venue_name -> id` | Yes | **BCNF / 3NF** |
| **events** | `id` | `id` | `id -> title, club_id, venue_id, date, capacity` | Yes | **BCNF / 3NF** |
| **registrations** | `id`, `registration_token`, `(event_id, student_id)` | `id` | `id -> event_id, student_id, token, status`<br>`token -> id`<br>`(event_id, student_id) -> id` | Yes | **BCNF / 3NF** |
| **attendance** | `id`, `registration_id` | `id` | `id -> registration_id, status, marked_at`<br>`registration_id -> id, status` | Yes | **BCNF / 3NF** |
| **certificates** | `id`, `registration_id`, `certificate_number`, `verification_hash` | `id` | `id -> reg_id, cert_no, hash, pdf_path`<br>`certificate_number -> id`<br>`verification_hash -> id` | Yes | **BCNF / 3NF** |

### Conclusion on Normalization
Every functional dependency in the system has a determinant $X$ that is a **Superkey** of its respective table. Therefore, the **campusEvents** database satisfies not only 3NF, but the stricter **Boyce-Codd Normal Form (BCNF)**, guaranteeing zero update, insertion, or deletion anomalies.
