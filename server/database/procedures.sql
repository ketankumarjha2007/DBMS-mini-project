-- ============================================================================
-- campusEvents – Stored Procedures
-- Encapsulated Business Logic with Transaction Handling (COMMIT / ROLLBACK)
-- ============================================================================

USE campusevents_db;

DELIMITER $$

DROP PROCEDURE IF EXISTS sp_register_student_for_event$$
CREATE PROCEDURE sp_register_student_for_event(
    IN p_event_id INT,
    IN p_student_id INT,
    IN p_token VARCHAR(64),
    IN p_qr_url MEDIUMTEXT,
    OUT p_registration_id INT,
    OUT p_status_code VARCHAR(32),
    OUT p_message VARCHAR(255)
)
proc_label: BEGIN
    DECLARE v_capacity INT;
    DECLARE v_registered_count INT;
    DECLARE v_deadline DATETIME;
    DECLARE v_approval_status VARCHAR(20);
    DECLARE v_event_status VARCHAR(30);
    DECLARE v_existing_reg INT;

    -- Error handler for database errors: ROLLBACK and report
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SET p_registration_id = NULL;
        SET p_status_code = 'ERR_SQL_EXCEPTION';
        SET p_message = 'An unexpected database error occurred during registration. Transaction rolled back.';
    END;

    -- Start atomicity transaction
    START TRANSACTION;

    -- Step 1: Check existing registration
    SELECT id INTO v_existing_reg
    FROM registrations
    WHERE event_id = p_event_id AND student_id = p_student_id AND status = 'confirmed'
    LIMIT 1;

    IF v_existing_reg IS NOT NULL THEN
        ROLLBACK;
        SET p_registration_id = v_existing_reg;
        SET p_status_code = 'ERR_DUPLICATE_REGISTRATION';
        SET p_message = 'Student is already registered for this event.';
        LEAVE proc_label;
    END IF;

    -- Step 2: Lock event row FOR UPDATE to prevent race conditions on seats
    SELECT max_capacity, registration_deadline, approval_status, status
    INTO v_capacity, v_deadline, v_approval_status, v_event_status
    FROM events
    WHERE id = p_event_id
    FOR UPDATE;

    IF v_capacity IS NULL THEN
        ROLLBACK;
        SET p_registration_id = NULL;
        SET p_status_code = 'ERR_EVENT_NOT_FOUND';
        SET p_message = 'Requested event does not exist.';
        LEAVE proc_label;
    END IF;

    -- Step 3: Validate approval status and event lifecycle status
    IF v_approval_status != 'approved' THEN
        ROLLBACK;
        SET p_registration_id = NULL;
        SET p_status_code = 'ERR_EVENT_NOT_APPROVED';
        SET p_message = 'Cannot register: This event has not been approved by college administration.';
        LEAVE proc_label;
    END IF;

    IF v_event_status = 'cancelled' THEN
        ROLLBACK;
        SET p_registration_id = NULL;
        SET p_status_code = 'ERR_EVENT_CANCELLED';
        SET p_message = 'Cannot register: This event has been cancelled.';
        LEAVE proc_label;
    END IF;

    IF v_event_status IN ('completed', 'registration_closed') THEN
        ROLLBACK;
        SET p_registration_id = NULL;
        SET p_status_code = 'ERR_REGISTRATION_CLOSED';
        SET p_message = 'Registration is closed for this event.';
        LEAVE proc_label;
    END IF;

    -- Step 4: Validate deadline
    IF NOW() > v_deadline THEN
        ROLLBACK;
        SET p_registration_id = NULL;
        SET p_status_code = 'ERR_DEADLINE_EXCEEDED';
        SET p_message = 'Registration closed: The deadline for this event has passed.';
        LEAVE proc_label;
    END IF;

    -- Step 5: Check capacity
    SELECT COUNT(*) INTO v_registered_count
    FROM registrations
    WHERE event_id = p_event_id AND status = 'confirmed';

    IF v_registered_count >= v_capacity THEN
        ROLLBACK;
        SET p_registration_id = NULL;
        SET p_status_code = 'ERR_CAPACITY_FULL';
        SET p_message = 'Registration closed: Event capacity limit has been reached.';
        LEAVE proc_label;
    END IF;

    -- Step 6: Insert registration record
    INSERT INTO registrations (event_id, student_id, registration_token, qr_code_url, status)
    VALUES (p_event_id, p_student_id, p_token, p_qr_url, 'confirmed');

    SET p_registration_id = LAST_INSERT_ID();

    -- Step 7: Initialize default NOT_MARKED attendance entry
    INSERT INTO attendance (registration_id, event_id, student_id, status, verification_method)
    VALUES (p_registration_id, p_event_id, p_student_id, 'NOT_MARKED', 'QR_SCAN');

    -- Success: Commit changes
    COMMIT;
    SET p_status_code = 'SUCCESS';
    SET p_message = 'Registration confirmed successfully.';
