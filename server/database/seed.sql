-- ============================================================================
-- campusEvents – Seed Data Script
-- Fictional, Academic Benchmark Dataset for Testing and Demonstration
-- Passwords:
-- Admin:       Admin@123
-- Coordinator: Coord@123
-- Student:     Student@123
-- ============================================================================

USE campusevents_db;

SET FOREIGN_KEY_CHECKS = 0;

-- 1. SEED USERS
INSERT INTO users (id, email, password_hash, role, full_name) VALUES
-- Admin (id: 1)
(1, 'admin@campusevents.edu', '$2a$10$40BH67SrSDkxb2BjWyJFB.6OInhWh1V/Qw3.5rOAz/nnMwjlPl5zO', 'admin', 'Dr. Rajeshwari K (Dean Student Affairs)'),

-- Club Coordinators (ids: 2 - 6)
(2, 'codechef@campusevents.edu', '$2a$10$dYPDHLViwFiFGpgjaulIDuY/0AnYy4flyMOHakTdXpPTHwOyOBJ7a', 'coordinator', 'Aarav Sharma'),
(3, 'rotaract@campusevents.edu', '$2a$10$dYPDHLViwFiFGpgjaulIDuY/0AnYy4flyMOHakTdXpPTHwOyOBJ7a', 'coordinator', 'Priya Rao'),
(4, 'ieee@campusevents.edu', '$2a$10$dYPDHLViwFiFGpgjaulIDuY/0AnYy4flyMOHakTdXpPTHwOyOBJ7a', 'coordinator', 'Rohan Deshmukh'),
(5, 'gdsc@campusevents.edu', '$2a$10$dYPDHLViwFiFGpgjaulIDuY/0AnYy4flyMOHakTdXpPTHwOyOBJ7a', 'coordinator', 'Ananya Verma'),
(6, 'ecell@campusevents.edu', '$2a$10$dYPDHLViwFiFGpgjaulIDuY/0AnYy4flyMOHakTdXpPTHwOyOBJ7a', 'coordinator', 'Karthik Nair'),

