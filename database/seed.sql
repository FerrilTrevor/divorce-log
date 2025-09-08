-- Seed script for Divorce Log PWA
-- This script creates initial data for testing and development

-- Generate a sample family_id for testing
-- In production, this would be generated when the first admin user signs up
DO $$
DECLARE
    sample_family_id UUID := '550e8400-e29b-41d4-a716-446655440000';
    admin_user_id UUID := '550e8400-e29b-41d4-a716-446655440001';
    viewer_user_id UUID := '550e8400-e29b-41d4-a716-446655440002';
    contact1_id UUID := uuid_generate_v4();
    contact2_id UUID := uuid_generate_v4();
    incident1_id UUID := uuid_generate_v4();
    incident2_id UUID := uuid_generate_v4();
    evidence1_id UUID := uuid_generate_v4();
    evidence2_id UUID := uuid_generate_v4();
    expense1_id UUID := uuid_generate_v4();
    expense2_id UUID := uuid_generate_v4();
    message1_id UUID := uuid_generate_v4();
    message2_id UUID := uuid_generate_v4();
BEGIN
    -- Insert sample users (these would normally be created via Supabase Auth)
    -- Note: In production, these records are created automatically when users sign up
    INSERT INTO users (id, family_id, role, email, full_name, created_at, is_active) VALUES
    (admin_user_id, sample_family_id, 'admin', 'admin@example.com', 'Admin User', NOW(), true),
    (viewer_user_id, sample_family_id, 'viewer_legal', 'viewer@example.com', 'Legal Viewer', NOW(), true);

    -- Insert default theme
    INSERT INTO theme (family_id, app_title, accent_color, font_heading, font_body, created_by) VALUES
    (sample_family_id, 'Divorce Log', '#3b82f6', 'Inter', 'Inter', admin_user_id);

    -- Insert sample contacts
    INSERT INTO contacts (id, family_id, name, phone_number, email, relationship, created_by) VALUES
    (contact1_id, sample_family_id, 'Ex-Spouse', '+1234567890', 'ex@example.com', 'Former Partner', admin_user_id),
    (contact2_id, sample_family_id, 'Attorney Smith', '+1987654321', 'attorney@lawfirm.com', 'Legal Counsel', admin_user_id);

    -- Insert sample evidence files
    INSERT INTO evidence (id, family_id, filename, original_filename, file_path, file_size, mime_type, sha256_hash, description, tags, uploaded_by) VALUES
    (evidence1_id, sample_family_id, 'evidence_001.pdf', 'court_document.pdf', 'evidence/evidence_001.pdf', 1024000, 'application/pdf', 'a1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef123456', 'Court filing document', ARRAY['court', 'filing'], admin_user_id),
    (evidence2_id, sample_family_id, 'evidence_002.jpg', 'photo_evidence.jpg', 'evidence/evidence_002.jpg', 512000, 'image/jpeg', 'b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef1234567a', 'Photo evidence of incident', ARRAY['photo', 'incident'], admin_user_id);

    -- Insert sample incidents
    INSERT INTO incidents (id, family_id, title, description, incident_date, location, severity, tags, is_court_relevant, created_by) VALUES
    (incident1_id, sample_family_id, 'Missed Pickup', 'Failed to pick up children at scheduled time without notice', '2024-01-15 15:00:00+00', 'School parking lot', 3, ARRAY['custody', 'violation'], true, admin_user_id),
    (incident2_id, sample_family_id, 'Inappropriate Communication', 'Sent hostile messages during child exchange', '2024-01-20 18:30:00+00', 'Text messages', 4, ARRAY['communication', 'hostile'], true, admin_user_id);

    -- Link evidence to incidents
    INSERT INTO incident_evidence (family_id, incident_id, evidence_id, notes, created_by) VALUES
    (sample_family_id, incident1_id, evidence1_id, 'Court document related to custody schedule', admin_user_id),
    (sample_family_id, incident2_id, evidence2_id, 'Screenshot of hostile messages', admin_user_id);

    -- Insert sample messages
    INSERT INTO messages (id, family_id, contact_id, phone_number, message_type, body_original, body_final, sent_at, tags, imported_by) VALUES
    (message1_id, sample_family_id, contact1_id, '+1234567890', 'incoming', 'I''m not bringing the kids today', 'I''m not bringing the kids today', '2024-01-15 14:45:00+00', ARRAY['custody', 'violation'], admin_user_id),
    (message2_id, sample_family_id, contact1_id, '+1234567890', 'outgoing', 'You need to follow the custody agreement', 'You need to follow the custody agreement', '2024-01-15 14:50:00+00', ARRAY['custody', 'response'], admin_user_id);

    -- Link messages to incidents
    INSERT INTO incident_messages (family_id, incident_id, message_id, notes, created_by) VALUES
    (sample_family_id, incident1_id, message1_id, 'Message indicating violation of custody schedule', admin_user_id),
    (sample_family_id, incident1_id, message2_id, 'Response reminding of custody agreement', admin_user_id);

    -- Insert sample expenses
    INSERT INTO expenses (id, family_id, description, amount, category, expense_date, receipt_evidence_id, is_court_relevant, tags, created_by) VALUES
    (expense1_id, sample_family_id, 'Attorney consultation', 350.00, 'Legal', '2024-01-10', evidence1_id, true, ARRAY['legal', 'consultation'], admin_user_id),
    (expense2_id, sample_family_id, 'Child therapy session', 120.00, 'Medical', '2024-01-18', NULL, true, ARRAY['medical', 'therapy'], admin_user_id);

    -- Insert sample export history
    INSERT INTO export_history (family_id, export_type, filename, parameters, record_count, created_by) VALUES
    (sample_family_id, 'court_packet', 'court_packet_2024_01.pdf', '{"start_date": "2024-01-01", "end_date": "2024-01-31"}', 15, admin_user_id);

    RAISE NOTICE 'Seed data inserted successfully for family_id: %', sample_family_id;
    RAISE NOTICE 'Admin user ID: %', admin_user_id;
    RAISE NOTICE 'Viewer user ID: %', viewer_user_id;
END $$;

