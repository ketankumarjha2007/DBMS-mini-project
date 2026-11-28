-- ============================================================================
-- campusEvents – Database Triggers
-- Automated Business Invariants, Integrity Audits and Notification Triggers
-- ============================================================================

USE campusevents_db;

DELIMITER $$

DROP TRIGGER IF EXISTS trg_prevent_venue_overlap_insert$$
CREATE TRIGGER trg_prevent_venue_overlap_insert
BEFORE INSERT ON events
FOR EACH ROW
BEGIN
    DECLARE v_conflict_count INT DEFAULT 0;
    
    -- Only check conflicts if the event is being approved directly
    IF NEW.approval_status = 'approved' AND NEW.status != 'cancelled' THEN
        SELECT COUNT(*) INTO v_conflict_count
        FROM events
        WHERE venue_id = NEW.venue_id
          AND event_date = NEW.event_date
          AND approval_status = 'approved'
          AND status != 'cancelled'
          AND NOT (NEW.end_time <= start_time OR NEW.start_time >= end_time);
          
        IF v_conflict_count > 0 THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Venue scheduling conflict: The selected venue is already booked for another approved event during this time slot.';
        END IF;
    END IF;
END$$

DROP TRIGGER IF EXISTS trg_prevent_venue_overlap_update$$
CREATE TRIGGER trg_prevent_venue_overlap_update
BEFORE UPDATE ON events
FOR EACH ROW
BEGIN
    DECLARE v_conflict_count INT DEFAULT 0;
    
    -- Check conflicts when approving or rescheduling an approved event
    IF NEW.approval_status = 'approved' AND NEW.status != 'cancelled' THEN
        SELECT COUNT(*) INTO v_conflict_count
        FROM events
        WHERE venue_id = NEW.venue_id
          AND id != NEW.id
          AND event_date = NEW.event_date
          AND approval_status = 'approved'
          AND status != 'cancelled'
          AND NOT (NEW.end_time <= start_time OR NEW.start_time >= end_time);
          
        IF v_conflict_count > 0 THEN
            SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Venue scheduling conflict: The selected venue is already booked for another approved event during this time slot.';
        END IF;
    END IF;
END$$

DROP TRIGGER IF EXISTS trg_after_registration_insert$$
CREATE TRIGGER trg_after_registration_insert
AFTER INSERT ON registrations
FOR EACH ROW
BEGIN
    DECLARE v_student_user_id INT;
    DECLARE v_event_title VARCHAR(150);

    -- Fetch user_id of student
    SELECT user_id INTO v_student_user_id
    FROM students
    WHERE id = NEW.student_id;

    -- Fetch title of event
    SELECT title INTO v_event_title
    FROM events
    WHERE id = NEW.event_id;

    -- Insert in-app notification
    IF v_student_user_id IS NOT NULL THEN
        INSERT INTO notifications (user_id, title, message, type, reference_type, reference_id)
        VALUES (
            v_student_user_id,
            'Registration Confirmed',
            CONCAT('You have successfully registered for "', v_event_title, '". Your digital QR pass is ready.'),
            'success',
            'event',
            NEW.event_id
        );
    END IF;

    -- Log transaction in audit log
    INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details)
    VALUES (
        v_student_user_id,
        'EVENT_REGISTRATION_CREATED',
        'registration',
        NEW.id,
        CONCAT('Student registered for event ID: ', NEW.event_id, ' with token: ', NEW.registration_token)
    );
END$$

DROP TRIGGER IF EXISTS trg_after_attendance_update$$
CREATE TRIGGER trg_after_attendance_update
AFTER UPDATE ON attendance
FOR EACH ROW
BEGIN
    DECLARE v_student_user_id INT;
    DECLARE v_event_title VARCHAR(150);

    IF NEW.status = 'PRESENT' AND (OLD.status IS NULL OR OLD.status != 'PRESENT') THEN
        SELECT user_id INTO v_student_user_id
        FROM students
        WHERE id = NEW.student_id;

        SELECT title INTO v_event_title
        FROM events
        WHERE id = NEW.event_id;

        IF v_student_user_id IS NOT NULL THEN
            INSERT INTO notifications (user_id, title, message, type, reference_type, reference_id)
            VALUES (
                v_student_user_id,
                'Attendance Verified',
                CONCAT('Your attendance has been verified for "', v_event_title, '". You are now eligible for the event certificate.'),
                'success',
                'event',
                NEW.event_id
            );
        END IF;

        INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details)
        VALUES (
            NEW.marked_by,
            'ATTENDANCE_VERIFIED',
            'attendance',
            NEW.id,
            CONCAT('Attendance marked PRESENT via ', NEW.verification_method, ' for student ID: ', NEW.student_id)
        );
    END IF;
END$$

DROP TRIGGER IF EXISTS trg_after_certificate_insert$$
CREATE TRIGGER trg_after_certificate_insert
AFTER INSERT ON certificates
FOR EACH ROW
BEGIN
    DECLARE v_student_user_id INT;
    DECLARE v_event_title VARCHAR(150);

    SELECT user_id INTO v_student_user_id
    FROM students
    WHERE id = NEW.student_id;

    SELECT title INTO v_event_title
    FROM events
    WHERE id = NEW.event_id;

    IF v_student_user_id IS NOT NULL THEN
        INSERT INTO notifications (user_id, title, message, type, reference_type, reference_id)
        VALUES (
            v_student_user_id,
            'Certificate Issued!',
            CONCAT('Your participation certificate for "', v_event_title, '" is now ready to download. Certificate No: ', NEW.certificate_number),
            'success',
            'certificate',
            NEW.id
        );
    END IF;

    INSERT INTO audit_logs (user_id, action, entity_type, entity_id, details)
    VALUES (
        v_student_user_id,
        'CERTIFICATE_ISSUED',
        'certificate',
        NEW.id,
        CONCAT('Certificate issued with number ', NEW.certificate_number, ' for event ID ', NEW.event_id)
    );
END$$

DELIMITER ;