-- Students (ids: 7 - 31)
(7, 'student1@campusevents.edu', '$2a$10$s3Vc5SYjrnrDkQw2IsYKMOFytssoZyuciTn/dcAwWSJNWOOKhfIyW', 'student', 'Aditya Sen'),
(8, 'student2@campusevents.edu', '$2a$10$s3Vc5SYjrnrDkQw2IsYKMOFytssoZyuciTn/dcAwWSJNWOOKhfIyW', 'student', 'Sneha Kulkarni'),
(9, 'student3@campusevents.edu', '$2a$10$s3Vc5SYjrnrDkQw2IsYKMOFytssoZyuciTn/dcAwWSJNWOOKhfIyW', 'student', 'Rahul Gowda'),
(10, 'student4@campusevents.edu', '$2a$10$s3Vc5SYjrnrDkQw2IsYKMOFytssoZyuciTn/dcAwWSJNWOOKhfIyW', 'student', 'Meera Nambiar'),
(11, 'student5@campusevents.edu', '$2a$10$s3Vc5SYjrnrDkQw2IsYKMOFytssoZyuciTn/dcAwWSJNWOOKhfIyW', 'student', 'Varun Reddy'),
(12, 'student6@campusevents.edu', '$2a$10$s3Vc5SYjrnrDkQw2IsYKMOFytssoZyuciTn/dcAwWSJNWOOKhfIyW', 'student', 'Pooja Hegde'),
(13, 'student7@campusevents.edu', '$2a$10$s3Vc5SYjrnrDkQw2IsYKMOFytssoZyuciTn/dcAwWSJNWOOKhfIyW', 'student', 'Nikhil Bhat'),
(14, 'student8@campusevents.edu', '$2a$10$s3Vc5SYjrnrDkQw2IsYKMOFytssoZyuciTn/dcAwWSJNWOOKhfIyW', 'student', 'Divya Suresh'),
(15, 'student9@campusevents.edu', '$2a$10$s3Vc5SYjrnrDkQw2IsYKMOFytssoZyuciTn/dcAwWSJNWOOKhfIyW', 'student', 'Gautam Menon'),
(16, 'student10@campusevents.edu', '$2a$10$s3Vc5SYjrnrDkQw2IsYKMOFytssoZyuciTn/dcAwWSJNWOOKhfIyW', 'student', 'Tanvi Joshi'),
(17, 'student11@campusevents.edu', '$2a$10$s3Vc5SYjrnrDkQw2IsYKMOFytssoZyuciTn/dcAwWSJNWOOKhfIyW', 'student', 'Abhishek Patil'),
(18, 'student12@campusevents.edu', '$2a$10$s3Vc5SYjrnrDkQw2IsYKMOFytssoZyuciTn/dcAwWSJNWOOKhfIyW', 'student', 'Kavya Raman'),
(19, 'student13@campusevents.edu', '$2a$10$s3Vc5SYjrnrDkQw2IsYKMOFytssoZyuciTn/dcAwWSJNWOOKhfIyW', 'student', 'Siddharth Roy'),
(20, 'student14@campusevents.edu', '$2a$10$s3Vc5SYjrnrDkQw2IsYKMOFytssoZyuciTn/dcAwWSJNWOOKhfIyW', 'student', 'Ishita Mukherjee'),
(21, 'student15@campusevents.edu', '$2a$10$s3Vc5SYjrnrDkQw2IsYKMOFytssoZyuciTn/dcAwWSJNWOOKhfIyW', 'student', 'Chirag Prasad'),
(22, 'student16@campusevents.edu', '$2a$10$s3Vc5SYjrnrDkQw2IsYKMOFytssoZyuciTn/dcAwWSJNWOOKhfIyW', 'student', 'Rhea Chakraborty'),
(23, 'student17@campusevents.edu', '$2a$10$s3Vc5SYjrnrDkQw2IsYKMOFytssoZyuciTn/dcAwWSJNWOOKhfIyW', 'student', 'Tarun Shetty'),
(24, 'student18@campusevents.edu', '$2a$10$s3Vc5SYjrnrDkQw2IsYKMOFytssoZyuciTn/dcAwWSJNWOOKhfIyW', 'student', 'Deepika Nair'),
(25, 'student19@campusevents.edu', '$2a$10$s3Vc5SYjrnrDkQw2IsYKMOFytssoZyuciTn/dcAwWSJNWOOKhfIyW', 'student', 'Akash Murthy'),
(26, 'student20@campusevents.edu', '$2a$10$s3Vc5SYjrnrDkQw2IsYKMOFytssoZyuciTn/dcAwWSJNWOOKhfIyW', 'student', 'Shreya Iyer'),
(27, 'student21@campusevents.edu', '$2a$10$s3Vc5SYjrnrDkQw2IsYKMOFytssoZyuciTn/dcAwWSJNWOOKhfIyW', 'student', 'Manish Agrawal'),
(28, 'student22@campusevents.edu', '$2a$10$s3Vc5SYjrnrDkQw2IsYKMOFytssoZyuciTn/dcAwWSJNWOOKhfIyW', 'student', 'Neha Pillai'),
(29, 'student23@campusevents.edu', '$2a$10$s3Vc5SYjrnrDkQw2IsYKMOFytssoZyuciTn/dcAwWSJNWOOKhfIyW', 'student', 'Pranav Anand'),
(30, 'student24@campusevents.edu', '$2a$10$s3Vc5SYjrnrDkQw2IsYKMOFytssoZyuciTn/dcAwWSJNWOOKhfIyW', 'student', 'Samiksha Gupta'),
(31, 'student25@campusevents.edu', '$2a$10$s3Vc5SYjrnrDkQw2IsYKMOFytssoZyuciTn/dcAwWSJNWOOKhfIyW', 'student', 'Vikramaditya Chawla');

