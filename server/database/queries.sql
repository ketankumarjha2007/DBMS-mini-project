-- ============================================================================
-- campusEvents – Comprehensive SQL Query Collection
-- Course: Database Management Systems (1BCS303) | BMSIT&M CSE Department
-- 22 Documented Academic SQL Queries covering Relational Algebra & Calculus
-- ============================================================================

USE campusevents_db;

-- ----------------------------------------------------------------------------
-- QUERY 1: DML INSERT
-- Concept: Single and Multi-column record insertion with foreign key validation
-- ----------------------------------------------------------------------------
INSERT INTO event_categories (category_name, description, icon)
VALUES ('Robotics & IoT', 'Autonomous machines, drone tech and sensor networks', 'Cpu');

-- ----------------------------------------------------------------------------
-- QUERY 2: DML UPDATE
-- Concept: Modifying records with conditional WHERE filtering and status update
-- ----------------------------------------------------------------------------
UPDATE events
SET status = 'registration_open'
WHERE approval_status = 'approved' 
  AND event_date >= CURDATE()
  AND status = 'draft';

-- ----------------------------------------------------------------------------
-- QUERY 3: DML DELETE
-- Concept: Safe removal of non-cascading operational records
-- ----------------------------------------------------------------------------
DELETE FROM notifications
WHERE is_read = TRUE 
  AND created_at < DATE_SUB(NOW(), INTERVAL 30 DAY);

-- ----------------------------------------------------------------------------
-- QUERY 4: SELECT with WHERE, AND, OR, and Pattern Matching (LIKE)
-- Concept: Boolean logic filtering and substring search
-- ----------------------------------------------------------------------------
SELECT id, title, event_date, max_capacity, approval_status
FROM events
WHERE (approval_status = 'approved' OR approval_status = 'pending')
  AND (title LIKE '%Hackathon%' OR title LIKE '%Coding%')
  AND max_capacity >= 50;

-- ----------------------------------------------------------------------------
-- QUERY 5: SELECT with ORDER BY and LIMIT (Pagination Pattern)
-- Concept: Deterministic sorting and offset windowing
-- ----------------------------------------------------------------------------
SELECT id, title, event_date, start_time, max_capacity
FROM events
WHERE event_date >= CURDATE()
ORDER BY event_date ASC, start_time ASC
LIMIT 5 OFFSET 0;

-- ----------------------------------------------------------------------------
-- QUERY 6: INNER JOIN (2 Tables)
-- Concept: Relational equijoin between User identity and Student profile
-- ----------------------------------------------------------------------------
SELECT s.id AS student_id, s.usn, u.full_name, u.email, s.department, s.semester
FROM students s
INNER JOIN users u ON s.user_id = u.id
ORDER BY s.department, s.usn;

-- ----------------------------------------------------------------------------
-- QUERY 7: LEFT OUTER JOIN
-- Concept: Preserving all events while aggregating optional registrations
-- ----------------------------------------------------------------------------
SELECT e.id AS event_id, e.title, e.max_capacity,
       COUNT(r.id) AS total_registered,
       (e.max_capacity - COUNT(r.id)) AS seats_remaining
FROM events e
LEFT JOIN registrations r ON e.id = r.event_id AND r.status = 'confirmed'
GROUP BY e.id, e.title, e.max_capacity
ORDER BY total_registered DESC;

-- ----------------------------------------------------------------------------
-- QUERY 8: Multiple Table Relational JOIN (5 Tables)
-- Concept: Connecting Event, Club, Venue, Category and Club Lead Coordinator
-- ----------------------------------------------------------------------------
SELECT 
    e.id AS event_id,
    e.title AS event_title,
    c.club_name,
    cat.category_name,
    v.venue_name,
    v.building,
    u.full_name AS coordinator_name,
    e.event_date,
    e.start_time
FROM events e
INNER JOIN clubs c ON e.club_id = c.id
INNER JOIN event_categories cat ON e.category_id = cat.id
INNER JOIN venues v ON e.venue_id = v.id
INNER JOIN users u ON c.lead_coordinator_id = u.id
WHERE e.approval_status = 'approved'
ORDER BY e.event_date ASC;

-- ----------------------------------------------------------------------------
-- QUERY 9: GROUP BY with Aggregate COUNT
-- Concept: Partitioning rows and calculating group cardinality
-- ----------------------------------------------------------------------------
SELECT s.department, COUNT(s.id) AS total_enrolled_students
FROM students s
GROUP BY s.department
ORDER BY total_enrolled_students DESC;

