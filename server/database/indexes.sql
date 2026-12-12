-- ============================================================================
-- campusEvents – Indexes Script
-- Optimizations for Query Performance and Relational Integrity
-- ============================================================================

USE campusevents_db;

-- 1. Events searching and date filtering
CREATE INDEX idx_events_date ON events(event_date);
CREATE INDEX idx_events_status ON events(status);
CREATE INDEX idx_events_approval ON events(approval_status);
CREATE INDEX idx_events_club ON events(club_id);
CREATE INDEX idx_events_venue ON events(venue_id);
CREATE INDEX idx_events_category ON events(category_id);
CREATE INDEX idx_events_composite ON events(approval_status, status, event_date);

-- 2. Registrations lookup and token validation
CREATE INDEX idx_reg_event ON registrations(event_id);
CREATE INDEX idx_reg_student ON registrations(student_id);
CREATE INDEX idx_reg_token ON registrations(registration_token);
CREATE INDEX idx_reg_composite ON registrations(event_id, status);

-- 3. Attendance search
CREATE INDEX idx_att_event ON attendance(event_id);
CREATE INDEX idx_att_student ON attendance(student_id);
CREATE INDEX idx_att_status ON attendance(status);

-- 4. Certificates verification
CREATE INDEX idx_cert_number ON certificates(certificate_number);
CREATE INDEX idx_cert_hash ON certificates(verification_hash);
CREATE INDEX idx_cert_event ON certificates(event_id);
CREATE INDEX idx_cert_student ON certificates(student_id);

-- 5. Notifications lookup by user and unread status
CREATE INDEX idx_notif_user_unread ON notifications(user_id, is_read);

-- 6. Students USN and department
CREATE INDEX idx_students_dept ON students(department);
CREATE INDEX idx_students_sem ON students(semester);

-- 7. Payments lookup
CREATE INDEX idx_payments_user ON payments(user_id);
CREATE INDEX idx_payments_event ON payments(event_id);
CREATE INDEX idx_payments_status ON payments(status);