-- 2. SEED STUDENTS TABLE
INSERT INTO students (id, user_id, usn, department, semester, section, phone) VALUES
(1, 7, '1BY23CS001', 'Computer Science and Engineering', 3, 'A', '9845011001'),
(2, 8, '1BY23CS002', 'Computer Science and Engineering', 3, 'A', '9845011002'),
(3, 9, '1BY23CS003', 'Computer Science and Engineering', 3, 'B', '9845011003'),
(4, 10, '1BY23IS001', 'Information Science and Engineering', 3, 'A', '9845011004'),
(5, 11, '1BY23IS002', 'Information Science and Engineering', 3, 'B', '9845011005'),
(6, 12, '1BY23AI001', 'Artificial Intelligence & Data Science', 3, 'A', '9845011006'),
(7, 13, '1BY23AI002', 'Artificial Intelligence & Data Science', 3, 'A', '9845011007'),
(8, 14, '1BY23EC001', 'Electronics and Communication', 3, 'A', '9845011008'),
(9, 15, '1BY23EC002', 'Electronics and Communication', 3, 'B', '9845011009'),
(10, 16, '1BY23ME001', 'Mechanical Engineering', 3, 'A', '9845011010'),
(11, 17, '1BY22CS011', 'Computer Science and Engineering', 5, 'A', '9845011011'),
(12, 18, '1BY22CS012', 'Computer Science and Engineering', 5, 'A', '9845011012'),
(13, 19, '1BY22CS013', 'Computer Science and Engineering', 5, 'B', '9845011013'),
(14, 20, '1BY22IS011', 'Information Science and Engineering', 5, 'A', '9845011014'),
(15, 21, '1BY22IS012', 'Information Science and Engineering', 5, 'B', '9845011015'),
(16, 22, '1BY22AI011', 'Artificial Intelligence & Data Science', 5, 'A', '9845011016'),
(17, 23, '1BY22AI012', 'Artificial Intelligence & Data Science', 5, 'A', '9845011017'),
(18, 24, '1BY22EC011', 'Electronics and Communication', 5, 'A', '9845011018'),
(19, 25, '1BY22EC012', 'Electronics and Communication', 5, 'B', '9845011019'),
(20, 26, '1BY22ME011', 'Mechanical Engineering', 5, 'A', '9845011020'),
(21, 27, '1BY21CS041', 'Computer Science and Engineering', 7, 'A', '9845011021'),
(22, 28, '1BY21CS042', 'Computer Science and Engineering', 7, 'B', '9845011022'),
(23, 29, '1BY21IS041', 'Information Science and Engineering', 7, 'A', '9845011023'),
(24, 30, '1BY21AI041', 'Artificial Intelligence & Data Science', 7, 'A', '9845011024'),
(25, 31, '1BY21EC041', 'Electronics and Communication', 7, 'A', '9845011025');

-- 3. SEED VENUES
INSERT INTO venues (id, venue_name, building, floor_level, capacity, facilities, is_available) VALUES
(1, 'BSN Auditorium', 'Main Admin Block', 'Ground Floor', 450, 'Dolby Sound, 4K Projector, Centralized AC, Stage Lighting, Podium Mic', TRUE),
(2, 'APJ Abdul Kalam Seminar Hall', 'Academic Block 2', '1st Floor', 180, 'Surround Sound, Dual Smart Screens, AC, Podiums, Wireless Mics', TRUE),
(3, 'Turing Advanced Computing Lab 3', 'CSE Block', '3rd Floor', 75, '75 High-End i7 Workstations, Gigabit LAN, Overhead Projector, UPS Backup', TRUE),
(4, 'Open Air Amphitheatre', 'Campus Central Quad', 'Ground Level', 600, 'Acoustic Shell, Stadium Seating, High-Lumen Stage Floodlights, Sound Mixer', TRUE),
(5, 'Sir M. Visvesvaraya Hall', 'Mechanical Block', '2nd Floor', 120, 'HD Projector, Sound Columns, Green Board, Air Conditioned', TRUE),
(6, 'Innovation & Tinkering Hub', 'R&D Innovation Centre', 'Ground Floor', 50, '3D Printers, Soldering Stations, IoT Development Kits, Modular Desks', TRUE);

-- 4. SEED CLUBS
INSERT INTO clubs (id, club_name, club_code, description, category, lead_coordinator_id, established_year, status) VALUES
(1, 'CodeChef Campus Chapter', 'CODECHEF', 'Premier competitive programming and algorithmic development society fostering problem-solving skills.', 'Technical', 2, 2021, 'active'),
(2, 'Rotaract Club of BMSIT', 'ROTARACT', 'Youth wing of Rotary International dedicated to community empowerment, blood drives and social welfare.', 'Social Outreach', 3, 2018, 'active'),
(3, 'IEEE Student Branch', 'IEEE', 'Global technical professional organization hosting research seminars, hardware hackathons and conferences.', 'Technical', 4, 2019, 'active'),
(4, 'Google Developer Groups on Campus', 'GDGC', 'Community for students passionate about Google developer technologies, AI/ML, Cloud and Web development.', 'Technical', 5, 2020, 'active'),
(5, 'E-Cell (Entrepreneurship Cell)', 'ECELL', 'Incubator for student startup founders providing venture pitch competitions, mentorship and seed angel talks.', 'Management', 6, 2022, 'active');