END proc_label$$

DROP PROCEDURE IF EXISTS sp_mark_event_attendance$$
CREATE PROCEDURE sp_mark_event_attendance(
    IN p_event_id INT,
    IN p_token VARCHAR(64),
    IN p_marked_by INT,
    IN p_method VARCHAR(20),
    OUT p_status_code VARCHAR(32),
    OUT p_student_name VARCHAR(120),
    OUT p_student_usn VARCHAR(20),
    OUT p_message VARCHAR(255)
)
proc_label: BEGIN
    DECLARE v_reg_id INT;
    DECLARE v_student_id INT;
    DECLARE v_current_status VARCHAR(20);
    DECLARE v_reg_status VARCHAR(20);
    DECLARE v_event_date DATE;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SET p_status_code = 'ERR_SQL_EXCEPTION';
        SET p_student_name = NULL;
        SET p_student_usn = NULL;
        SET p_message = 'Database error while recording attendance. Transaction rolled back.';
    END;

    START TRANSACTION;

    -- Strict Invariant: Attendance can ONLY be marked on the date of the event
    SELECT event_date INTO v_event_date
    FROM events
    WHERE id = p_event_id;

    IF v_event_date IS NULL THEN
        ROLLBACK;
        SET p_status_code = 'ERR_EVENT_NOT_FOUND';
        SET p_student_name = NULL;
        SET p_student_usn = NULL;
        SET p_message = 'Event record not found.';
        LEAVE proc_label;
    END IF;

    IF CURDATE() < v_event_date THEN
        ROLLBACK;
        SET p_status_code = 'ERR_DATE_EARLY';
        SET p_student_name = NULL;
        SET p_student_usn = NULL;
        SET p_message = CONCAT('Attendance cannot be marked before the event date (', DATE_FORMAT(v_event_date, '%d-%m-%Y'), '). Early check-in is not permitted.');
        LEAVE proc_label;
    END IF;

    IF CURDATE() > v_event_date THEN
        ROLLBACK;
        SET p_status_code = 'ERR_DATE_EXPIRED';
        SET p_student_name = NULL;
        SET p_student_usn = NULL;
        SET p_message = CONCAT('Attendance cannot be marked after the event date (', DATE_FORMAT(v_event_date, '%d-%m-%Y'), ') has passed.');
        LEAVE proc_label;
    END IF;

    -- Lookup registration by event and token
    SELECT r.id, r.student_id, r.status, u.full_name, s.usn
    INTO v_reg_id, v_student_id, v_reg_status, p_student_name, p_student_usn
    FROM registrations r
    JOIN students s ON r.student_id = s.id
    JOIN users u ON s.user_id = u.id
    WHERE r.event_id = p_event_id AND r.registration_token = p_token
    FOR UPDATE;

    IF v_reg_id IS NULL THEN
        ROLLBACK;
        SET p_status_code = 'ERR_INVALID_PASS';
        SET p_student_name = NULL;
        SET p_student_usn = NULL;
        SET p_message = 'Invalid pass: QR pass does not match any valid registration for this event.';
        LEAVE proc_label;
    END IF;

    IF v_reg_status != 'confirmed' THEN
        ROLLBACK;
        SET p_status_code = 'ERR_REGISTRATION_CANCELLED';
        SET p_message = 'Registration pass is inactive or cancelled.';
        LEAVE proc_label;
    END IF;

    -- Check current attendance status
    SELECT status INTO v_current_status
    FROM attendance
    WHERE registration_id = v_reg_id
    FOR UPDATE;

    IF v_current_status = 'PRESENT' THEN
        ROLLBACK;
        SET p_status_code = 'ERR_ALREADY_CHECKED_IN';
        SET p_message = CONCAT('Duplicate scan prevented: ', p_student_name, ' (', p_student_usn, ') is already marked PRESENT.');
        LEAVE proc_label;
    END IF;

    -- Update or Insert attendance record as PRESENT
    IF v_current_status IS NOT NULL THEN
        UPDATE attendance
        SET status = 'PRESENT',
            verification_method = IFNULL(p_method, 'QR_SCAN'),
            marked_at = NOW(),
            marked_by = p_marked_by
        WHERE registration_id = v_reg_id;
    ELSE
        INSERT INTO attendance (registration_id, event_id, student_id, status, verification_method, marked_at, marked_by)
        VALUES (v_reg_id, p_event_id, v_student_id, 'PRESENT', IFNULL(p_method, 'QR_SCAN'), NOW(), p_marked_by);
    END IF;

    COMMIT;
    SET p_status_code = 'SUCCESS';
    SET p_message = CONCAT('Attendance marked PRESENT for ', p_student_name, ' (', p_student_usn, ').');
