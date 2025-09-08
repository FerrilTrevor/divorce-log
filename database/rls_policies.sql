-- Row Level Security (RLS) Policies for Divorce Log PWA
-- All policies scope data by family_id and respect role-based permissions

-- Helper function to get current user's family_id
CREATE OR REPLACE FUNCTION get_user_family_id()
RETURNS UUID AS $$
BEGIN
    RETURN (SELECT family_id FROM users WHERE id = auth.uid());
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to check if current user is admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN (SELECT role = 'admin' FROM users WHERE id = auth.uid());
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to check if current user is viewer_legal
CREATE OR REPLACE FUNCTION is_viewer_legal()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN (SELECT role = 'viewer_legal' FROM users WHERE id = auth.uid());
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Users table policies
CREATE POLICY "Users can view their own family members" ON users
    FOR SELECT USING (family_id = get_user_family_id());

CREATE POLICY "Admins can insert users in their family" ON users
    FOR INSERT WITH CHECK (is_admin() AND family_id = get_user_family_id());

CREATE POLICY "Admins can update users in their family" ON users
    FOR UPDATE USING (is_admin() AND family_id = get_user_family_id())
    WITH CHECK (is_admin() AND family_id = get_user_family_id());

CREATE POLICY "Admins can delete users in their family" ON users
    FOR DELETE USING (is_admin() AND family_id = get_user_family_id());

-- Theme table policies
CREATE POLICY "Users can view their family theme" ON theme
    FOR SELECT USING (family_id = get_user_family_id());

CREATE POLICY "Admins can insert theme for their family" ON theme
    FOR INSERT WITH CHECK (is_admin() AND family_id = get_user_family_id());

CREATE POLICY "Admins can update their family theme" ON theme
    FOR UPDATE USING (is_admin() AND family_id = get_user_family_id())
    WITH CHECK (is_admin() AND family_id = get_user_family_id());

CREATE POLICY "Admins can delete their family theme" ON theme
    FOR DELETE USING (is_admin() AND family_id = get_user_family_id());

-- Contacts table policies
CREATE POLICY "Users can view family contacts" ON contacts
    FOR SELECT USING (family_id = get_user_family_id());

CREATE POLICY "Admins can insert contacts" ON contacts
    FOR INSERT WITH CHECK (is_admin() AND family_id = get_user_family_id());

CREATE POLICY "Admins can update contacts" ON contacts
    FOR UPDATE USING (is_admin() AND family_id = get_user_family_id())
    WITH CHECK (is_admin() AND family_id = get_user_family_id());

CREATE POLICY "Admins can delete contacts" ON contacts
    FOR DELETE USING (is_admin() AND family_id = get_user_family_id());

-- Evidence table policies
CREATE POLICY "Users can view family evidence" ON evidence
    FOR SELECT USING (family_id = get_user_family_id());

CREATE POLICY "Admins can insert evidence" ON evidence
    FOR INSERT WITH CHECK (is_admin() AND family_id = get_user_family_id());

CREATE POLICY "Admins can update evidence" ON evidence
    FOR UPDATE USING (is_admin() AND family_id = get_user_family_id())
    WITH CHECK (is_admin() AND family_id = get_user_family_id());

CREATE POLICY "Admins can delete evidence" ON evidence
    FOR DELETE USING (is_admin() AND family_id = get_user_family_id());

-- Incidents table policies
CREATE POLICY "Users can view family incidents" ON incidents
    FOR SELECT USING (family_id = get_user_family_id());

CREATE POLICY "Admins can insert incidents" ON incidents
    FOR INSERT WITH CHECK (is_admin() AND family_id = get_user_family_id());

CREATE POLICY "Admins can update incidents" ON incidents
    FOR UPDATE USING (is_admin() AND family_id = get_user_family_id())
    WITH CHECK (is_admin() AND family_id = get_user_family_id());

CREATE POLICY "Admins can delete incidents" ON incidents
    FOR DELETE USING (is_admin() AND family_id = get_user_family_id());

-- Incident Evidence junction table policies
CREATE POLICY "Users can view family incident evidence" ON incident_evidence
    FOR SELECT USING (family_id = get_user_family_id());

CREATE POLICY "Admins can insert incident evidence" ON incident_evidence
    FOR INSERT WITH CHECK (is_admin() AND family_id = get_user_family_id());

CREATE POLICY "Admins can update incident evidence" ON incident_evidence
    FOR UPDATE USING (is_admin() AND family_id = get_user_family_id())
    WITH CHECK (is_admin() AND family_id = get_user_family_id());