-- 5. SEED CLUB_COORDINATORS MAPPING
INSERT INTO club_coordinators (id, club_id, user_id, designation) VALUES
(1, 1, 2, 'Lead President'),
(2, 2, 3, 'President'),
(3, 3, 4, 'Branch Chair'),
(4, 4, 5, 'GDGC Lead'),
(5, 5, 6, 'Convenor');

-- 6. SEED EVENT CATEGORIES
INSERT INTO event_categories (id, category_name, description, icon) VALUES
(1, 'Competitive Programming', 'Algorithms, data structures and timed coding sprints.', 'Code'),
(2, 'Hackathons & Sprints', '24-hour and 36-hour product prototyping contests.', 'Cpu'),
(3, 'Workshops & Bootcamps', 'Hands-on technical masterclasses led by industry mentors.', 'Terminal'),
(4, 'Community & Social Action', 'Blood donation, environment drives and social causes.', 'Heart'),
(5, 'Startups & Business Pitch', 'Pitch decks, business plans and venture funding.', 'Rocket'),
(6, 'Cultural & Arts', 'Music, theatre, design and literary arts.', 'Sparkles');

-- 7. SEED EVENTS
-- Note: Dates are relative to current time for realistic operational state
INSERT INTO events (id, title, description, club_id, category_id, venue_id, event_date, start_time, end_time, registration_deadline, max_capacity, registration_fee, approval_status, status, created_by) VALUES
-- Event 1: Completed past event (has attendance & certificates)
(1, 'CodeQuest: Winter Algorithmic Championship 2026', 'A 3-hour intense algorithmic showdown with DSA problem sets covering graphs, DP and greedy heuristics. Winners receive tech bounties.', 1, 1, 3, DATE_SUB(CURDATE(), INTERVAL 10 DAY), '10:00:00', '13:00:00', DATE_SUB(NOW(), INTERVAL 12 DAY), 60, 0.00, 'approved', 'completed', 2),

-- Event 2: Completed past workshop (has attendance & certificates)
(2, 'Cloud Native & Kubernetes Masterclass', 'Hands-on masterclass on containerization with Docker and container orchestration with Kubernetes on Google Cloud.', 4, 3, 2, DATE_SUB(CURDATE(), INTERVAL 5 DAY), '14:00:00', '17:30:00', DATE_SUB(NOW(), INTERVAL 7 DAY), 120, 0.00, 'approved', 'completed', 5),

-- Event 3: Completed community blood drive
(3, 'Red Hope: Annual Campus Blood Donation Drive', 'Annual humanitarian blood donation drive in association with the Red Cross Society and Victoria Hospital Blood Bank.', 2, 4, 1, DATE_SUB(CURDATE(), INTERVAL 3 DAY), '09:00:00', '15:00:00', DATE_SUB(NOW(), INTERVAL 4 DAY), 300, 0.00, 'approved', 'completed', 3),

-- Event 4: Active Open Event (Happening in 5 days)
(4, 'HackBMS 2026: 24-Hour Innovation Hackathon', 'Our flagship 24-hour hardware and software buildathon. Build AI agents, Web3 dApps or IoT systems to solve sustainable smart campus challenges.', 4, 2, 1, DATE_ADD(CURDATE(), INTERVAL 5 DAY), '09:00:00', '18:00:00', DATE_ADD(NOW(), INTERVAL 3 DAY), 200, 0.00, 'approved', 'registration_open', 5),

-- Event 5: Active Open Event (Happening in 8 days)
(5, 'IEEE International Tech Symposium & Paper Presentation', 'Technical presentation conference featuring peer-reviewed research papers in Robotics, VLSI, and Neural Computing.', 3, 3, 2, DATE_ADD(CURDATE(), INTERVAL 8 DAY), '10:00:00', '16:00:00', DATE_ADD(NOW(), INTERVAL 6 DAY), 100, 50.00, 'approved', 'registration_open', 4),

-- Event 6: Capacity Full Event (Capped at 25 for demo of capacity locking)
(6, 'Hands-on Microservices with Node.js & Docker Lab', 'Intensive lab-based tutorial on event-driven architectures with RabbitMQ and Express microservices. Strictly limited seats.', 1, 3, 3, DATE_ADD(CURDATE(), INTERVAL 12 DAY), '11:00:00', '14:00:00', DATE_ADD(NOW(), INTERVAL 10 DAY), 10, 0.00, 'approved', 'registration_open', 2),