-- ----------------------------------------------------------------------------
-- QUERY 10: GROUP BY with HAVING Clause
-- Concept: Post-aggregation group predicate filtering
-- Purpose: Find students who have registered for at least 2 events
-- ----------------------------------------------------------------------------
SELECT s.usn, u.full_name, s.department, COUNT(r.id) AS event_registration_count
FROM students s
JOIN users u ON s.user_id = u.id
JOIN registrations r ON s.id = r.student_id
WHERE r.status = 'confirmed'
GROUP BY s.id, s.usn, u.full_name, s.department
HAVING COUNT(r.id) >= 2
ORDER BY event_registration_count DESC;

-- ----------------------------------------------------------------------------
-- QUERY 11: Aggregate Function SUM
-- Concept: Total capacity and hypothetical fee revenue aggregation
-- ----------------------------------------------------------------------------
SELECT 
    COUNT(e.id) AS total_approved_events,
    SUM(e.max_capacity) AS total_seating_capacity_offered,
    SUM(e.registration_fee) AS total_potential_fee_base
FROM events e
WHERE e.approval_status = 'approved';

-- ----------------------------------------------------------------------------
-- QUERY 12: Aggregate Function AVG
-- Concept: Computing statistical means across groups
-- Purpose: Calculate average registrations per event across all clubs
-- ----------------------------------------------------------------------------
SELECT 
    c.club_name,
    COUNT(e.id) AS total_events,
    ROUND(AVG(sub.reg_count), 2) AS avg_registrations_per_event
FROM clubs c
JOIN events e ON c.id = e.club_id
JOIN (
    SELECT event_id, COUNT(*) AS reg_count
    FROM registrations
    WHERE status = 'confirmed'
    GROUP BY event_id
) sub ON e.id = sub.event_id
GROUP BY c.id, c.club_name;

-- ----------------------------------------------------------------------------
-- QUERY 13: Aggregate Functions MIN and MAX
-- Concept: Finding boundary extremes in relation sets
-- ----------------------------------------------------------------------------
SELECT 
    MIN(max_capacity) AS smallest_event_capacity,
    MAX(max_capacity) AS largest_event_capacity,
    MIN(event_date) AS earliest_event_date,
    MAX(event_date) AS furthest_event_date
FROM events
WHERE approval_status = 'approved';

-- ----------------------------------------------------------------------------
-- QUERY 14: Nested Subquery in WHERE (IN Predicate)
-- Concept: Independent scalar subquery acting as filter set
-- Purpose: Find students registered for events organized by 'CodeChef Campus Chapter'
-- ----------------------------------------------------------------------------
SELECT s.usn, u.full_name, s.department
FROM students s
JOIN users u ON s.user_id = u.id
WHERE s.id IN (
    SELECT r.student_id
    FROM registrations r
    JOIN events e ON r.event_id = e.id
    JOIN clubs c ON e.club_id = c.id
    WHERE c.club_code = 'CODECHEF' AND r.status = 'confirmed'
);

-- ----------------------------------------------------------------------------
-- QUERY 15: Nested Subquery in FROM (Derived Table / Inline View)
-- Concept: Generating dynamic temporary relational sets
-- Purpose: Rank events by percentage capacity filled
-- ----------------------------------------------------------------------------
SELECT 
    derived.title,
    derived.max_capacity,
    derived.confirmed_seats,
    ROUND((derived.confirmed_seats * 100.0) / derived.max_capacity, 1) AS occupancy_percentage
FROM (
    SELECT e.id, e.title, e.max_capacity, COUNT(r.id) AS confirmed_seats
    FROM events e
    LEFT JOIN registrations r ON e.id = r.event_id AND r.status = 'confirmed'
    WHERE e.approval_status = 'approved'
    GROUP BY e.id, e.title, e.max_capacity
) AS derived
ORDER BY occupancy_percentage DESC;

-- ----------------------------------------------------------------------------
-- QUERY 16: Correlated Subquery
-- Concept: Inner subquery dependent on current row tuple of outer query
-- Purpose: Events whose registrations exceed the average registration count of their club
-- ----------------------------------------------------------------------------
SELECT e1.id, e1.title, e1.club_id
FROM events e1
WHERE (
    SELECT COUNT(*) 
    FROM registrations r1 
    WHERE r1.event_id = e1.id AND r1.status = 'confirmed'
) > (
    SELECT AVG(club_reg_count)
    FROM (
        SELECT COUNT(*) AS club_reg_count
        FROM events e2
        LEFT JOIN registrations r2 ON e2.id = r2.event_id AND r2.status = 'confirmed'
        WHERE e2.club_id = e1.club_id
        GROUP BY e2.id
    ) AS inner_avg
);