CREATE POLICY "Admins can delete incident evidence" ON incident_evidence
    FOR DELETE USING (is_admin() AND family_id = get_user_family_id());

-- Messages table policies
CREATE POLICY "Users can view family messages" ON messages
    FOR SELECT USING (family_id = get_user_family_id());

CREATE POLICY "Admins can insert messages" ON messages
    FOR INSERT WITH CHECK (is_admin() AND family_id = get_user_family_id());

CREATE POLICY "Admins can update messages" ON messages
    FOR UPDATE USING (is_admin() AND family_id = get_user_family_id())
    WITH CHECK (is_admin() AND family_id = get_user_family_id());

CREATE POLICY "Admins can delete messages" ON messages
    FOR DELETE USING (is_admin() AND family_id = get_user_family_id());

-- Incident Messages junction table policies
CREATE POLICY "Users can view family incident messages" ON incident_messages
    FOR SELECT USING (family_id = get_user_family_id());

CREATE POLICY "Admins can insert incident messages" ON incident_messages
    FOR INSERT WITH CHECK (is_admin() AND family_id = get_user_family_id());

CREATE POLICY "Admins can update incident messages" ON incident_messages
    FOR UPDATE USING (is_admin() AND family_id = get_user_family_id())
    WITH CHECK (is_admin() AND family_id = get_user_family_id());

CREATE POLICY "Admins can delete incident messages" ON incident_messages
    FOR DELETE USING (is_admin() AND family_id = get_user_family_id());

-- Expenses table policies
CREATE POLICY "Users can view family expenses" ON expenses
    FOR SELECT USING (family_id = get_user_family_id());

CREATE POLICY "Admins can insert expenses" ON expenses
    FOR INSERT WITH CHECK (is_admin() AND family_id = get_user_family_id());

CREATE POLICY "Admins can update expenses" ON expenses
    FOR UPDATE USING (is_admin() AND family_id = get_user_family_id())
    WITH CHECK (is_admin() AND family_id = get_user_family_id());

CREATE POLICY "Admins can delete expenses" ON expenses
    FOR DELETE USING (is_admin() AND family_id = get_user_family_id());

-- Timeline table policies (read-only for all users)
CREATE POLICY "Users can view family timeline" ON timeline
    FOR SELECT USING (family_id = get_user_family_id());

-- Audit logs policies (read-only for admins only)
CREATE POLICY "Admins can view family audit logs" ON audit_logs
    FOR SELECT USING (is_admin() AND family_id = get_user_family_id());

-- Export history policies
CREATE POLICY "Users can view family export history" ON export_history
    FOR SELECT USING (family_id = get_user_family_id());

CREATE POLICY "Admins can insert export history" ON export_history
    FOR INSERT WITH CHECK (is_admin() AND family_id = get_user_family_id());

CREATE POLICY "Admins can update export history" ON export_history
    FOR UPDATE USING (is_admin() AND family_id = get_user_family_id())
    WITH CHECK (is_admin() AND family_id = get_user_family_id());

CREATE POLICY "Admins can delete export history" ON export_history
    FOR DELETE USING (is_admin() AND family_id = get_user_family_id());

-- Special policy for initial user creation (bypass RLS for first admin)
-- This allows the first user to be created without existing family_id
CREATE POLICY "Allow initial user creation" ON users
    FOR INSERT WITH CHECK (
        -- Allow if no users exist yet (first user)
        NOT EXISTS (SELECT 1 FROM users LIMIT 1)
        OR 
        -- Allow if user is admin and family_id matches
        (is_admin() AND family_id = get_user_family_id())
    );

-- Storage policies for Supabase Storage (evidence files)
-- These would be applied in the Supabase dashboard or via the management API

-- Policy for viewing files: users can view files in their family folder
-- Path pattern: {family_id}/*
-- SELECT policy: (storage.foldername(name))[1] = get_user_family_id()::text

-- Policy for uploading files: admins can upload to their family folder
-- Path pattern: {family_id}/*
-- INSERT policy: is_admin() AND (storage.foldername(name))[1] = get_user_family_id()::text

-- Policy for updating files: admins can update files in their family folder
-- Path pattern: {family_id}/*
-- UPDATE policy: is_admin() AND (storage.foldername(name))[1] = get_user_family_id()::text

-- Policy for deleting files: admins can delete files in their family folder
-- Path pattern: {family_id}/*
-- DELETE policy: is_admin() AND (storage.foldername(name))[1] = get_user_family_id()::text