END proc_label$$

DROP PROCEDURE IF EXISTS sp_generate_certificate_record$$
CREATE PROCEDURE sp_generate_certificate_record(
    IN p_registration_id INT,
    IN p_cert_number VARCHAR(64),
    IN p_file_path VARCHAR(255),
    IN p_hash VARCHAR(64),
    OUT p_certificate_id INT,
    OUT p_status_code VARCHAR(32),
    OUT p_message VARCHAR(255)
)
proc_label: BEGIN
    DECLARE v_event_id INT;
    DECLARE v_student_id INT;
    DECLARE v_att_status VARCHAR(20);
    DECLARE v_existing_cert_id INT;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SET p_certificate_id = NULL;
        SET p_status_code = 'ERR_SQL_EXCEPTION';
        SET p_message = 'Database error while generating certificate. Transaction rolled back.';
    END;

    START TRANSACTION;

    -- Check registration validity and fetch details
    SELECT r.event_id, r.student_id, IFNULL(a.status, 'NOT_MARKED')
    INTO v_event_id, v_student_id, v_att_status
    FROM registrations r
    LEFT JOIN attendance a ON r.id = a.registration_id
    WHERE r.id = p_registration_id
    FOR UPDATE;

    IF v_event_id IS NULL THEN
        ROLLBACK;
        SET p_certificate_id = NULL;
        SET p_status_code = 'ERR_REGISTRATION_NOT_FOUND';
        SET p_message = 'Registration record not found.';
        LEAVE proc_label;
    END IF;

    -- Verification Rule: Attendance MUST be PRESENT
    IF v_att_status != 'PRESENT' THEN
        ROLLBACK;
        SET p_certificate_id = NULL;
        SET p_status_code = 'ERR_ATTENDANCE_NOT_VERIFIED';
        SET p_message = 'Certificate ineligible: Attendance is not verified as PRESENT.';
        LEAVE proc_label;
    END IF;

    -- Prevent duplicate certificate
    SELECT id INTO v_existing_cert_id
    FROM certificates
    WHERE registration_id = p_registration_id;

    IF v_existing_cert_id IS NOT NULL THEN
        ROLLBACK;
        SET p_certificate_id = v_existing_cert_id;
        SET p_status_code = 'ERR_CERTIFICATE_ALREADY_EXISTS';
        SET p_message = 'Certificate already generated for this registration.';
        LEAVE proc_label;
    END IF;

    -- Insert Certificate record
    INSERT INTO certificates (registration_id, event_id, student_id, certificate_number, verification_hash, issue_date, pdf_file_path, download_count)
    VALUES (p_registration_id, v_event_id, v_student_id, p_cert_number, p_hash, CURDATE(), p_file_path, 0);

    SET p_certificate_id = LAST_INSERT_ID();

    COMMIT;
    SET p_status_code = 'SUCCESS';
    SET p_message = 'Certificate successfully registered in database.';
END proc_label$$

DELIMITER ;