-- ----------------------------------------------------------------------------
-- QUERY 17: EXISTS Predicate
-- Concept: Semi-join existence testing
-- Purpose: Find all students who have at least one verified PRESENT attendance
-- ----------------------------------------------------------------------------
SELECT s.usn, u.full_name, s.department
FROM students s
JOIN users u ON s.user_id = u.id
WHERE EXISTS (
    SELECT 1 
    FROM attendance a 
    WHERE a.student_id = s.id AND a.status = 'PRESENT'
);

-- ----------------------------------------------------------------------------
-- QUERY 18: NOT EXISTS Predicate
-- Concept: Anti-semi-join testing
-- Purpose: Identify inactive students who have NEVER registered for any campus event
-- ----------------------------------------------------------------------------
SELECT s.usn, u.full_name, s.department, s.semester
FROM students s
JOIN users u ON s.user_id = u.id
WHERE NOT EXISTS (
    SELECT 1 
    FROM registrations r 
    WHERE r.student_id = s.id
);

-- ----------------------------------------------------------------------------
-- QUERY 19: Complex Analytical Query – Venue Utilization Rate
-- Concept: Multiple table outer joins, conditional aggregation and utilization %
-- ----------------------------------------------------------------------------
SELECT 
    v.id AS venue_id,
    v.venue_name,
    v.building,
    v.capacity,
    COUNT(DISTINCT e.id) AS total_events_hosted,
    COUNT(DISTINCT r.id) AS total_footfall_served,
    ROUND(
        IFNULL((COUNT(DISTINCT r.id) * 100.0) / (COUNT(DISTINCT e.id) * v.capacity), 0), 
        2
    ) AS venue_efficiency_index
FROM venues v
LEFT JOIN events e ON v.id = e.venue_id AND e.approval_status = 'approved'
LEFT JOIN registrations r ON e.id = r.event_id AND r.status = 'confirmed'
GROUP BY v.id, v.venue_name, v.building, v.capacity
ORDER BY total_events_hosted DESC, venue_efficiency_index DESC;

-- ----------------------------------------------------------------------------
-- QUERY 20: Certificate Eligibility & Compliance Audit Query
-- Concept: Relational difference / Outer join identifying unissued certificates
-- ----------------------------------------------------------------------------
SELECT 
    r.id AS registration_id,
    s.usn,
    u.full_name AS student_name,
    e.title AS event_title,
    a.status AS attendance_status,
    a.marked_at AS verification_time
FROM registrations r
JOIN students s ON r.student_id = s.id
JOIN users u ON s.user_id = u.id
JOIN events e ON r.event_id = e.id
JOIN attendance a ON r.id = a.registration_id
LEFT JOIN certificates cert ON r.id = cert.registration_id
WHERE a.status = 'PRESENT' 
  AND cert.id IS NULL;

-- ----------------------------------------------------------------------------
-- QUERY 21: Date Windowing Query with CASE Expression
-- Concept: Temporal logic and state machine classification
-- ----------------------------------------------------------------------------
SELECT 
    id, 
    title, 
    event_date, 
    DATEDIFF(event_date, CURDATE()) AS days_until_event,
    CASE 
        WHEN event_date < CURDATE() THEN 'PAST'
        WHEN event_date = CURDATE() THEN 'TODAY'
        WHEN DATEDIFF(event_date, CURDATE()) <= 7 THEN 'THIS WEEK'
        ELSE 'UPCOMING'
    END AS schedule_urgency
FROM events
WHERE approval_status = 'approved'
ORDER BY event_date ASC;

-- ----------------------------------------------------------------------------
-- QUERY 22: Club Coordinator Leadership Roster
-- Concept: Self-contained multi-entity directory join
-- ----------------------------------------------------------------------------
SELECT 
    c.club_code,
    c.club_name,
    c.category,
    u.full_name AS coordinator_name,
    u.email AS coordinator_email,
    cc.designation,
    cc.assigned_at
FROM clubs c
JOIN club_coordinators cc ON c.id = cc.club_id
JOIN users u ON cc.user_id = u.id
ORDER BY c.club_name;
