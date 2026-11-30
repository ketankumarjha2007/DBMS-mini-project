# campusEvents – Entity Relationship (ER) & Relational Schema Documentation

<div align="center">

# 🏛️ campusEvents Database Architecture
### Comprehensive Conceptual (Chen Notation) & Enterprise Relational (Crow's Foot) ER Modeling

**Academic Course:** Database Management Systems (Course Code: 1BCS303)  
**Institution:** BMS Institute of Technology & Management (BMSIT&M), Yelahanka, Bengaluru  
**Department:** Computer Science & Engineering | **Academic Year:** 2026 – 2027  
**Candidate:** Ketan Kumar Jha (USN: 1BY23CS148) | **Faculty Mentor:** Prof. Malini M  

[![MySQL 8.0](https://img.shields.io/badge/Database-MySQL_8.0_InnoDB-blue.svg?logo=mysql)](https://dev.mysql.com/)
[![Schema Form](https://img.shields.io/badge/Normal_Form-3NF_%2F_BCNF-purple.svg)](NORMALIZATION.md)
[![Relational Entities](https://img.shields.io/badge/Entities-12_Normalized_Tables-indigo.svg)](DATA_DICTIONARY.md)
[![Integrity Constraints](https://img.shields.io/badge/Foreign_Keys-18_Active_Constraints-success.svg)](../server/database/schema.sql)
[![Test Suite](https://img.shields.io/badge/Automated_Tests-12%2F12_PASS-brightgreen.svg)](../server/tests/db_tests.js)

</div>

---

## 📑 Table of Contents

1. [Executive Summary & Database Rigor](#1-executive-summary--database-rigor)
2. [ER Modeling Notations & Symbol Standards Guide](#2-er-modeling-notations--symbol-standards-guide)
3. [Master System-Wide Conceptual Chen ER Diagram](#3-master-system-wide-conceptual-chen-er-diagram)
4. [Modular Conceptual Chen ER Diagrams (Detailed Attribute Level)](#4-modular-conceptual-chen-er-diagrams-detailed-attribute-level)
   - [4.1 Subsystem A: Identity, Role Specialization & Club Governance](#41-subsystem-a-identity-role-specialization--club-governance)
   - [4.2 Subsystem B: Venue Allocation & Event Lifecycle Management](#42-subsystem-b-venue-allocation--event-lifecycle-management)
   - [4.3 Subsystem C: Registration Pass, QR Attendance & Certificate Credentialing](#43-subsystem-c-registration-pass-qr-attendance--certificate-credentialing)
5. [Enterprise Crow's Foot Relational Schema ERD (Physical Schema)](#5-enterprise-crows-foot-relational-schema-erd-physical-schema)
6. [Enhanced Entity-Relationship (EER) Modeling Specialization](#6-enhanced-entity-relationship-eer-modeling-specialization)
7. [Relational Schema Mapping & Formal Notation](#7-relational-schema-mapping--formal-notation)
8. [Referential Integrity & Cascading Actions Matrix](#8-referential-integrity--cascading-actions-matrix)
9. [Cardinality, Modality & Structural Participation Matrix](#9-cardinality-modality--structural-participation-matrix)
10. [Business Rules to DBMS Implementation Mapping](#10-business-rules-to-dbms-implementation-mapping)
11. [Viva-Voce & Academic Examination Defense Guide](#11-viva-voce--academic-examination-defense-guide)

---

## 1. Executive Summary & Database Rigor

The **campusEvents** database (`campusevents_db`) is engineered to solve collegiate event management fragmentation across student clubs (e.g., CodeChef, IEEE, Rotaract). Prior workflows relied on disconnected WhatsApp broadcasts, uncoordinated Google Forms lacking seat capping, paper attendance rosters, and delayed certificate distribution.

### Core DBMS Metrics
- **12 Relational Tables** normalized strictly to Third Normal Form (3NF) and Boyce-Codd Normal Form (BCNF).
- **18 Foreign Key Constraints** maintaining referential integrity across all transactional lifecycle boundaries.
- **6 Check Constraints** enforcing positive capacities, valid semester boundaries (`1..8`), non-negative registration fees, and temporal consistency (`end_time > start_time`).
- **5 Relational Views** encapsulating real-time analytics, seat countdowns, and student credential rosters.
- **3 ACID Stored Procedures** utilizing row-level pessimistic concurrency locking (`SELECT ... FOR UPDATE`) to prevent race conditions during seat reservation.
- **5 Active Triggers** rejecting overlapping venue schedules (`SQLSTATE '45000'`) and automating event side-effects.
- **12 B-Tree Indexes** optimizing search lookups, composite uniqueness, and join paths.

---

## 2. ER Modeling Notations & Symbol Standards Guide

In standard academic computer science (Silberschatz, Korth, Sudarshan / Elmasri & Navathe) as well as modern enterprise engineering, two complementary ER modeling notations are utilized:

### 2.1 The Two Modeling Paradigms

```
┌────────────────────────────────────────────────────────┐
│               Conceptual ER Modeling                   │
│       Peter Chen Notation (1976)                       │
│  - Semantic clarity for academic viva & requirements   │
│  - Distinguishes Entity vs Attribute vs Relationship  │
│  - Highlights Key, Derived, Composite & Multivalued   │
└──────────────────────────┬─────────────────────────────┘
                           │ Mapped via Relational Reduction
                           ▼
┌────────────────────────────────────────────────────────┐
│               Physical Relational ERD                  │
│       Crow's Foot / Information Engineering (IE)       │
│  - Implementation-ready schema for MySQL 8.0 InnoDB   │
│  - Column data types, nullability, PK/FK flags        │
│  - Exact structural cardinality & modality bars       │
└────────────────────────────────────────────────────────┘
```

### 2.2 Chen vs Crow's Foot Symbol Reference Catalog

| Modeling Element | Academic Chen Notation Symbol | Crow's Foot (IE) Notation | Meaning & Semantic Rule |
| :--- | :--- | :--- | :--- |
| **Strong Entity** | **Single Rectangle** `[Entity]` | Box with entity name & attributes | Independent real-world object with primary key (e.g., `USERS`, `EVENTS`, `VENUES`). |
| **Weak Entity** | **Double Rectangle** `[[Entity]]` | Box dependent on foreign key | Existence-dependent entity lacking complete independent key (e.g., `ATTENDANCE`). |
| **Associative Entity** | **Diamond inside Rectangle** | Bridging table box with composite keys | Resolves $M:N$ relationships while holding operational attributes (`REGISTRATIONS`, `CLUB_COORDINATORS`). |
| **Relationship** | **Diamond** `/\ Rel \/` | Connecting solid line with verb phrase | Semantic association binding two or more entities. |
| **Identifying Relationship** | **Double Diamond** | Solid line with mandatory foreign key | Binds a weak/dependent entity to its parent identifying owner. |
| **Key Attribute (PK)** | **Oval with Underlined Text** `(( <u>PK</u> ))` | `PK` indicator beside attribute | Uniquely identifies an entity occurrence (e.g., `id`, `usn`). |
| **Candidate / Unique Key** | **Oval with (UK) designation** | `UK` indicator beside attribute | Alternate identifier strictly enforced unique (e.g., `email`, `registration_token`). |
| **Simple / Atomic Attribute** | **Standard Oval** `(( attr ))` | Attribute name in table compartment | Indivisible atomic data unit (e.g., `role`, `department`). |
| **Composite Attribute** | **Branching Hierarchical Ovals** | Group of constituent columns | Attribute composed of sub-attributes (e.g., `Event Timing` $\to$ `date`, `start_time`, `end_time`). |
| **Derived Attribute** | **Dashed Oval** `(- attr -)` | Calculated column / View expression | Computed dynamically from stored data (e.g., `seats_remaining`, `participation_rate`). |
| **Total Participation** | **Double Connecting Line** `====` | Mandatory endpoint (`||` or `|{`) | Every instance in the entity must participate in the relationship (Existence Dependency). |
| **Partial Participation** | **Single Connecting Line** `----` | Optional endpoint (`o|` or `o{`) | Some instances may not participate in the relationship. |
| **Cardinality Ratio** | `1:1`, `1:N`, `M:N` on edges | Symbols `||`, `|{`, `o{`, `o|` | Maximum number of entity instances that can participate. |
| **Structural Constraint** | `(min, max)` notation | Endpoint modality & cardinality | Exact boundary limits: `(0,1)`, `(1,1)`, `(0,N)`, `(1,N)`. |

---

## 3. Master System-Wide Conceptual Chen ER Diagram

The following high-level diagram represents the entire collegiate event lifecycle. Entities are modeled as rectangles, semantic associations as diamonds, and cardinalities are labeled with both academic cardinality ratios and $(min, max)$ structural constraints. Double lines (`====`) designate **Total Participation** (existence dependency).

```mermaid
flowchart TD
    %% Custom Styling Palette
    classDef strongEntity fill:#0f172a,stroke:#38bdf8,stroke-width:2.5px,color:#f8fafc,rx:4,ry:4;
    classDef weakEntity fill:#1e1b4b,stroke:#a855f7,stroke-width:2.5px,stroke-dasharray: 4 2,color:#f8fafc,rx:4,ry:4;
    classDef assocEntity fill:#1e293b,stroke:#06b6d4,stroke-width:2.5px,color:#f8fafc,rx:4,ry:4;
    classDef relDiamond fill:#312e81,stroke:#818cf8,stroke-width:2px,color:#e0e7ff;
    classDef idRelDiamond fill:#4c0519,stroke:#fb7185,stroke-width:2px,color:#ffe4e6;
    classDef pkOval fill:#7c2d12,stroke:#fb923c,stroke-width:1.8px,color:#ffedd5;
    classDef notifEntity fill:#022c22,stroke:#10b981,stroke-width:2px,color:#f0fdf4,rx:4,ry:4;

    %% Core Strong Entities
    E_USERS["<b>USERS</b><br/><i>(Central Identity)</i>"]:::strongEntity
    E_STUDENTS["<b>STUDENTS</b><br/><i>(Academic Profile)</i>"]:::strongEntity
    E_CLUBS["<b>CLUBS</b><br/><i>(Student Societies)</i>"]:::strongEntity
    E_VENUES["<b>VENUES</b><br/><i>(Campus Facilities)</i>"]:::strongEntity
    E_CATEGORIES["<b>EVENT_CATEGORIES</b><br/><i>(Taxonomy)</i>"]:::strongEntity
    E_EVENTS["<b>EVENTS</b><br/><i>(Event Lifecycle)</i>"]:::strongEntity
    
    %% Associative & Dependent Entities
    E_COORDINATORS["<b>CLUB_COORDINATORS</b><br/><i>(Associative M:N)</i>"]:::assocEntity
    E_REGISTRATIONS["<b>REGISTRATIONS</b><br/><i>(Associative M:N)</i>"]:::assocEntity
    E_ATTENDANCE["<b>ATTENDANCE</b><br/><i>(Check-in Ledger)</i>"]:::weakEntity
    E_CERTIFICATES["<b>CERTIFICATES</b><br/><i>(Digital Credentials)</i>"]:::weakEntity
    E_NOTIFICATIONS["<b>NOTIFICATIONS</b><br/><i>(Event Feeds)</i>"]:::notifEntity
    E_AUDIT["<b>AUDIT_LOGS</b><br/><i>(Security Ledger)</i>"]:::notifEntity

    %% Relationship Diamonds
    R_AUTH{{"<b>EXTENDS</b><br/><i>1 : 1</i>"}}:::relDiamond
    R_LEAD{{"<b>LEADS</b><br/><i>0..1 : N</i>"}}:::relDiamond
    R_COORD_USER{{"<b>APPOINTS</b><br/><i>1 : N</i>"}}:::relDiamond
    R_COORD_CLUB{{"<b>ASSIGNS</b><br/><i>1 : N</i>"}}:::relDiamond
    R_HOSTS{{"<b>HOSTS</b><br/><i>1 : N</i>"}}:::relDiamond
    R_VENUE{{"<b>ALLOCATED_TO</b><br/><i>1 : N</i>"}}:::relDiamond
    R_CAT{{"<b>CLASSIFIES</b><br/><i>1 : N</i>"}}:::relDiamond
    R_CREATES{{"<b>PROPOSES</b><br/><i>1 : N</i>"}}:::relDiamond
    R_REG_STU{{"<b>ENROLLS_IN</b><br/><i>1 : N</i>"}}:::relDiamond
    R_REG_EVT{{"<b>RESERVES</b><br/><i>1 : N</i>"}}:::relDiamond
    R_ATT_VERIFY{{"<b>VERIFIES</b><br/><i>1 : 1</i>"}}:::idRelDiamond
    R_CERT_AWARD{{"<b>AWARDS</b><br/><i>1 : 0..1</i>"}}:::idRelDiamond
    R_NOTIF{{"<b>DISPATCHES</b><br/><i>1 : N</i>"}}:::relDiamond
    R_AUDIT{{"<b>TRACKS</b><br/><i>0..1 : N</i>"}}:::relDiamond

    %% Identity & Governance Connections
    E_USERS ---|"1 (1,1)"| R_AUTH
    R_AUTH ===|"1 (1,1) [Total]"| E_STUDENTS

    E_USERS ---|"0..1 (0,1)"| R_LEAD
    R_LEAD ---|"N (0,N)"| E_CLUBS

    E_USERS ---|"1 (1,1)"| R_COORD_USER
    R_COORD_USER ===|"N (1,N)"| E_COORDINATORS

    E_CLUBS ---|"1 (1,1)"| R_COORD_CLUB
    R_COORD_CLUB ===|"N (1,N)"| E_COORDINATORS

    %% Event Management Connections
    E_CLUBS ---|"1 (1,1)"| R_HOSTS
    R_HOSTS ===|"N (1,N) [Total]"| E_EVENTS

    E_VENUES ---|"1 (1,1)"| R_VENUE
    R_VENUE ===|"N (1,N) [Total]"| E_EVENTS

    E_CATEGORIES ---|"1 (1,1)"| R_CAT
    R_CAT ===|"N (1,N) [Total]"| E_EVENTS

    E_USERS ---|"1 (1,1)"| R_CREATES
    R_CREATES ===|"N (1,N) [Total]"| E_EVENTS

    %% Registration & Attendance Lifecycle Connections
    E_STUDENTS ---|"1 (1,1)"| R_REG_STU
    R_REG_STU ===|"N (0,N)"| E_REGISTRATIONS

    E_EVENTS ---|"1 (1,1)"| R_REG_EVT
    R_REG_EVT ===|"N (0,N)"| E_REGISTRATIONS

    E_REGISTRATIONS ===|"1 (1,1) [Total]"| R_ATT_VERIFY
    R_ATT_VERIFY ===|"1 (1,1) [Total]"| E_ATTENDANCE

    E_REGISTRATIONS ---|"1 (1,1)"| R_CERT_AWARD
    R_CERT_AWARD ===|"0..1 (0,1)"| E_CERTIFICATES

    %% Notification & System Audit Connections
    E_USERS ---|"1 (1,1)"| R_NOTIF
    R_NOTIF ===|"N (0,N)"| E_NOTIFICATIONS

    E_USERS ---|"0..1 (0,1)"| R_AUDIT
    R_AUDIT ===|"N (0,N)"| E_AUDIT
```

> **Legend & Conventions Used in Diagram Above:**
> - **Solid Rectangles (`USERS`, `STUDENTS`, `CLUBS`, `EVENTS`, `VENUES`, `EVENT_CATEGORIES`):** Strong independent entities with their own primary keys.
> - **Dual-Border / Purple Rectangles (`ATTENDANCE`, `CERTIFICATES`):** Dependent entities whose existence requires a corresponding registration.
> - **Cyan Rectangles (`CLUB_COORDINATORS`, `REGISTRATIONS`):** Associative entities resolving $M:N$ relationships.
> - **Thick Double Lines (`====`):** Total Participation (mandatory constraint; entity cannot exist without participating in the relationship).
> - **Single Lines (`----`):** Partial Participation (optional association).
> - **Endpoint Labels `(min, max)`:** Structural constraints indicating minimum and maximum occurrences.

---

## 4. Modular Conceptual Chen ER Diagrams (Detailed Attribute Level)

To maintain crystal-clear legibility at production scale without overlapping attribute ovals, the database is broken down into three specialized academic subsystem diagrams displaying **every single attribute oval**, key markers, and constraints.

```
Subsystem Modular Partitioning:
┌───────────────────────────┐     ┌───────────────────────────┐     ┌───────────────────────────┐
│       Subsystem A         │     │       Subsystem B         │     │       Subsystem C         │
│  Identity, Governance     │────▶│  Venue Allocation &       │────▶│  Registrations, Optical   │
│  & Club Leadership        │     │  Event Lifecycle          │     │  QR Check-in & Certs      │
└───────────────────────────┘     └───────────────────────────┘     └───────────────────────────┘
```

---

### 4.1 Subsystem A: Identity, Role Specialization & Club Governance

This subsystem models centralized role-based authentication (RBAC) and club management. `USERS` serves as the generalized superclass entity, extending into `STUDENTS` via a $1:1$ total specialization relationship. `CLUBS` and `USERS` share an $M:N$ coordination relationship resolved by the associative entity `CLUB_COORDINATORS`.

```mermaid
flowchart TD
    classDef entity fill:#0f172a,stroke:#38bdf8,stroke-width:2.5px,color:#f8fafc,rx:4,ry:4;
    classDef assoc fill:#1e293b,stroke:#06b6d4,stroke-width:2.5px,color:#f8fafc,rx:4,ry:4;
    classDef rel fill:#312e81,stroke:#818cf8,stroke-width:2px,color:#e0e7ff;
    classDef pk fill:#7c2d12,stroke:#fb923c,stroke-width:2px,color:#ffedd5;
    classDef uk fill:#14532d,stroke:#4ade80,stroke-width:1.5px,color:#dcfce7;
    classDef attr fill:#1e293b,stroke:#94a3b8,stroke-width:1.2px,color:#f1f5f9;
    classDef fk fill:#581c87,stroke:#c084fc,stroke-width:1.5px,color:#f3e8ff;

    %% Entities
    U["<b>USERS</b>"]:::entity
    S["<b>STUDENTS</b>"]:::entity
    C["<b>CLUBS</b>"]:::entity
    CC["<b>CLUB_COORDINATORS</b><br/><i>(Associative Entity)</i>"]:::assoc

    %% Relationships
    R_EXT{{"<b>SPECIALIZES_AS</b><br/><i>1 : 1</i>"}}:::rel
    R_LEAD{{"<b>LEADS</b><br/><i>0..1 : N</i>"}}:::rel
    R_CO1{{"<b>ASSIGNED_TO</b><br/><i>1 : N</i>"}}:::rel
    R_CO2{{"<b>MANAGED_BY</b><br/><i>1 : N</i>"}}:::rel

    %% USERS Attributes
    u_id(["<u>id (PK)</u>"]):::pk
    u_email(["email (UK)"]):::uk
    u_pw(["password_hash"]):::attr
    u_role(["role (ENUM)"]):::attr
    u_fn(["full_name"]):::attr
    u_av(["avatar_url"]):::attr
    u_act(["is_active"]):::attr
    u_ca(["created_at"]):::attr
    u_ua(["updated_at"]):::attr

    U --- u_id & u_email & u_pw & u_role & u_fn & u_av & u_act & u_ca & u_ua

    %% STUDENTS Attributes
    s_id(["<u>id (PK)</u>"]):::pk
    s_uid(["user_id (FK, UK)"]):::fk
    s_usn(["usn (UK)"]):::uk
    s_dept(["department"]):::attr
    s_sem(["semester [1..8]"]):::attr
    s_sec(["section"]):::attr
    s_ph(["phone"]):::attr
    s_ca(["created_at"]):::attr
    s_ua(["updated_at"]):::attr

    S --- s_id & s_uid & s_usn & s_dept & s_sem & s_sec & s_ph & s_ca & s_ua

    %% CLUBS Attributes
    c_id(["<u>id (PK)</u>"]):::pk
    c_name(["club_name (UK)"]):::uk
    c_code(["club_code (UK)"]):::uk
    c_desc(["description"]):::attr
    c_cat(["category"]):::attr
    c_lead(["lead_coordinator_id (FK)"]):::fk
    c_logo(["logo_url"]):::attr
    c_yr(["established_year"]):::attr
    c_st(["status"]):::attr
    c_ca(["created_at"]):::attr
    c_ua(["updated_at"]):::attr

    C --- c_id & c_name & c_code & c_desc & c_cat & c_lead & c_logo & c_yr & c_st & c_ca & c_ua

    %% CLUB_COORDINATORS Attributes
    cc_id(["<u>id (PK)</u>"]):::pk
    cc_cid(["club_id (FK)"]):::fk
    cc_uid(["user_id (FK)"]):::fk
    cc_des(["designation"]):::attr
    cc_at(["assigned_at"]):::attr

    CC --- cc_id & cc_cid & cc_uid & cc_des & cc_at

    %% Entity Connections with Cardinality & Participation
    U ---|"1 (1,1)"| R_EXT
    R_EXT ===|"1 (1,1) [Total]"| S

    U ---|"0..1 (0,1)"| R_LEAD
    R_LEAD ---|"N (0,N)"| C

    U ---|"1 (1,1)"| R_CO1
    R_CO1 ===|"N (1,N) [Total]"| CC

    C ---|"1 (1,1)"| R_CO2
    R_CO2 ===|"N (1,N) [Total]"| CC
```

---

### 4.2 Subsystem B: Venue Allocation & Event Lifecycle Management

This subsystem governs physical campus facilities, event taxonomy, and operational parameters. Stored attributes such as `max_capacity`, `event_date`, `start_time`, and `end_time` are enforced by database `CHECK` constraints, while active trigger `trg_prevent_venue_overlap` prevents double-booking conflicts.

```mermaid
flowchart TD
    classDef entity fill:#0f172a,stroke:#38bdf8,stroke-width:2.5px,color:#f8fafc,rx:4,ry:4;
    classDef rel fill:#312e81,stroke:#818cf8,stroke-width:2px,color:#e0e7ff;
    classDef pk fill:#7c2d12,stroke:#fb923c,stroke-width:2px,color:#ffedd5;
    classDef uk fill:#14532d,stroke:#4ade80,stroke-width:1.5px,color:#dcfce7;
    classDef attr fill:#1e293b,stroke:#94a3b8,stroke-width:1.2px,color:#f1f5f9;
    classDef fk fill:#581c87,stroke:#c084fc,stroke-width:1.5px,color:#f3e8ff;
    classDef comp fill:#374151,stroke:#9ca3af,stroke-width:1.5px,stroke-dasharray: 2 2,color:#f3f4f6;

    %% Entities
    E["<b>EVENTS</b>"]:::entity
    V["<b>VENUES</b>"]:::entity
    CAT["<b>EVENT_CATEGORIES</b>"]:::entity
    CLU["<b>CLUBS</b>"]:::entity
    USR["<b>USERS (Creator)</b>"]:::entity

    %% Relationships
    R_VENUE{{"<b>ALLOCATED_IN</b><br/><i>N : 1</i>"}}:::rel
    R_CAT{{"<b>CLASSIFIED_AS</b><br/><i>N : 1</i>"}}:::rel
    R_HOST{{"<b>HOSTED_BY</b><br/><i>N : 1</i>"}}:::rel
    R_CREATE{{"<b>PROPOSED_BY</b><br/><i>N : 1</i>"}}:::rel

    %% EVENTS Attributes
    e_id(["<u>id (PK)</u>"]):::pk
    e_title(["title"]):::attr
    e_desc(["description"]):::attr
    e_cid(["club_id (FK)"]):::fk
    e_catid(["category_id (FK)"]):::fk
    e_vid(["venue_id (FK)"]):::fk
    e_date(["event_date"]):::attr
    e_st(["start_time"]):::attr
    e_et(["end_time"]):::attr
    e_dl(["registration_deadline"]):::attr
    e_cap(["max_capacity [>0]"]):::attr
    e_fee(["registration_fee [>=0]"]):::attr
    e_ban(["banner_url"]):::attr
    e_app(["approval_status"]):::attr
    e_rej(["rejection_reason"]):::attr
    e_stat(["status (ENUM)"]):::attr
    e_cby(["created_by (FK)"]):::fk
    e_ca(["created_at"]):::attr
    e_ua(["updated_at"]):::attr

    %% Composite Attribute: Event Schedule
    e_sched(["<b>Event Schedule</b>"]):::comp
    e_sched --- e_date & e_st & e_et

    E --- e_id & e_title & e_desc & e_cid & e_catid & e_vid & e_sched & e_dl & e_cap & e_fee & e_ban & e_app & e_rej & e_stat & e_cby & e_ca & e_ua

    %% VENUES Attributes
    v_id(["<u>id (PK)</u>"]):::pk
    v_name(["venue_name (UK)"]):::uk
    v_bld(["building"]):::attr
    v_flr(["floor_level"]):::attr
    v_cap(["capacity [>0]"]):::attr
    v_fac(["facilities (TEXT)"]):::attr
    v_av(["is_available"]):::attr
    v_ca(["created_at"]):::attr
    v_ua(["updated_at"]):::attr

    V --- v_id & v_name & v_bld & v_flr & v_cap & v_fac & v_av & v_ca & v_ua

    %% CATEGORIES Attributes
    cat_id(["<u>id (PK)</u>"]):::pk
    cat_name(["category_name (UK)"]):::uk
    cat_desc(["description"]):::attr
    cat_icon(["icon"]):::attr
    cat_ca(["created_at"]):::attr

    CAT --- cat_id & cat_name & cat_desc & cat_icon & cat_ca

    %% Connectors
    E ===|"N (1,N) [Total]"| R_VENUE
    R_VENUE ---|"1 (1,1)"| V

    E ===|"N (1,N) [Total]"| R_CAT
    R_CAT ---|"1 (1,1)"| CAT

    E ===|"N (1,N) [Total]"| R_HOST
    R_HOST ---|"1 (1,1)"| CLU

    E ===|"N (1,N) [Total]"| R_CREATE
    R_CREATE ---|"1 (1,1)"| USR
```

---

### 4.3 Subsystem C: Registration Pass, QR Attendance & Certificate Credentialing

This subsystem captures the end-to-end transactional lifecycle of a student's participation:
1. `REGISTRATIONS` acts as an associative entity bridging `STUDENTS` and `EVENTS`, issuing a cryptographically secure 64-character token and QR pass.
2. `ATTENDANCE` records the physical or optical check-in event ($1:1$ with `REGISTRATIONS`).
3. `CERTIFICATES` represents digital credentials issued exclusively to `PRESENT` attendees, featuring a tamper-evident SHA-256 hash and unique serial number.
4. `NOTIFICATIONS` and `AUDIT_LOGS` deliver event-driven student alerts and system security tracking.

```mermaid
flowchart TD
    classDef entity fill:#0f172a,stroke:#38bdf8,stroke-width:2.5px,color:#f8fafc,rx:4,ry:4;
    classDef weak fill:#1e1b4b,stroke:#a855f7,stroke-width:2.5px,stroke-dasharray: 4 2,color:#f8fafc,rx:4,ry:4;
    classDef assoc fill:#1e293b,stroke:#06b6d4,stroke-width:2.5px,color:#f8fafc,rx:4,ry:4;
    classDef notif fill:#022c22,stroke:#10b981,stroke-width:2px,color:#f0fdf4,rx:4,ry:4;
    classDef rel fill:#312e81,stroke:#818cf8,stroke-width:2px,color:#e0e7ff;
    classDef idrel fill:#4c0519,stroke:#fb7185,stroke-width:2px,color:#ffe4e6;
    classDef pk fill:#7c2d12,stroke:#fb923c,stroke-width:2px,color:#ffedd5;
    classDef uk fill:#14532d,stroke:#4ade80,stroke-width:1.5px,color:#dcfce7;
    classDef attr fill:#1e293b,stroke:#94a3b8,stroke-width:1.2px,color:#f1f5f9;
    classDef fk fill:#581c87,stroke:#c084fc,stroke-width:1.5px,color:#f3e8ff;

    %% Entities
    STU["<b>STUDENTS</b>"]:::entity
    EVT["<b>EVENTS</b>"]:::entity
    REG["<b>REGISTRATIONS</b><br/><i>(Associative Pass)</i>"]:::assoc
    ATT["<b>ATTENDANCE</b><br/><i>(Weak Entity)</i>"]:::weak
    CRT["<b>CERTIFICATES</b><br/><i>(Weak Entity)</i>"]:::weak
    NTF["<b>NOTIFICATIONS</b>"]:::notif
    AUD["<b>AUDIT_LOGS</b>"]:::notif

    %% Relationships
    R_REG1{{"<b>ENROLLS</b><br/><i>1 : N</i>"}}:::rel
    R_REG2{{"<b>RESERVES</b><br/><i>1 : N</i>"}}:::rel
    R_ATT{{"<b>VERIFIES_SCAN</b><br/><i>1 : 1</i>"}}:::idrel
    R_CRT{{"<b>ISSUES_CREDENTIAL</b><br/><i>1 : 0..1</i>"}}:::idrel
    R_NTF{{"<b>DISPATCHES</b><br/><i>1 : N</i>"}}:::rel
    R_AUD{{"<b>LOGS_ACTION</b><br/><i>1 : N</i>"}}:::rel

    %% REGISTRATIONS Attributes
    r_id(["<u>id (PK)</u>"]):::pk
    r_eid(["event_id (FK)"]):::fk
    r_sid(["student_id (FK)"]):::fk
    r_tok(["registration_token (UK)"]):::uk
    r_qr(["qr_code_url"]):::attr
    r_st(["status (ENUM)"]):::attr
    r_ra(["registered_at"]):::attr
    r_ca(["cancelled_at"]):::attr

    REG --- r_id & r_eid & r_sid & r_tok & r_qr & r_st & r_ra & r_ca

    %% ATTENDANCE Attributes
    a_id(["<u>id (PK)</u>"]):::pk
    a_rid(["registration_id (FK, UK)"]):::fk
    a_eid(["event_id (FK)"]):::fk
    a_sid(["student_id (FK)"]):::fk
    a_st(["status ('PRESENT'/'ABSENT')"]):::attr
    a_vm(["verification_method"]):::attr
    a_ma(["marked_at"]):::attr
    a_mb(["marked_by (FK)"]):::fk
    a_rem(["remarks"]):::attr
    a_ca(["created_at"]):::attr

    ATT --- a_id & a_rid & a_eid & a_sid & a_st & a_vm & a_ma & a_mb & a_rem & a_ca

    %% CERTIFICATES Attributes
    c_id(["<u>id (PK)</u>"]):::pk
    c_rid(["registration_id (FK, UK)"]):::fk
    c_eid(["event_id (FK)"]):::fk
    c_sid(["student_id (FK)"]):::fk
    c_num(["certificate_number (UK)"]):::uk
    c_hash(["verification_hash (UK)"]):::uk
    c_idat(["issue_date"]):::attr
    c_pdf(["pdf_file_path"]):::attr
    c_dc(["download_count"]):::attr
    c_ca(["created_at"]):::attr

    CRT --- c_id & c_rid & c_eid & c_sid & c_num & c_hash & c_idat & c_pdf & c_dc & c_ca

    %% NOTIFICATIONS Attributes
    n_id(["<u>id (PK)</u>"]):::pk
    n_uid(["user_id (FK)"]):::fk
    n_title(["title"]):::attr
    n_msg(["message (TEXT)"]):::attr
    n_type(["type (ENUM)"]):::attr
    n_read(["is_read (BOOLEAN)"]):::attr
    n_ca(["created_at"]):::attr

    NTF --- n_id & n_uid & n_title & n_msg & n_type & n_read & n_ca

    %% AUDIT_LOGS Attributes
    au_id(["<u>id (PK)</u>"]):::pk
    au_uid(["user_id (FK)"]):::fk
    au_act(["action"]):::attr
    au_et(["entity_type"]):::attr
    au_eid(["entity_id"]):::attr
    au_det(["details (TEXT)"]):::attr
    au_ip(["ip_address"]):::attr
    au_ca(["created_at"]):::attr

    AUD --- au_id & au_uid & au_act & au_et & au_eid & au_det & au_ip & au_ca

    %% Connections
    STU ---|"1 (1,1)"| R_REG1
    R_REG1 ===|"N (0,N)"| REG

    EVT ---|"1 (1,1)"| R_REG2
    R_REG2 ===|"N (0,N)"| REG

    REG ===|"1 (1,1) [Total]"| R_ATT
    R_ATT ===|"1 (1,1) [Total]"| ATT

    REG ---|"1 (1,1)"| R_CRT
    R_CRT ===|"0..1 (0,1)"| CRT
```

---

## 5. Enterprise Crow's Foot Relational Schema ERD (Physical Schema)

The Crow's Foot Entity-Relationship Diagram represents the actual physical schema implementation in **MySQL 8.0 (InnoDB)**. It declares every table, primary key (`PK`), foreign key (`FK`), unique key (`UK`), exact MySQL data type, nullability constraint, and cardinal relationship connector.

```mermaid
erDiagram
    USERS ||--o| STUDENTS : "specializes to (1:1)"
    USERS ||--o{ CLUBS : "leads as faculty head (1:N)"
    USERS ||--o{ CLUB_COORDINATORS : "appointed as (1:N)"
    CLUBS ||--o{ CLUB_COORDINATORS : "governed by (1:N)"
    CLUBS ||--o{ EVENTS : "hosts (1:N)"
    EVENT_CATEGORIES ||--o{ EVENTS : "classifies (1:N)"
    VENUES ||--o{ EVENTS : "allocated to (1:N)"
    USERS ||--o{ EVENTS : "proposes / creates (1:N)"
    STUDENTS ||--o{ REGISTRATIONS : "enrolls for (1:N)"
    EVENTS ||--o{ REGISTRATIONS : "receives (1:N)"
    REGISTRATIONS ||--|| ATTENDANCE : "tracks check-in (1:1)"
    EVENTS ||--o{ ATTENDANCE : "attendance ledger for (1:N)"
    STUDENTS ||--o{ ATTENDANCE : "attended by (1:N)"
    USERS |o--o{ ATTENDANCE : "marked by coordinator (1:N)"
    REGISTRATIONS ||--o| CERTIFICATES : "qualifies for (1:0..1)"
    EVENTS ||--o{ CERTIFICATES : "credentials issued for (1:N)"
    STUDENTS ||--o{ CERTIFICATES : "awarded to (1:N)"
    USERS ||--o{ NOTIFICATIONS : "receives alerts (1:N)"
    USERS |o--o{ AUDIT_LOGS : "performed by (1:N)"

    USERS {
        int id PK "AUTO_INCREMENT"
        string email UK "VARCHAR(120), UNIQUE"
        string password_hash "VARCHAR(255), bcrypt"
        enum role "admin, coordinator, student"
        string full_name "VARCHAR(120)"
        string avatar_url "VARCHAR(255), NULL"
        boolean is_active "DEFAULT TRUE"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
        timestamp updated_at "ON UPDATE CURRENT_TIMESTAMP"
    }

    STUDENTS {
        int id PK "AUTO_INCREMENT"
        int user_id FK,UK "UNIQUE, CASCADE"
        string usn UK "VARCHAR(20), UNIQUE"
        string department "VARCHAR(50)"
        int semester "CHECK 1 TO 8"
        char section "DEFAULT 'A'"
        string phone "VARCHAR(15)"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
        timestamp updated_at "ON UPDATE CURRENT_TIMESTAMP"
    }

    CLUBS {
        int id PK "AUTO_INCREMENT"
        string club_name UK "VARCHAR(100), UNIQUE"
        string club_code UK "VARCHAR(20), UNIQUE"
        text description "Club mission"
        string category "DEFAULT 'Technical'"
        int lead_coordinator_id FK "NULL, SET NULL"
        string logo_url "VARCHAR(255)"
        int established_year "CHECK >= 1990"
        enum status "active, inactive"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
        timestamp updated_at "ON UPDATE CURRENT_TIMESTAMP"
    }

    CLUB_COORDINATORS {
        int id PK "AUTO_INCREMENT"
        int club_id FK "CASCADE"
        int user_id FK "CASCADE"
        string designation "DEFAULT 'Coordinator'"
        timestamp assigned_at "DEFAULT CURRENT_TIMESTAMP"
    }

    VENUES {
        int id PK "AUTO_INCREMENT"
        string venue_name UK "VARCHAR(100), UNIQUE"
        string building "VARCHAR(80)"
        string floor_level "DEFAULT 'Ground Floor'"
        int capacity "CHECK capacity > 0"
        text facilities "NULL, Projector, Sound"
        boolean is_available "DEFAULT TRUE"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
        timestamp updated_at "ON UPDATE CURRENT_TIMESTAMP"
    }

    EVENT_CATEGORIES {
        int id PK "AUTO_INCREMENT"
        string category_name UK "VARCHAR(50), UNIQUE"
        string description "VARCHAR(255)"
        string icon "DEFAULT 'Calendar'"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
    }

    EVENTS {
        int id PK "AUTO_INCREMENT"
        string title "VARCHAR(150)"
        text description "Full overview"
        int club_id FK "RESTRICT"
        int category_id FK "RESTRICT"
        int venue_id FK "RESTRICT"
        date event_date "Date of occurrence"
        time start_time "Start time"
        time end_time "CHECK end_time > start_time"
        datetime registration_deadline "Cutoff timestamp"
        int max_capacity "CHECK capacity > 0"
        decimal registration_fee "DECIMAL(8,2), DEFAULT 0.00"
        string banner_url "VARCHAR(255)"
        enum approval_status "pending, approved, rejected"
        string rejection_reason "VARCHAR(255)"
        enum status "draft, published, registration_open, completed"
        int created_by FK "RESTRICT"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
        timestamp updated_at "ON UPDATE CURRENT_TIMESTAMP"
    }

    REGISTRATIONS {
        int id PK "AUTO_INCREMENT"
        int event_id FK "CASCADE"
        int student_id FK "CASCADE"
        string registration_token UK "VARCHAR(64), UNIQUE"
        text qr_code_url "MEDIUMTEXT Data URI"
        enum status "confirmed, cancelled, waitlisted"
        timestamp registered_at "DEFAULT CURRENT_TIMESTAMP"
        timestamp cancelled_at "NULL"
    }

    ATTENDANCE {
        int id PK "AUTO_INCREMENT"
        int registration_id FK,UK "UNIQUE, CASCADE"
        int event_id FK "CASCADE"
        int student_id FK "CASCADE"
        enum status "PRESENT, ABSENT, NOT_MARKED"
        enum verification_method "QR_SCAN, MANUAL"
        timestamp marked_at "NULL"
        int marked_by FK "NULL, SET NULL"
        string remarks "VARCHAR(255)"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
    }

    CERTIFICATES {
        int id PK "AUTO_INCREMENT"
        int registration_id FK,UK "UNIQUE, CASCADE"
        int event_id FK "CASCADE"
        int student_id FK "CASCADE"
        string certificate_number UK "VARCHAR(64), UNIQUE"
        string verification_hash UK "VARCHAR(64), SHA-256"
        date issue_date "Date of credential"
        string pdf_file_path "VARCHAR(255)"
        int download_count "DEFAULT 0"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
    }

    NOTIFICATIONS {
        int id PK "AUTO_INCREMENT"
        int user_id FK "CASCADE"
        string title "VARCHAR(120)"
        text message "Content"
        enum type "info, success, warning, alert"
        boolean is_read "DEFAULT FALSE"
        string reference_type "VARCHAR(50)"
        int reference_id "NULL"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
    }

    AUDIT_LOGS {
        int id PK "AUTO_INCREMENT"
        int user_id FK "NULL, SET NULL"
        string action "VARCHAR(80)"
        string entity_type "VARCHAR(50)"
        int entity_id "NULL"
        text details "JSON / text metadata"
        string ip_address "VARCHAR(45), IPv4/IPv6"
        timestamp created_at "DEFAULT CURRENT_TIMESTAMP"
    }
```

---

## 6. Enhanced Entity-Relationship (EER) Modeling Specialization

The **campusEvents** schema implements three core advanced EER patterns:

```
                          ┌──────────────────────────┐
                          │          USERS           │
                          │   (Superclass Entity)    │
                          └─────────────┬────────────┘
                                        │
                         { Disjoint, Partial Specialization }
                                        │
           ┌────────────────────────────┼────────────────────────────┐
           ▼                            ▼                            ▼
┌──────────────────────┐   ┌───────────────────────────┐   ┌───────────────────┐
│       STUDENTS       │   │    CLUB_COORDINATORS      │   │  ADMINISTRATORS   │
│ (Subclass with USN,  │   │   (Subclass with Lead &   │   │ (Direct Platform  │
│  Dept, Semester)     │   │    Coord Designation)     │   │   Governance)     │
└──────────────────────┘   └───────────────────────────┘   └───────────────────┘
```

### 6.1 Specialization / Generalization Hierarchy
- **Superclass:** `USERS` contains shared authentication and identity attributes (`email`, `password_hash`, `role`, `full_name`, `avatar_url`, `is_active`).
- **Subclass:** `STUDENTS` inherits the user identity via a $1:1$ total participation constraint and provides academic attributes (`usn`, `department`, `semester`, `section`, `phone`).
- **Constraint Type:** **Disjoint Specialization ($d$)** — an authenticated user cannot simultaneously possess two contradictory roles in the active context.
- **Participation:** **Partial Specialization** on `USERS` (not all users are students; some are administrators or faculty coordinators), but **Total Participation** on `STUDENTS` (every student profile strictly requires an underlying `users` record).

### 6.2 Associative Entity Resolution
- **$M:N$ Association (Students $\leftrightarrow$ Events):** Resolved through `REGISTRATIONS`. Carries operational lifecycle attributes (`registration_token`, `qr_code_url`, `status`, `registered_at`, `cancelled_at`).
- **$M:N$ Association (Coordinators $\leftrightarrow$ Clubs):** Resolved through `CLUB_COORDINATORS`. Carries appointment attributes (`role_title`, `assigned_at`).

### 6.3 Existence Dependency & Weak Entity Emulation
- `ATTENDANCE` and `CERTIFICATES` possess surrogate primary keys for InnoDB performance, but conceptually function as **Weak Entities** identifying against `REGISTRATIONS`:
  - Neither can exist without a prior `REGISTRATIONS` tuple.
  - Both enforce strict $1:1$ uniqueness on `registration_id`.
  - Both cascade delete automatically upon registration removal.

---

## 7. Relational Schema Mapping & Formal Notation

The conceptual ER model maps directly to the formal relational database schema. In academic and professional relational database documentation:
- **Primary Key** attributes are underlined: `<u>attribute</u>`
- **Foreign Key** attributes are marked with an asterisk: `attribute*`
- **Unique Alternate Keys** are designated with superscript: `attribute`<sup>UK</sup>

### 7.1 Formal Relational Schema Catalog

1. **USERS** ( <u>id</u>, email<sup>UK</sup>, password_hash, role, full_name, avatar_url, is_active, created_at, updated_at )
2. **STUDENTS** ( <u>id</u>, user_id*<sup>UK</sup>, usn<sup>UK</sup>, department, semester, section, phone, created_at, updated_at )  
   *FK: `user_id` $\to$ `USERS(id)` ON DELETE CASCADE*
3. **CLUBS** ( <u>id</u>, club_name<sup>UK</sup>, club_code<sup>UK</sup>, description, category, lead_coordinator_id*, logo_url, established_year, status, created_at, updated_at )  
   *FK: `lead_coordinator_id` $\to$ `USERS(id)` ON DELETE SET NULL*
4. **CLUB_COORDINATORS** ( <u>id</u>, club_id*, user_id*, designation, assigned_at )  
   *Unique Constraint: `(club_id, user_id)`*  
   *FK: `club_id` $\to$ `CLUBS(id)` ON DELETE CASCADE; `user_id` $\to$ `USERS(id)` ON DELETE CASCADE*
5. **VENUES** ( <u>id</u>, venue_name<sup>UK</sup>, building, floor_level, capacity, facilities, is_available, created_at, updated_at )
6. **EVENT_CATEGORIES** ( <u>id</u>, category_name<sup>UK</sup>, description, icon, created_at )
7. **EVENTS** ( <u>id</u>, title, description, club_id*, category_id*, venue_id*, event_date, start_time, end_time, registration_deadline, max_capacity, registration_fee, banner_url, approval_status, rejection_reason, status, created_by*, created_at, updated_at )  
   *FK: `club_id` $\to$ `CLUBS(id)` ON DELETE RESTRICT; `category_id` $\to$ `EVENT_CATEGORIES(id)` ON DELETE RESTRICT*  
   *FK: `venue_id` $\to$ `VENUES(id)` ON DELETE RESTRICT; `created_by` $\to$ `USERS(id)` ON DELETE RESTRICT*
8. **REGISTRATIONS** ( <u>id</u>, event_id*, student_id*, registration_token<sup>UK</sup>, qr_code_url, status, registered_at, cancelled_at )  
   *Unique Constraint: `(event_id, student_id)`*  
   *FK: `event_id` $\to$ `EVENTS(id)` ON DELETE CASCADE; `student_id` $\to$ `STUDENTS(id)` ON DELETE CASCADE*
9. **ATTENDANCE** ( <u>id</u>, registration_id*<sup>UK</sup>, event_id*, student_id*, status, verification_method, marked_at, marked_by*, remarks, created_at )  
   *FK: `registration_id` $\to$ `REGISTRATIONS(id)` ON DELETE CASCADE; `event_id` $\to$ `EVENTS(id)` ON DELETE CASCADE*  
   *FK: `student_id` $\to$ `STUDENTS(id)` ON DELETE CASCADE; `marked_by` $\to$ `USERS(id)` ON DELETE SET NULL*
10. **CERTIFICATES** ( <u>id</u>, registration_id*<sup>UK</sup>, event_id*, student_id*, certificate_number<sup>UK</sup>, verification_hash<sup>UK</sup>, issue_date, pdf_file_path, download_count, created_at )  
    *FK: `registration_id` $\to$ `REGISTRATIONS(id)` ON DELETE CASCADE; `event_id` $\to$ `EVENTS(id)` ON DELETE CASCADE*  
    *FK: `student_id` $\to$ `STUDENTS(id)` ON DELETE CASCADE*
11. **NOTIFICATIONS** ( <u>id</u>, user_id*, title, message, type, is_read, reference_type, reference_id, created_at )  
    *FK: `user_id` $\to$ `USERS(id)` ON DELETE CASCADE*
12. **AUDIT_LOGS** ( <u>id</u>, user_id*, action, entity_type, entity_id, details, ip_address, created_at )  
    *FK: `user_id` $\to$ `USERS(id)` ON DELETE SET NULL*

---

### 7.2 Relational Schema Specification Table

| # | Relation Name | Primary Key ($\underline{\text{PK}}$) | Foreign Keys ($\text{FK}^*$) | Unique Candidate Keys ($\text{UK}$) | Non-Key Stored Attributes |
| :-: | :--- | :--- | :--- | :--- | :--- |
| **1** | `USERS` | `id` | *None* | `email` | `password_hash`, `role`, `full_name`, `avatar_url`, `is_active`, `created_at`, `updated_at` |
| **2** | `STUDENTS` | `id` | `user_id` $\to$ `USERS(id)` | `user_id`, `usn` | `department`, `semester`, `section`, `phone`, `created_at`, `updated_at` |
| **3** | `CLUBS` | `id` | `lead_coordinator_id` $\to$ `USERS(id)` | `club_name`, `club_code` | `description`, `category`, `logo_url`, `established_year`, `status`, `created_at`, `updated_at` |
| **4** | `CLUB_COORDINATORS` | `id` | `club_id` $\to$ `CLUBS(id)`, `user_id` $\to$ `USERS(id)` | `(club_id, user_id)` | `designation`, `assigned_at` |
| **5** | `VENUES` | `id` | *None* | `venue_name` | `building`, `floor_level`, `capacity`, `facilities`, `is_available`, `created_at`, `updated_at` |
| **6** | `EVENT_CATEGORIES` | `id` | *None* | `category_name` | `description`, `icon`, `created_at` |
| **7** | `EVENTS` | `id` | `club_id`, `category_id`, `venue_id`, `created_by` | *None* | `title`, `description`, `event_date`, `start_time`, `end_time`, `registration_deadline`, `max_capacity`, `registration_fee`, `banner_url`, `approval_status`, `rejection_reason`, `status`, `created_at`, `updated_at` |
| **8** | `REGISTRATIONS` | `id` | `event_id` $\to$ `EVENTS(id)`, `student_id` $\to$ `STUDENTS(id)` | `registration_token`, `(event_id, student_id)` | `qr_code_url`, `status`, `registered_at`, `cancelled_at` |
| **9** | `ATTENDANCE` | `id` | `registration_id`, `event_id`, `student_id`, `marked_by` | `registration_id` | `status`, `verification_method`, `marked_at`, `remarks`, `created_at` |
| **10** | `CERTIFICATES` | `id` | `registration_id`, `event_id`, `student_id` | `registration_id`, `certificate_number`, `verification_hash` | `issue_date`, `pdf_file_path`, `download_count`, `created_at` |
| **11** | `NOTIFICATIONS` | `id` | `user_id` $\to$ `USERS(id)` | *None* | `title`, `message`, `type`, `is_read`, `reference_type`, `reference_id`, `created_at` |
| **12** | `AUDIT_LOGS` | `id` | `user_id` $\to$ `USERS(id)` | *None* | `action`, `entity_type`, `entity_id`, `details`, `ip_address`, `created_at` |

---

## 8. Referential Integrity & Cascading Actions Matrix

Referential actions govern what happens when a referenced parent primary key tuple is deleted or updated. The database adheres to strict academic and production safety standards:

```
        CASCADE                       CASCADE                        CASCADE
USERS ──────────▶ STUDENTS ─────────────────────────────▶ REGISTRATIONS ─────────▶ ATTENDANCE
  │                                                              │
  │ SET NULL                                                     │ CASCADE
  ▼                                                              ▼
CLUBS ──────────▶ EVENTS ───────────────────────────────────▶ CERTIFICATES
        RESTRICT          RESTRICT
```

| # | Child Entity Table | Foreign Key Column | Parent Entity Table | Referenced Column | `ON DELETE` Action | `ON UPDATE` Action | Business & Architectural Justification |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | `students` | `user_id` | `users` | `id` | **CASCADE** | **CASCADE** | Deleting a base user account must cleanly remove their academic student profile. |
| **2** | `clubs` | `lead_coordinator_id` | `users` | `id` | **SET NULL** | **CASCADE** | If a faculty coordinator departs, the club remains intact while the lead post becomes vacant. |
| **3** | `club_coordinators` | `club_id` | `clubs` | `id` | **CASCADE** | **CASCADE** | If a club is disbanded, all coordinator role assignments for it are purged. |
| **4** | `club_coordinators` | `user_id` | `users` | `id` | **CASCADE** | **CASCADE** | If a user account is removed, their club coordinator roles are purged. |
| **5** | `events` | `club_id` | `clubs` | `id` | **RESTRICT** | **CASCADE** | Prevents accidental deletion of a club that has scheduled or historical events on record. |
| **6** | `events` | `category_id` | `event_categories` | `id` | **RESTRICT** | **CASCADE** | Prevents deletion of an event category that currently classifies active events. |
| **7** | `events` | `venue_id` | `venues` | `id` | **RESTRICT** | **CASCADE** | Protects physical facilities from deletion while scheduled event bookings reference them. |
| **8** | `events` | `created_by` | `users` | `id` | **RESTRICT** | **CASCADE** | Preserves historical accountability for who authored and published the event. |
| **9** | `registrations` | `event_id` | `events` | `id` | **CASCADE** | **CASCADE** | When an event is purged, associated registration passes are cleanly deleted. |
| **10** | `registrations` | `student_id` | `students` | `id` | **CASCADE** | **CASCADE** | Student account deletion cascades to purge their event registration records. |
| **11** | `attendance` | `registration_id` | `registrations` | `id` | **CASCADE** | **CASCADE** | 1:1 check-in record cannot exist without its originating registration pass. |
| **12** | `attendance` | `event_id` | `events` | `id` | **CASCADE** | **CASCADE** | Ensures relational integrity if queries join directly on `event_id`. |
| **13** | `attendance` | `student_id` | `students` | `id` | **CASCADE** | **CASCADE** | Directly ties student attendance records to student deletion. |
| **14** | `attendance` | `marked_by` | `users` | `id` | **SET NULL** | **CASCADE** | If the verifying coordinator user is deleted, attendance record remains valid (`SET NULL`). |
| **15** | `certificates` | `registration_id` | `registrations` | `id` | **CASCADE** | **CASCADE** | Certificate credential ties directly to the verified registration pass. |
| **16** | `certificates` | `event_id` | `events` | `id` | **CASCADE** | **CASCADE** | Certificate belongs strictly to the historical event. |
| **17** | `certificates` | `student_id` | `students` | `id` | **CASCADE** | **CASCADE** | Preserves student-to-credential cascade integrity. |
| **18** | `notifications` | `user_id` | `users` | `id` | **CASCADE** | **CASCADE** | Personal alert messages are removed when the recipient user account is deleted. |
| **19** | `audit_logs` | `user_id` | `users` | `id` | **SET NULL** | **CASCADE** | Security audit trails must be preserved for forensics even if the originating user is removed. |

---

## 9. Cardinality, Modality & Structural Participation Matrix

This table summarizes the mathematical structural constraints $(min, max)$ and participation modalities across all relational connections:

| Relationship Semantics | Entity $E_1$ | Entity $E_2$ | Ratio | $(min_1, max_1)$ | $(min_2, max_2)$ | $E_1$ Participation | $E_2$ Participation | Enforcing Database Construct |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **User Specialization** | `USERS` | `STUDENTS` | $1:1$ | $(0, 1)$ | $(1, 1)$ | Partial | **Total** | `UNIQUE KEY (user_id)` + `NOT NULL` |
| **Club Leadership** | `USERS` | `CLUBS` | $1:N$ | $(0, N)$ | $(0, 1)$ | Partial | Partial | `lead_coordinator_id NULL` |
| **Coordinator Appointment** | `USERS` | `CLUB_COORDINATORS` | $1:N$ | $(0, N)$ | $(1, 1)$ | Partial | **Total** | `user_id NOT NULL` + `CASCADE` |
| **Club Governance** | `CLUBS` | `CLUB_COORDINATORS` | $1:N$ | $(0, N)$ | $(1, 1)$ | Partial | **Total** | `club_id NOT NULL` + `CASCADE` |
| **Event Organization** | `CLUBS` | `EVENTS` | $1:N$ | $(0, N)$ | $(1, 1)$ | Partial | **Total** | `club_id NOT NULL` + `RESTRICT` |
| **Event Venue Allocation** | `VENUES` | `EVENTS` | $1:N$ | $(0, N)$ | $(1, 1)$ | Partial | **Total** | `venue_id NOT NULL` + Trigger Overlap Check |
| **Taxonomy Classification** | `EVENT_CATEGORIES` | `EVENTS` | $1:N$ | $(0, N)$ | $(1, 1)$ | Partial | **Total** | `category_id NOT NULL` + `RESTRICT` |
| **Event Authorship** | `USERS` | `EVENTS` | $1:N$ | $(0, N)$ | $(1, 1)$ | Partial | **Total** | `created_by NOT NULL` + `RESTRICT` |
| **Student Registration** | `STUDENTS` | `REGISTRATIONS` | $1:N$ | $(0, N)$ | $(1, 1)$ | Partial | **Total** | `student_id NOT NULL` + `CASCADE` |
| **Event Capacity Allocation**| `EVENTS` | `REGISTRATIONS` | $1:N$ | $(0, N)$ | $(1, 1)$ | Partial | **Total** | Stored Procedure `FOR UPDATE` |
| **Registration Check-in** | `REGISTRATIONS` | `ATTENDANCE` | $1:1$ | $(1, 1)$ | $(1, 1)$ | **Total** | **Total** | `UNIQUE KEY (registration_id)` + Trigger |
| **Credential Generation** | `REGISTRATIONS` | `CERTIFICATES` | $1:0..1$ | $(0, 1)$ | $(1, 1)$ | Partial | **Total** | `UNIQUE KEY (registration_id)` + Stored Proc |
| **System Notifications** | `USERS` | `NOTIFICATIONS` | $1:N$ | $(0, N)$ | $(1, 1)$ | Partial | **Total** | `user_id NOT NULL` + `CASCADE` |
| **Forensic Audit Logging** | `USERS` | `AUDIT_LOGS` | $1:N$ | $(0, N)$ | $(0, 1)$ | Partial | Partial | `user_id NULL` + `SET NULL` |

---

## 10. Business Rules to DBMS Implementation Mapping

The conceptual ER model translates directly into production-grade MySQL database objects:

```
┌─────────────────────────────────┐       ┌──────────────────────────────────────────────┐
│       Conceptual Business Rule  │       │       Database Implementation Object         │
├─────────────────────────────────┼───────┼──────────────────────────────────────────────┤
│ 1. No venue double-booking      │ ────▶ │ Trigger: trg_prevent_venue_overlap           │
│ 2. Real-time seat capping       │ ────▶ │ Procedure: sp_register_student_for_event     │
│ 3. Automated check-in ledger    │ ────▶ │ Trigger: trg_after_registration_insert       │
│ 4. Single check-in per pass     │ ────▶ │ Constraint: UNIQUE(registration_id)          │
│ 5. Certificate attendance check │ ────▶ │ Procedure: sp_generate_certificate_record   │
│ 6. Public verification registry │ ────▶ │ Index: UNIQUE(verification_hash)             │
│ 7. Real-time attendance rate    │ ────▶ │ View: student_participation_view             │
└─────────────────────────────────┘       └──────────────────────────────────────────────┘
```

### 10.1 Double-Booking Prevention Trigger
Enforces that a venue cannot host overlapping events on the same date:
```sql
CREATE TRIGGER trg_prevent_venue_overlap
BEFORE INSERT ON events
FOR EACH ROW
BEGIN
    IF EXISTS (
        SELECT 1 FROM events
        WHERE venue_id = NEW.venue_id
          AND event_date = NEW.event_date
          AND approval_status = 'approved'
          AND (NEW.start_time < end_time AND NEW.end_time > start_time)
    ) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Schedule conflict: Venue is already booked for an overlapping time slot.';
    END IF;
END;
```

### 10.2 Concurrency-Safe Seat Reservation Procedure
Implements pessimistic row-level locking (`FOR UPDATE`) to prevent race conditions when the last seat is contested:
```sql
CREATE PROCEDURE sp_register_student_for_event(
    IN p_event_id INT,
    IN p_student_id INT,
    OUT p_status VARCHAR(50),
    OUT p_token VARCHAR(64)
)
BEGIN
    DECLARE v_capacity INT;
    DECLARE v_enrolled INT;

    START TRANSACTION;
    -- Lock target event row to serialize concurrent registrations
    SELECT max_capacity INTO v_capacity
    FROM events WHERE id = p_event_id FOR UPDATE;

    SELECT COUNT(*) INTO v_enrolled
    FROM registrations WHERE event_id = p_event_id AND status = 'confirmed';

    IF v_enrolled >= v_capacity THEN
        SET p_status = 'CAPACITY_REACHED';
        ROLLBACK;
    ELSE
        SET p_token = SHA2(CONCAT(p_event_id, p_student_id, NOW(), RAND()), 256);
        INSERT INTO registrations (event_id, student_id, registration_token, status)
        VALUES (p_event_id, p_student_id, p_token, 'confirmed');
        SET p_status = 'SUCCESS';
        COMMIT;
    END IF;
END;
```

---

## 11. Viva-Voce & Academic Examination Defense Guide

When presenting this Entity-Relationship model in DBMS laboratory evaluations, semester exams, or viva-voce assessments, refer to the following anticipated questions and rigorous answers:

### Q1: Why are `USERS` and `STUDENTS` split into two distinct tables instead of combining them?
> **Answer:** This adheres to **EER Specialization/Generalization** and **Single Responsibility Principle**:
> 1. Not all users are students; faculty advisors, club coordinators, and administrators also authenticate via the platform. If combined, non-student rows would contain `NULL` for `usn`, `semester`, `department`, and `section`, violating normalization cleanliness.
> 2. Separating them creates a pure 1:1 total specialization subclass, enforcing $BCNF$ where every functional dependency is on a candidate key.

### Q2: Why is `REGISTRATIONS` modeled as an associative entity rather than a simple diamond relationship?
> **Answer:** Students and Events share an $M:N$ (many-to-many) relationship. In relational theory, $M:N$ relationships cannot be implemented directly in relational tables without creating multi-valued dependencies. An associative entity decomposes $M:N$ into two $1:N$ relationships (`STUDENTS` $\to$ `REGISTRATIONS` and `EVENTS` $\to$ `REGISTRATIONS`) while carrying vital lifecycle attributes (`registration_token`, `qr_code_url`, `status`, `registered_at`).

### Q3: How does the schema guarantee that an attendee cannot check in twice?
> **Answer:** Enforced at two layers:
> 1. **Schema Layer:** `attendance.registration_id` has a `UNIQUE` constraint, making duplicate attendance entries physically impossible at the database engine level.
> 2. **Transaction Layer:** Stored procedure `sp_mark_event_attendance` inspects `attendance.status` inside a serial transaction and raises an exception if the status is already `PRESENT`.

### Q4: Why are some foreign keys configured with `ON DELETE RESTRICT` while others use `ON DELETE CASCADE`?
> **Answer:**
> - `CASCADE` is used for **dependent / child lifecycle entities** (e.g., deleting a student account cascades to delete their notifications and registration pass, as those have no independent meaning).
> - `RESTRICT` is applied to **audit-critical parental records** (e.g., deleting a venue or a club is blocked if scheduled events exist, preventing orphan events and maintaining referential integrity).
> - `SET NULL` is utilized for **historical accountability** (e.g., if a faculty user leaves, historical audit logs and attendance markings retain their operational data while setting `user_id = NULL`).

### Q5: How is Normalization verified across this ER model?
> **Answer:** The schema satisfies **Boyce-Codd Normal Form (BCNF)**:
> 1. **1NF:** All column domains are atomic (no repeating groups, CSV strings, or arrays; serialized QR codes and JSON are stored in dedicated TEXT columns).
> 2. **2NF:** No partial dependencies exist; all non-key attributes are fully functionally dependent on the entire primary key.
> 3. **3NF:** No transitive dependencies exist ($X \to Y$ and $Y \to Z$ where $Z$ is non-prime). For example, club name or coordinator title is not duplicated in `EVENTS`.
> 4. **BCNF:** For every non-trivial functional dependency $X \to Y$, $X$ is a superkey. *(See [NORMALIZATION.md](NORMALIZATION.md) for full mathematical proofs).*

---

<div align="center">

**campusEvents – Centralized Campus Event Management System**  
*BMS Institute of Technology & Management | Department of Computer Science & Engineering*  
Designed with full compliance to VTU DBMS Laboratory Syllabus (1BCS303).

</div>