-- Event 7: Active Open Event (Happening in 15 days)
(7, 'Campus Shark Tank: Student Founder Pitch Fest', 'Pitch your business prototype before seasoned venture capitalists, angel investors and alumni entrepreneurs.', 5, 5, 2, DATE_ADD(CURDATE(), INTERVAL 15 DAY), '14:00:00', '18:00:00', DATE_ADD(NOW(), INTERVAL 13 DAY), 150, 0.00, 'approved', 'registration_open', 6),

-- Event 8: Pending Approval Event (Waiting for Admin approval)
(8, 'Retro Game Jam & Cyber Esports League', '48-hour game development marathon using Godot Engine and Unreal Engine followed by intra-college LAN finals.', 1, 2, 4, DATE_ADD(CURDATE(), INTERVAL 20 DAY), '10:00:00', '20:00:00', DATE_ADD(NOW(), INTERVAL 18 DAY), 250, 0.00, 'pending', 'draft', 2),

-- Event 9: Pending Approval Event
(9, 'RoboWars & Drone Sprint Championship', 'Combat robotics showcase and autonomous drone obstacle navigation race inside the open grounds.', 3, 2, 4, DATE_ADD(CURDATE(), INTERVAL 25 DAY), '09:00:00', '17:00:00', DATE_ADD(NOW(), INTERVAL 22 DAY), 350, 0.00, 'pending', 'draft', 4),

-- Event 10: Cancelled Event
(10, 'Guest Keynote: The Future of Quantum Cryptography', 'Special keynote address by guest international researcher on post-quantum lattice cryptography.', 4, 3, 5, DATE_ADD(CURDATE(), INTERVAL 30 DAY), '15:00:00', '17:00:00', DATE_ADD(NOW(), INTERVAL 28 DAY), 80, 0.00, 'approved', 'cancelled', 5);

-- 8. SEED REGISTRATIONS
-- Event 1 Registrations (Completed event: Students 1 to 15)
INSERT INTO registrations (id, event_id, student_id, registration_token, qr_code_url, status, registered_at) VALUES
(1, 1, 1, 'REG-TOK-E1-S1-0001', 'data:image/svg+xml;utf8,qr1', 'confirmed', DATE_SUB(NOW(), INTERVAL 13 DAY)),
(2, 1, 2, 'REG-TOK-E1-S2-0002', 'data:image/svg+xml;utf8,qr2', 'confirmed', DATE_SUB(NOW(), INTERVAL 13 DAY)),
(3, 1, 3, 'REG-TOK-E1-S3-0003', 'data:image/svg+xml;utf8,qr3', 'confirmed', DATE_SUB(NOW(), INTERVAL 13 DAY)),
(4, 1, 4, 'REG-TOK-E1-S4-0004', 'data:image/svg+xml;utf8,qr4', 'confirmed', DATE_SUB(NOW(), INTERVAL 13 DAY)),
(5, 1, 5, 'REG-TOK-E1-S5-0005', 'data:image/svg+xml;utf8,qr5', 'confirmed', DATE_SUB(NOW(), INTERVAL 13 DAY)),
(6, 1, 6, 'REG-TOK-E1-S6-0006', 'data:image/svg+xml;utf8,qr6', 'confirmed', DATE_SUB(NOW(), INTERVAL 13 DAY)),
(7, 1, 7, 'REG-TOK-E1-S7-0007', 'data:image/svg+xml;utf8,qr7', 'confirmed', DATE_SUB(NOW(), INTERVAL 13 DAY)),
(8, 1, 8, 'REG-TOK-E1-S8-0008', 'data:image/svg+xml;utf8,qr8', 'confirmed', DATE_SUB(NOW(), INTERVAL 13 DAY)),
(9, 1, 9, 'REG-TOK-E1-S9-0009', 'data:image/svg+xml;utf8,qr9', 'confirmed', DATE_SUB(NOW(), INTERVAL 13 DAY)),
(10, 1, 10, 'REG-TOK-E1-S10-0010', 'data:image/svg+xml;utf8,qr10', 'confirmed', DATE_SUB(NOW(), INTERVAL 13 DAY)),

