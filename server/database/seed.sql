-- ============================================================================
-- campusEvents – Clean Master Lookup Seed Data
-- Only initializes essential event categories and campus venues.
-- No fake demo users, clubs, events, or registrations.
-- Real accounts, clubs, and events are created dynamically by users.
-- ============================================================================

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
INSERT IGNORE INTO venues (id, venue_name, building, capacity, has_projector, has_sound_system, is_available) VALUES
(1, 'Main Auditorium', 'Main Administrative Block', 500, TRUE, TRUE, TRUE),
(2, 'Seminar Hall 1', 'Academic Block 4 (CSE Department)', 150, TRUE, TRUE, TRUE),
(3, 'Open Air Amphitheater', 'Central Campus Courtyard', 350, FALSE, TRUE, TRUE),
(4, 'Turing Computing Lab', 'Academic Block 4, 2nd Floor', 80, TRUE, TRUE, TRUE),
(5, 'Kalam Seminar Hall', 'Mechanical Science Block', 120, TRUE, TRUE, TRUE),
(6, 'Campus Sports Ground', 'Sports Complex', 1000, FALSE, TRUE, TRUE);

SET FOREIGN_KEY_CHECKS = 1;
