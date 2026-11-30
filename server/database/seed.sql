USE campusevents_db;

SET FOREIGN_KEY_CHECKS = 0;

-- 1. SEED EVENT CATEGORIES
INSERT IGNORE INTO event_categories (id, category_name, description, icon) VALUES
(1, 'Technical & Coding', 'Hackathons, coding contests, algorithmic symposiums and software showcases', 'Code'),
(2, 'Cultural & Arts', 'Music, dance, theatre, fine arts and creative expression festivals', 'Palette'),
(3, 'Sports & Fitness', 'Inter-departmental athletic tournaments, indoor games and fitness drives', 'Trophy'),
(4, 'Management & Entrepreneurship', 'Business pitch deck competitions, startup conclaves and leadership summits', 'Briefcase'),
(5, 'Social & Community Outreach', 'Blood donation camps, environmental initiatives and social service programs', 'Heart'),
(6, 'Workshops & Seminars', 'Faculty masterclasses, guest industrial lectures and hands-on skill labs', 'BookOpen');

-- 2. SEED CAMPUS VENUES
INSERT IGNORE INTO venues (id, venue_name, building, floor_level, capacity, facilities, is_available) VALUES
(1, 'Main Auditorium', 'Main Administrative Block', 'Ground Floor', 500, 'Projector, Sound System, Central AC, Stage Lighting', TRUE),
(2, 'Seminar Hall 1', 'Academic Block 4 (CSE Department)', '1st Floor', 150, 'Smart Projector, Podium Mic, Wi-Fi', TRUE),
(3, 'Open Air Amphitheater', 'Central Campus Courtyard', 'Ground Floor', 350, 'Sound System, Stage, Outdoor Floodlights', TRUE),
(4, 'Turing Computing Lab', 'Academic Block 4, 2nd Floor', '2nd Floor', 80, '80 Desktop Workstations, LAN, Projector, High-speed Internet', TRUE),
(5, 'Kalam Seminar Hall', 'Mechanical Science Block', 'Ground Floor', 120, 'Projector, Audio System, Air Conditioning', TRUE),
(6, 'Campus Sports Ground', 'Sports Complex', 'Ground Floor', 1000, 'Floodlights, Spectator Pavilion, First Aid Station', TRUE);
-- Admin Account (Default password: Ketan@2007 or Admin@123)
INSERT INTO users (id, email, password_hash, role, full_name, is_active)
VALUES (1, 'ketankumarjha70@gmail.com', '$2a$10$FUONIDSH8a4g3pNccnFAku7OeSHhXQ9pta5LZU3A0iR1Yi7W3DvwG', 'admin', 'Ketan Kumar Jha', TRUE)
ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), full_name = VALUES(full_name), role = 'admin', is_active = TRUE;

-- Club Coordinator Account (Default password: Ketan@2007 or Coord@123)
INSERT INTO users (id, email, password_hash, role, full_name, is_active)
VALUES (2, '25ug1bycs0839@bmsit.in', '$2a$10$FUONIDSH8a4g3pNccnFAku7OeSHhXQ9pta5LZU3A0iR1Yi7W3DvwG', 'coordinator', 'Technical Coordinator', TRUE)
ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), full_name = VALUES(full_name), role = 'coordinator', is_active = TRUE;

-- Student Test Account (Default password: Ketan@2007 or Student@123)
INSERT INTO users (id, email, password_hash, role, full_name, is_active)
VALUES (3, 'student@bmsit.in', '$2a$10$FUONIDSH8a4g3pNccnFAku7OeSHhXQ9pta5LZU3A0iR1Yi7W3DvwG', 'student', 'Rohan Sharma', TRUE)
ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), full_name = VALUES(full_name), role = 'student', is_active = TRUE;

-- Student Profile
INSERT INTO students (id, user_id, usn, department, semester, section, phone)
VALUES (1, 3, '1BY23CS001', 'Computer Science and Engineering', 4, 'A', '9876543210')
ON DUPLICATE KEY UPDATE usn = VALUES(usn), department = VALUES(department), semester = VALUES(semester);

-- 4. SEED REAL CLUB (BMSIT Tech Club)
INSERT INTO clubs (id, club_name, club_code, description, category, lead_coordinator_id, established_year, status)
VALUES (1, 'BMSIT Tech Club', 'TECH-BMSIT', 'Official Technology & Innovation Club of BMSIT&M', 'Technical', 2, 2022, 'active')
ON DUPLICATE KEY UPDATE description = VALUES(description), lead_coordinator_id = 2, status = 'active';

-- Link Coordinator to Club
INSERT INTO club_coordinators (club_id, user_id, designation)
VALUES (1, 2, 'Lead Coordinator')
ON DUPLICATE KEY UPDATE designation = 'Lead Coordinator';

-- 5. SEED REAL UPCOMING EVENT
INSERT INTO events (
  id, title, description, club_id, category_id, venue_id,
  event_date, start_time, end_time, registration_deadline,
  max_capacity, registration_fee, approval_status, status, created_by
) VALUES (
  1,
  'BMSIT HackMatrix 2026: Campus 24hr Hackathon',
  'Annual 24-hour campus hackathon organized by BMSIT Tech Club. Build generative AI solutions, full-stack web applications, and embedded IoT systems with mentorship from industry engineers. Open to all engineering students.',
  1, 1, 1,
  '2026-12-15', '09:00:00', '18:00:00', '2026-12-14 23:59:59',
  150, 0.00, 'approved', 'registration_open', 2
) ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  approval_status = 'approved',
  status = 'registration_open';

SET FOREIGN_KEY_CHECKS = 1;