-- Event 2 Registrations (Completed workshop: Students 1, 2, 4, 6, 8, 11, 12, 13, 14, 15)
(11, 2, 1, 'REG-TOK-E2-S1-0011', 'data:image/svg+xml;utf8,qr11', 'confirmed', DATE_SUB(NOW(), INTERVAL 8 DAY)),
(12, 2, 2, 'REG-TOK-E2-S2-0012', 'data:image/svg+xml;utf8,qr12', 'confirmed', DATE_SUB(NOW(), INTERVAL 8 DAY)),
(13, 2, 4, 'REG-TOK-E2-S4-0013', 'data:image/svg+xml;utf8,qr13', 'confirmed', DATE_SUB(NOW(), INTERVAL 8 DAY)),
(14, 2, 6, 'REG-TOK-E2-S6-0014', 'data:image/svg+xml;utf8,qr14', 'confirmed', DATE_SUB(NOW(), INTERVAL 8 DAY)),
(15, 2, 8, 'REG-TOK-E2-S8-0015', 'data:image/svg+xml;utf8,qr15', 'confirmed', DATE_SUB(NOW(), INTERVAL 8 DAY)),
(16, 2, 11, 'REG-TOK-E2-S11-0016', 'data:image/svg+xml;utf8,qr16', 'confirmed', DATE_SUB(NOW(), INTERVAL 8 DAY)),
(17, 2, 12, 'REG-TOK-E2-S12-0017', 'data:image/svg+xml;utf8,qr17', 'confirmed', DATE_SUB(NOW(), INTERVAL 8 DAY)),
(18, 2, 13, 'REG-TOK-E2-S13-0018', 'data:image/svg+xml;utf8,qr18', 'confirmed', DATE_SUB(NOW(), INTERVAL 8 DAY)),
(19, 2, 14, 'REG-TOK-E2-S14-0019', 'data:image/svg+xml;utf8,qr19', 'confirmed', DATE_SUB(NOW(), INTERVAL 8 DAY)),
(20, 2, 15, 'REG-TOK-E2-S15-0020', 'data:image/svg+xml;utf8,qr20', 'confirmed', DATE_SUB(NOW(), INTERVAL 8 DAY)),

