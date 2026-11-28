-- ============================================================================
-- campusEvents – Database Views
-- Encapsulated Analytical and Operational Relational Views
-- ============================================================================

USE campusevents_db;

DROP VIEW IF EXISTS upcoming_events_view;
DROP VIEW IF EXISTS event_registration_summary;
DROP VIEW IF EXISTS student_participation_view;
DROP VIEW IF EXISTS certificate_eligibility_view;
DROP VIEW IF EXISTS club_analytics_view;

-- 1. Upcoming Approved Events with Live Availability
CREATE VIEW upcoming_events_view AS
SELECT 
    e.id AS event_id,
    e.title,
    e.description,
    e.event_date,
    e.start_time,
    e.end_time,
    e.registration_deadline,
    e.max_capacity,
    e.registration_fee,
    e.banner_url,
    e.status,
    c.id AS club_id,
    c.club_name,
    c.club_code,
    ec.id AS category_id,
    ec.category_name,
    v.id AS venue_id,
    v.venue_name,
    v.building,
    v.floor_level,
    COUNT(CASE WHEN r.status = 'confirmed' THEN 1 END) AS total_registered,
    (e.max_capacity - COUNT(CASE WHEN r.status = 'confirmed' THEN 1 END)) AS seats_remaining,
    CASE 
        WHEN NOW() > e.registration_deadline THEN 'CLOSED'
        WHEN COUNT(CASE WHEN r.status = 'confirmed' THEN 1 END) >= e.max_capacity THEN 'FULL'
        ELSE 'OPEN'
    END AS registration_state
FROM events e
JOIN clubs c ON e.club_id = c.id
JOIN event_categories ec ON e.category_id = ec.id
JOIN venues v ON e.venue_id = v.id
LEFT JOIN registrations r ON e.id = r.event_id AND r.status = 'confirmed'
WHERE e.approval_status = 'approved' AND e.event_date >= CURDATE()
GROUP BY e.id, c.id, ec.id, v.id;

-- 2. Event Registration & Attendance Summary
CREATE VIEW event_registration_summary AS
SELECT 
    e.id AS event_id,
    e.title AS event_title,
    e.event_date,
    e.approval_status,
    e.status AS event_status,
    e.max_capacity,
    c.club_name,
    v.venue_name,
    COUNT(DISTINCT r.id) AS total_registered,
    COUNT(DISTINCT CASE WHEN a.status = 'PRESENT' THEN a.id END) AS total_present,
    COUNT(DISTINCT CASE WHEN a.status = 'ABSENT' THEN a.id END) AS total_absent,
    COUNT(DISTINCT cert.id) AS certificates_issued,
    CASE 
        WHEN COUNT(DISTINCT r.id) > 0 
        THEN ROUND((COUNT(DISTINCT CASE WHEN a.status = 'PRESENT' THEN a.id END) * 100.0) / COUNT(DISTINCT r.id), 2)
        ELSE 0.00 
    END AS attendance_percentage
FROM events e
JOIN clubs c ON e.club_id = c.id
JOIN venues v ON e.venue_id = v.id
LEFT JOIN registrations r ON e.id = r.event_id AND r.status = 'confirmed'
LEFT JOIN attendance a ON r.id = a.registration_id
LEFT JOIN certificates cert ON r.id = cert.registration_id
GROUP BY e.id, c.id, v.id;

-- 3. Student Academic Participation Ledger
CREATE VIEW student_participation_view AS
SELECT 
    s.id AS student_id,
    s.usn,
    u.full_name,
    u.email,
    s.department,
    s.semester,
    s.phone,
    COUNT(DISTINCT r.id) AS total_events_registered,
    COUNT(DISTINCT CASE WHEN a.status = 'PRESENT' THEN a.id END) AS total_events_attended,
    COUNT(DISTINCT cert.id) AS total_certificates_earned,
    CASE 
        WHEN COUNT(DISTINCT r.id) > 0 
        THEN ROUND((COUNT(DISTINCT CASE WHEN a.status = 'PRESENT' THEN a.id END) * 100.0) / COUNT(DISTINCT r.id), 2)
        ELSE 0.00 
    END AS attendance_rate_percentage
FROM students s
JOIN users u ON s.user_id = u.id
LEFT JOIN registrations r ON s.id = r.student_id AND r.status = 'confirmed'
LEFT JOIN attendance a ON r.id = a.registration_id
LEFT JOIN certificates cert ON r.id = cert.registration_id
GROUP BY s.id, s.usn, u.full_name, u.email, s.department, s.semester, s.phone;

-- 4. Certificate Eligibility View
CREATE VIEW certificate_eligibility_view AS
SELECT 
    r.id AS registration_id,
    e.id AS event_id,
    e.title AS event_title,
    e.event_date,
    c.club_name,
    s.id AS student_id,
    s.usn,
    u.full_name AS student_name,
    u.email AS student_email,
    a.marked_at AS attendance_timestamp,
    a.verification_method,
    cert.id AS existing_certificate_id,
    cert.certificate_number
FROM registrations r
JOIN events e ON r.event_id = e.id
JOIN clubs c ON e.club_id = c.id
JOIN students s ON r.student_id = s.id
JOIN users u ON s.user_id = u.id
JOIN attendance a ON r.id = a.registration_id
LEFT JOIN certificates cert ON r.id = cert.registration_id
WHERE a.status = 'PRESENT';

-- 5. Club Performance and Reach Analytics
CREATE VIEW club_analytics_view AS
SELECT 
    c.id AS club_id,
    c.club_name,
    c.club_code,
    c.category,
    u.full_name AS lead_coordinator,
    COUNT(DISTINCT e.id) AS total_events_hosted,
    COUNT(DISTINCT r.id) AS total_registrations_received,
    COUNT(DISTINCT CASE WHEN a.status = 'PRESENT' THEN a.id END) AS total_attendees_verified,
    COUNT(DISTINCT cert.id) AS total_certificates_distributed
FROM clubs c
LEFT JOIN users u ON c.lead_coordinator_id = u.id
LEFT JOIN events e ON c.id = e.club_id AND e.approval_status = 'approved'
LEFT JOIN registrations r ON e.id = r.event_id AND r.status = 'confirmed'
LEFT JOIN attendance a ON r.id = a.registration_id
LEFT JOIN certificates cert ON r.id = cert.registration_id
GROUP BY c.id, c.club_name, c.club_code, c.category, u.full_name;
