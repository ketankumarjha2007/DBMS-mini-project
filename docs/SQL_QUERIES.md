# campusEvents – Comprehensive SQL Query Documentation

**Course:** Database Management Systems (1BCS303)  
**Department:** Computer Science and Engineering  
**Institution:** BMS Institute of Technology & Management (BMSIT&M)  
**Academic Assessment:** Component 3 – SQL Query Development (CO3)

---

## 1. Overview of SQL Implementation

The `server/database/queries.sql` file contains 22 production-grade SQL queries demonstrating mastery of relational database retrieval, manipulation, aggregation, nested subqueries, and set operations.

Each query addresses real operational needs of the **campusEvents** platform:
- Data manipulation (INSERT, UPDATE, DELETE) with referential constraints.
- Filtering with multi-clause Boolean logic (`WHERE`, `AND`, `OR`, `LIKE`).
- Equijoins, Left Outer Joins, and Multi-Table Joins (up to 5 tables).
- Relational aggregation (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`) with `GROUP BY` and `HAVING`.
- Scalar Subqueries, Derived Tables (Inline Views), and Correlated Subqueries.
- Relational Calculus predicates (`EXISTS` semi-join and `NOT EXISTS` anti-semi-join).
- Complex analytical reporting with `CASE` expressions.

---

## 2. Documented Query Catalog

### Query 1: DML INSERT
- **DBMS Concept:** Single and multi-column record insertion with domain validation.
- **Business Purpose:** Adds a new category taxonomy for technical events.
```sql
INSERT INTO event_categories (category_name, description, icon)
VALUES ('Robotics & IoT', 'Autonomous machines, drone tech and sensor networks', 'Cpu');
```

---

### Query 2: DML UPDATE
- **DBMS Concept:** Modifying records using conditional `WHERE` filters and state progression.
- **Business Purpose:** Automatically opens registration for approved events scheduled in the future.
```sql
UPDATE events
SET status = 'registration_open'
WHERE approval_status = 'approved' 
  AND event_date >= CURDATE()
  AND status = 'draft';
```

---

### Query 3: DML DELETE
- **DBMS Concept:** Safe removal of obsolete non-cascading operational records.
- **Business Purpose:** Purges read notifications older than 30 days to optimize storage.
```sql
DELETE FROM notifications
WHERE is_read = TRUE 
  AND created_at < DATE_SUB(NOW(), INTERVAL 30 DAY);
```

---

### Query 4: SELECT with WHERE, AND, OR, and LIKE
- **DBMS Concept:** Multi-clause Boolean filtering and pattern matching.
- **Business Purpose:** Searches for technical workshops or hackathons with capacity >= 50.
```sql
SELECT id, title, event_date, max_capacity, approval_status
FROM events
WHERE (approval_status = 'approved' OR approval_status = 'pending')
  AND max_capacity >= 50
  AND (title LIKE '%Hack%' OR title LIKE '%Workshop%' OR title LIKE '%Code%');
```

---

### Query 5: SELECT with ORDER BY and LIMIT (Pagination)
- **DBMS Concept:** Deterministic multi-column sorting and windowed pagination.
- **Business Purpose:** Powers the student discovery portal with upcoming chronological events.
```sql
SELECT id, title, event_date, start_time, max_capacity, registration_fee
FROM events
WHERE approval_status = 'approved' 
  AND event_date >= CURDATE()
ORDER BY event_date ASC, start_time ASC
LIMIT 5 OFFSET 0;
```

---

### Query 6: INNER JOIN (2 Tables)
- **DBMS Concept:** Relational equijoin between authentication identity and student academic profile.
- **Business Purpose:** Displays complete student roster with USN, department, and contact information.
```sql
SELECT 
    s.id AS student_id,
    s.usn,
    u.full_name,
    u.email,
    s.department,
    s.semester
FROM students s
INNER JOIN users u ON s.user_id = u.id
ORDER BY s.department, s.semester, s.usn;
```

---

### Query 7: LEFT OUTER JOIN
- **DBMS Concept:** Preserving all primary entities while conditionally aggregating child records.
- **Business Purpose:** Calculates total confirmed registrations per event, including events with 0 registrations.
```sql
SELECT 
    e.id AS event_id,
    e.title,
    e.max_capacity,
    COUNT(r.id) AS total_registrations,
    (e.max_capacity - COUNT(r.id)) AS seats_remaining
FROM events e
LEFT JOIN registrations r ON e.id = r.event_id AND r.status = 'confirmed'
GROUP BY e.id, e.title, e.max_capacity
ORDER BY total_registrations DESC;
```

---

### Query 8: Multi-Table Relational JOIN (5 Tables)
- **DBMS Concept:** Complex star-schema traversal connecting 5 normalized tables.
- **Business Purpose:** Builds the comprehensive event profile for public details page.
```sql
SELECT 
    e.id AS event_id,
    e.title,
    e.event_date,
    e.start_time,
    e.end_time,
    c.club_name,
    c.club_code,
    ec.category_name,
    v.venue_name,
    v.building,
    v.capacity AS venue_capacity,
    u.full_name AS coordinator_name,
    u.email AS coordinator_email
FROM events e
JOIN clubs c ON e.club_id = c.id
JOIN event_categories ec ON e.category_id = ec.id
JOIN venues v ON e.venue_id = v.id
JOIN users u ON e.created_by = u.id
WHERE e.approval_status = 'approved'
ORDER BY e.event_date ASC;
```

---

### Query 9: GROUP BY with Aggregate COUNT
- **DBMS Concept:** Partitioning tuples and computing cardinality across categories.
- **Business Purpose:** Category breakdown for the administrative analytics dashboard.
```sql
SELECT 
    ec.category_name,
    COUNT(e.id) AS total_events_organized,
    COUNT(DISTINCT e.club_id) AS participating_clubs
FROM event_categories ec
LEFT JOIN events e ON ec.id = e.category_id
GROUP BY ec.id, ec.category_name
ORDER BY total_events_organized DESC;
```

---

### Query 10: GROUP BY with HAVING Clause
- **DBMS Concept:** Post-aggregation group predicate filtering.
- **Business Purpose:** Identifies highly engaged students who have registered for at least 2 events.
```sql
SELECT 
    s.usn,
    u.full_name,
    s.department,
    COUNT(r.id) AS registered_events_count
FROM registrations r
JOIN students s ON r.student_id = s.id
JOIN users u ON s.user_id = u.id
WHERE r.status = 'confirmed'
GROUP BY s.id, s.usn, u.full_name, s.department
HAVING COUNT(r.id) >= 2
ORDER BY registered_events_count DESC;
```

---

### Query 11: Aggregate Function SUM
- **DBMS Concept:** Total seat volume and fee revenue calculation.
- **Business Purpose:** Computes total potential attendee capacity and registration fee volume by club.
```sql
SELECT 
    c.club_name,
    COUNT(e.id) AS total_events,
    SUM(e.max_capacity) AS total_capacity_offered,
    SUM(e.registration_fee) AS total_potential_fee_pool
FROM clubs c
JOIN events e ON c.id = e.club_id
WHERE e.approval_status = 'approved'
GROUP BY c.id, c.club_name
ORDER BY total_capacity_offered DESC;
```

---

### Query 12: Aggregate Function AVG
- **DBMS Concept:** Computing mathematical averages over aggregated sub-relations.
- **Business Purpose:** Computes the average registrations per event for each student club.
```sql
SELECT 
    c.club_name,
    COUNT(DISTINCT e.id) AS event_count,
    ROUND(AVG(reg_counts.reg_total), 2) AS avg_registrations_per_event
FROM clubs c
JOIN events e ON c.id = e.club_id
LEFT JOIN (
    SELECT event_id, COUNT(*) AS reg_total
    FROM registrations
    WHERE status = 'confirmed'
    GROUP BY event_id
) reg_counts ON e.id = reg_counts.event_id
GROUP BY c.id, c.club_name
ORDER BY avg_registrations_per_event DESC;
```

---

### Query 13: Aggregate Functions MIN and MAX
- **DBMS Concept:** Boundary extreme identification across relations.
- **Business Purpose:** Finds minimum and maximum event duration (in minutes) by category.
```sql
SELECT 
    ec.category_name,
    MIN(TIMESTAMPDIFF(MINUTE, e.start_time, e.end_time)) AS min_duration_minutes,
    MAX(TIMESTAMPDIFF(MINUTE, e.start_time, e.end_time)) AS max_duration_minutes
FROM event_categories ec
JOIN events e ON ec.id = e.category_id
GROUP BY ec.id, ec.category_name;
```

---

### Query 14: Nested Subquery in WHERE (IN Predicate)
- **DBMS Concept:** Set membership filtering using independent subquery.
- **Business Purpose:** Retrieves all students registered for CodeChef Campus Chapter events.
```sql
SELECT s.usn, u.full_name, u.email, s.department
FROM students s
JOIN users u ON s.user_id = u.id
WHERE s.id IN (
    SELECT DISTINCT r.student_id
    FROM registrations r
    JOIN events e ON r.event_id = e.id
    JOIN clubs c ON e.club_id = c.id
    WHERE c.club_code = 'CODECHEF' AND r.status = 'confirmed'
);
```

---

### Query 15: Nested Subquery in FROM (Derived Table / Inline View)
- **DBMS Concept:** Projecting a calculated temporary relation into an outer query.
- **Business Purpose:** Calculates occupancy rate (%) and ranks events by capacity utilization.
```sql
SELECT 
    derived.title,
    derived.club_name,
    derived.max_capacity,
    derived.confirmed_count,
    CONCAT(ROUND((derived.confirmed_count / derived.max_capacity) * 100, 1), '%') AS occupancy_rate
FROM (
    SELECT 
        e.id,
        e.title,
        c.club_name,
        e.max_capacity,
        COUNT(r.id) AS confirmed_count
    FROM events e
    JOIN clubs c ON e.club_id = c.id
    LEFT JOIN registrations r ON e.id = r.event_id AND r.status = 'confirmed'
    WHERE e.status != 'cancelled'
    GROUP BY e.id, e.title, c.club_name, e.max_capacity
) AS derived
ORDER BY (derived.confirmed_count / derived.max_capacity) DESC;
```

---

### Query 16: Correlated Subquery
- **DBMS Concept:** Row-by-row evaluated inner subquery linked to the outer query tuple.
- **Business Purpose:** Identifies star events whose attendance exceeds the host club's average.
```sql
SELECT 
    e1.id,
    e1.title,
    c.club_name,
    COUNT(r1.id) AS event_registrations
FROM events e1
JOIN clubs c ON e1.club_id = c.id
LEFT JOIN registrations r1 ON e1.id = r1.event_id AND r1.status = 'confirmed'
GROUP BY e1.id, e1.title, c.club_name, e1.club_id
HAVING COUNT(r1.id) > (
    SELECT AVG(inner_reg.cnt)
    FROM (
        SELECT COUNT(r2.id) AS cnt
        FROM events e2
        LEFT JOIN registrations r2 ON e2.id = r2.event_id AND r2.status = 'confirmed'
        WHERE e2.club_id = e1.club_id
        GROUP BY e2.id
    ) AS inner_reg
);
```

---

### Query 17: EXISTS Predicate
- **DBMS Concept:** Relational semi-join existence verification.
- **Business Purpose:** Lists students who have successfully checked in to at least one completed event.
```sql
SELECT s.usn, u.full_name, s.department
FROM students s
JOIN users u ON s.user_id = u.id
WHERE EXISTS (
    SELECT 1 
    FROM attendance a 
    WHERE a.student_id = s.id 
      AND a.status = 'PRESENT'
)
ORDER BY s.usn;
```

---

### Query 18: NOT EXISTS Predicate
- **DBMS Concept:** Anti-semi-join identifying disengaged student records.
- **Business Purpose:** Identifies inactive students with zero registrations for outreach.
```sql
SELECT s.usn, u.full_name, u.email, s.department, s.semester
FROM students s
JOIN users u ON s.user_id = u.id
WHERE NOT EXISTS (
    SELECT 1 
    FROM registrations r 
    WHERE r.student_id = s.id
)
ORDER BY s.department, s.usn;
```

---

### Query 19: Complex Analytical Query – Venue Utilization Rate
- **DBMS Concept:** Outer joins with conditional aggregation to assess physical asset utilization.
- **Business Purpose:** Calculates booking counts and total active hours hosted per campus facility.
```sql
SELECT 
    v.venue_name,
    v.building,
    v.capacity,
    COUNT(e.id) AS total_events_hosted,
    IFNULL(SUM(TIMESTAMPDIFF(HOUR, e.start_time, e.end_time)), 0) AS total_hours_utilized
FROM venues v
LEFT JOIN events e ON v.id = e.venue_id AND e.status IN ('completed', 'registration_open')
GROUP BY v.id, v.venue_name, v.building, v.capacity
ORDER BY total_events_hosted DESC, total_hours_utilized DESC;
```

---

### Query 20: Certificate Eligibility & Compliance Audit Query
- **DBMS Concept:** Relational set difference identifying attendees missing certificates.
- **Business Purpose:** Flags students who attended an event but have not yet received credentials.
```sql
SELECT 
    r.id AS registration_id,
    e.title AS event_title,
    s.usn,
    u.full_name,
    a.status AS attendance_status,
    a.marked_at
FROM registrations r
JOIN events e ON r.event_id = e.id
JOIN students s ON r.student_id = s.id
JOIN users u ON s.user_id = u.id
JOIN attendance a ON r.id = a.registration_id
LEFT JOIN certificates cert ON r.id = cert.registration_id
WHERE a.status = 'PRESENT'
  AND cert.id IS NULL
ORDER BY e.event_date DESC;
```

---

### Query 21: Date Windowing Query with CASE Expression
- **DBMS Concept:** Conditional state machine classification over temporal data.
- **Business Purpose:** Real-time event lifecycle dashboard classifier.
```sql
SELECT 
    e.id,
    e.title,
    e.event_date,
    CASE 
        WHEN e.event_date < CURDATE() THEN 'PAST_EVENT'
        WHEN e.event_date = CURDATE() THEN 'TODAY'
        WHEN e.event_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 7 DAY) THEN 'THIS_WEEK'
        ELSE 'UPCOMING_LATER'
    END AS schedule_classification,
    e.status
FROM events e
ORDER BY e.event_date ASC;
```

---

### Query 22: Club Coordinator Leadership Roster
- **DBMS Concept:** Multi-entity hierarchical directory join.
- **Business Purpose:** Generates institutional directory of student and faculty club leadership.
```sql
SELECT 
    c.club_name,
    c.club_code,
    u.full_name AS coordinator_name,
    u.email AS coordinator_email,
    cc.role_title,
    cc.appointed_at
FROM clubs c
JOIN club_coordinators cc ON c.id = cc.club_id
JOIN users u ON cc.user_id = u.id
WHERE c.is_active = TRUE
ORDER BY c.club_name, cc.role_title;
```