-- Event 4 Registrations (Upcoming Hackathon: Students 1, 3, 5, 7, 9, 11, 16, 17, 18, 19, 20)
(21, 4, 1, 'REG-TOK-E4-S1-0021', 'data:image/svg+xml;utf8,qr21', 'confirmed', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(22, 4, 3, 'REG-TOK-E4-S3-0022', 'data:image/svg+xml;utf8,qr22', 'confirmed', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(23, 4, 5, 'REG-TOK-E4-S5-0023', 'data:image/svg+xml;utf8,qr23', 'confirmed', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(24, 4, 7, 'REG-TOK-E4-S7-0024', 'data:image/svg+xml;utf8,qr24', 'confirmed', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(25, 4, 9, 'REG-TOK-E4-S9-0025', 'data:image/svg+xml;utf8,qr25', 'confirmed', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(26, 4, 11, 'REG-TOK-E4-S11-0026', 'data:image/svg+xml;utf8,qr26', 'confirmed', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(27, 4, 16, 'REG-TOK-E4-S16-0027', 'data:image/svg+xml;utf8,qr27', 'confirmed', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(28, 4, 17, 'REG-TOK-E4-S17-0028', 'data:image/svg+xml;utf8,qr28', 'confirmed', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(29, 4, 18, 'REG-TOK-E4-S18-0029', 'data:image/svg+xml;utf8,qr29', 'confirmed', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(30, 4, 19, 'REG-TOK-E4-S19-0030', 'data:image/svg+xml;utf8,qr30', 'confirmed', DATE_SUB(NOW(), INTERVAL 2 DAY)),

-- Event 6 Registrations (Full capacity capped at 10: Students 1 to 10)
(31, 6, 1, 'REG-TOK-E6-S1-0031', 'data:image/svg+xml;utf8,qr31', 'confirmed', DATE_SUB(NOW(), INTERVAL 1 DAY)),
(32, 6, 2, 'REG-TOK-E6-S2-0032', 'data:image/svg+xml;utf8,qr32', 'confirmed', DATE_SUB(NOW(), INTERVAL 1 DAY)),
(33, 6, 3, 'REG-TOK-E6-S3-0033', 'data:image/svg+xml;utf8,qr33', 'confirmed', DATE_SUB(NOW(), INTERVAL 1 DAY)),
(34, 6, 4, 'REG-TOK-E6-S4-0034', 'data:image/svg+xml;utf8,qr34', 'confirmed', DATE_SUB(NOW(), INTERVAL 1 DAY)),
(35, 6, 5, 'REG-TOK-E6-S5-0035', 'data:image/svg+xml;utf8,qr35', 'confirmed', DATE_SUB(NOW(), INTERVAL 1 DAY)),
(36, 6, 6, 'REG-TOK-E6-S6-0036', 'data:image/svg+xml;utf8,qr36', 'confirmed', DATE_SUB(NOW(), INTERVAL 1 DAY)),
(37, 6, 7, 'REG-TOK-E6-S7-0037', 'data:image/svg+xml;utf8,qr37', 'confirmed', DATE_SUB(NOW(), INTERVAL 1 DAY)),
(38, 6, 8, 'REG-TOK-E6-S8-0038', 'data:image/svg+xml;utf8,qr38', 'confirmed', DATE_SUB(NOW(), INTERVAL 1 DAY)),
(39, 6, 9, 'REG-TOK-E6-S9-0039', 'data:image/svg+xml;utf8,qr39', 'confirmed', DATE_SUB(NOW(), INTERVAL 1 DAY)),
(40, 6, 10, 'REG-TOK-E6-S10-0040', 'data:image/svg+xml;utf8,qr40', 'confirmed', DATE_SUB(NOW(), INTERVAL 1 DAY));

-- 9. SEED ATTENDANCE
-- Event 1: Students 1 to 7 were PRESENT (via QR_SCAN), 8 was PRESENT (MANUAL), 9 & 10 were ABSENT
INSERT INTO attendance (id, registration_id, event_id, student_id, status, verification_method, marked_at, marked_by) VALUES
(1, 1, 1, 1, 'PRESENT', 'QR_SCAN', DATE_SUB(NOW(), INTERVAL 10 DAY), 2),
(2, 2, 1, 2, 'PRESENT', 'QR_SCAN', DATE_SUB(NOW(), INTERVAL 10 DAY), 2),
(3, 3, 1, 3, 'PRESENT', 'QR_SCAN', DATE_SUB(NOW(), INTERVAL 10 DAY), 2),
(4, 4, 1, 4, 'PRESENT', 'QR_SCAN', DATE_SUB(NOW(), INTERVAL 10 DAY), 2),
(5, 5, 1, 5, 'PRESENT', 'QR_SCAN', DATE_SUB(NOW(), INTERVAL 10 DAY), 2),
(6, 6, 1, 6, 'PRESENT', 'QR_SCAN', DATE_SUB(NOW(), INTERVAL 10 DAY), 2),
(7, 7, 1, 7, 'PRESENT', 'QR_SCAN', DATE_SUB(NOW(), INTERVAL 10 DAY), 2),
(8, 8, 1, 8, 'PRESENT', 'MANUAL',  DATE_SUB(NOW(), INTERVAL 10 DAY), 2),
(9, 9, 1, 9, 'ABSENT',  'MANUAL',  DATE_SUB(NOW(), INTERVAL 10 DAY), 2),
(10, 10, 1, 10, 'ABSENT', 'MANUAL', DATE_SUB(NOW(), INTERVAL 10 DAY), 2),

-- Event 2: Students 1, 2, 4, 6, 8, 11, 12 were PRESENT, 13, 14, 15 were ABSENT
(11, 11, 2, 1, 'PRESENT', 'QR_SCAN', DATE_SUB(NOW(), INTERVAL 5 DAY), 5),
(12, 12, 2, 2, 'PRESENT', 'QR_SCAN', DATE_SUB(NOW(), INTERVAL 5 DAY), 5),
(13, 13, 2, 4, 'PRESENT', 'QR_SCAN', DATE_SUB(NOW(), INTERVAL 5 DAY), 5),
(14, 14, 2, 6, 'PRESENT', 'QR_SCAN', DATE_SUB(NOW(), INTERVAL 5 DAY), 5),
(15, 15, 2, 8, 'PRESENT', 'QR_SCAN', DATE_SUB(NOW(), INTERVAL 5 DAY), 5),
(16, 16, 2, 11, 'PRESENT', 'QR_SCAN', DATE_SUB(NOW(), INTERVAL 5 DAY), 5),
(17, 17, 2, 12, 'PRESENT', 'MANUAL', DATE_SUB(NOW(), INTERVAL 5 DAY), 5),
(18, 18, 2, 13, 'ABSENT', 'MANUAL', DATE_SUB(NOW(), INTERVAL 5 DAY), 5),
(19, 19, 2, 14, 'ABSENT', 'MANUAL', DATE_SUB(NOW(), INTERVAL 5 DAY), 5),
(20, 20, 2, 15, 'ABSENT', 'MANUAL', DATE_SUB(NOW(), INTERVAL 5 DAY), 5),

-- Upcoming Event 4 & 6 Attendance initialized as NOT_MARKED
(21, 21, 4, 1, 'NOT_MARKED', 'QR_SCAN', NULL, NULL),
(22, 22, 4, 3, 'NOT_MARKED', 'QR_SCAN', NULL, NULL),
(23, 23, 4, 5, 'NOT_MARKED', 'QR_SCAN', NULL, NULL),
(24, 31, 6, 1, 'NOT_MARKED', 'QR_SCAN', NULL, NULL),
(25, 32, 6, 2, 'NOT_MARKED', 'QR_SCAN', NULL, NULL);

-- 10. SEED CERTIFICATES
-- Issued strictly for PRESENT attendees of Event 1 and Event 2
INSERT INTO certificates (id, registration_id, event_id, student_id, certificate_number, verification_hash, issue_date, pdf_file_path, download_count) VALUES
(1, 1, 1, 1, 'CAMPUS-2026-E1-0001', 'a1b2c3d4e5f60718293a4b5c6d7e8f90112233445566778899aabbccddeeff01', DATE_SUB(CURDATE(), INTERVAL 9 DAY), 'uploads/certificates/CAMPUS-2026-E1-0001.pdf', 3),
(2, 2, 1, 2, 'CAMPUS-2026-E1-0002', 'b2c3d4e5f60718293a4b5c6d7e8f90112233445566778899aabbccddeeff02', DATE_SUB(CURDATE(), INTERVAL 9 DAY), 'uploads/certificates/CAMPUS-2026-E1-0002.pdf', 1),
(3, 3, 1, 3, 'CAMPUS-2026-E1-0003', 'c3d4e5f60718293a4b5c6d7e8f90112233445566778899aabbccddeeff03', DATE_SUB(CURDATE(), INTERVAL 9 DAY), 'uploads/certificates/CAMPUS-2026-E1-0003.pdf', 2),
(4, 4, 1, 4, 'CAMPUS-2026-E1-0004', 'd4e5f60718293a4b5c6d7e8f90112233445566778899aabbccddeeff04', DATE_SUB(CURDATE(), INTERVAL 9 DAY), 'uploads/certificates/CAMPUS-2026-E1-0004.pdf', 0),
(5, 5, 1, 5, 'CAMPUS-2026-E1-0005', 'e5f60718293a4b5c6d7e8f90112233445566778899aabbccddeeff05', DATE_SUB(CURDATE(), INTERVAL 9 DAY), 'uploads/certificates/CAMPUS-2026-E1-0005.pdf', 1),
(6, 11, 2, 1, 'CAMPUS-2026-E2-0006', 'f60718293a4b5c6d7e8f90112233445566778899aabbccddeeff06a1b2c3d4', DATE_SUB(CURDATE(), INTERVAL 4 DAY), 'uploads/certificates/CAMPUS-2026-E2-0006.pdf', 2),
(7, 12, 2, 2, 'CAMPUS-2026-E2-0007', '0718293a4b5c6d7e8f90112233445566778899aabbccddeeff07b2c3d4e5f6', DATE_SUB(CURDATE(), INTERVAL 4 DAY), 'uploads/certificates/CAMPUS-2026-E2-0007.pdf', 1),
(8, 13, 2, 4, 'CAMPUS-2026-E2-0008', '18293a4b5c6d7e8f90112233445566778899aabbccddeeff08c3d4e5f60718', DATE_SUB(CURDATE(), INTERVAL 4 DAY), 'uploads/certificates/CAMPUS-2026-E2-0008.pdf', 4);

-- 11. SEED SYSTEM NOTIFICATIONS (Additional)
INSERT INTO notifications (user_id, title, message, type, is_read, reference_type, reference_id) VALUES
(7, 'Welcome to campusEvents!', 'Explore upcoming technical hackathons, cultural festivals, and research workshops.', 'info', TRUE, 'system', NULL),
(2, 'System Announcement', 'All clubs are requested to update semester event roadmaps for Dean review.', 'info', FALSE, 'system', NULL),
(1, 'Dean Portal Active', 'Welcome Dr. Rajeshwari K. The event moderation system is active.', 'info', TRUE, 'system', NULL);

-- 12. SEED SYSTEM AUDIT LOGS (Additional)
INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details) VALUES
(1, 'DATABASE_INITIALIZED', 'system', NULL, 'Database schema seeded with verified demo data');

SET FOREIGN_KEY_CHECKS = 1;
