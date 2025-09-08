-- Divorce Log PWA Database Schema
-- Designed for Supabase with Row Level Security (RLS)

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Custom types
CREATE TYPE user_role AS ENUM ('admin', 'viewer_legal');
CREATE TYPE message_type AS ENUM ('incoming', 'outgoing');
CREATE TYPE timeline_event_type AS ENUM ('incident', 'message', 'expense', 'evidence');
CREATE TYPE export_type AS ENUM ('court_packet', 'issue_packet', 'csv_incidents', 'csv_expenses');

-- Users table (extends Supabase auth.users)
CREATE TABLE users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    family_id UUID NOT NULL DEFAULT uuid_generate_v4(),
    role user_role NOT NULL DEFAULT 'viewer_legal',
    email TEXT NOT NULL,
    full_name TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    last_login_at TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT TRUE
);

-- Theme configuration table
CREATE TABLE theme (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    family_id UUID NOT NULL,
    app_title TEXT NOT NULL DEFAULT 'Divorce Log',
    accent_color TEXT NOT NULL DEFAULT '#3b82f6',
    header_image_path TEXT,
    app_icon_path TEXT,
    font_heading TEXT NOT NULL DEFAULT 'Inter',
    font_body TEXT NOT NULL DEFAULT 'Inter',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES users(id),
    UNIQUE(family_id)
);

-- Contacts table
CREATE TABLE contacts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    family_id UUID NOT NULL,
    name TEXT NOT NULL,
    phone_number TEXT,
    email TEXT,
    relationship TEXT,
    notes TEXT,
    is_blocked BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES users(id)
);

-- Evidence files table
CREATE TABLE evidence (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    family_id UUID NOT NULL,
    filename TEXT NOT NULL,
    original_filename TEXT NOT NULL,
    file_path TEXT NOT NULL,
    file_size BIGINT NOT NULL,
    mime_type TEXT NOT NULL,
    sha256_hash TEXT NOT NULL UNIQUE,
    metadata JSONB,
    description TEXT,
    tags TEXT[],
    is_exif_stripped BOOLEAN DEFAULT FALSE,
    uploaded_at TIMESTAMPTZ DEFAULT NOW(),
    uploaded_by UUID REFERENCES users(id)
);

-- Incidents table
CREATE TABLE incidents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    family_id UUID NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    incident_date TIMESTAMPTZ NOT NULL,
    location TEXT,
    severity INTEGER CHECK (severity >= 1 AND severity <= 5),
    tags TEXT[],
    is_court_relevant BOOLEAN DEFAULT FALSE,
    status TEXT DEFAULT 'open',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES users(id)
);

-- Junction table for incidents and evidence
CREATE TABLE incident_evidence (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    family_id UUID NOT NULL,
    incident_id UUID NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
    evidence_id UUID NOT NULL REFERENCES evidence(id) ON DELETE CASCADE,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES users(id),
    UNIQUE(incident_id, evidence_id)
);

-- Messages table
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    family_id UUID NOT NULL,
    contact_id UUID REFERENCES contacts(id),
    phone_number TEXT,
    message_type message_type NOT NULL,
    body_original TEXT NOT NULL,
    body_final TEXT NOT NULL,
    sent_at TIMESTAMPTZ NOT NULL,
    received_at TIMESTAMPTZ,
    thread_id TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    tags TEXT[],
    search_vector tsvector,
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    imported_by UUID REFERENCES users(id)
);

-- Junction table for incidents and messages
CREATE TABLE incident_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    family_id UUID NOT NULL,
    incident_id UUID NOT NULL REFERENCES incidents(id) ON DELETE CASCADE,
    message_id UUID NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES users(id),
    UNIQUE(incident_id, message_id)
);

-- Expenses table
CREATE TABLE expenses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    family_id UUID NOT NULL,
    description TEXT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    category TEXT NOT NULL,
    expense_date DATE NOT NULL,
    receipt_evidence_id UUID REFERENCES evidence(id),
    is_reimbursable BOOLEAN DEFAULT FALSE,
    is_court_relevant BOOLEAN DEFAULT FALSE,
    tags TEXT[],
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES users(id)
);

-- Timeline aggregation table (auto-populated)
CREATE TABLE timeline (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    family_id UUID NOT NULL,
    event_type timeline_event_type NOT NULL,
    event_id UUID NOT NULL,
    event_date TIMESTAMPTZ NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    tags TEXT[],
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Audit logs table
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    family_id UUID NOT NULL,
    user_id UUID REFERENCES users(id),
    action TEXT NOT NULL,
    table_name TEXT NOT NULL,
    record_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Export history table
CREATE TABLE export_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    family_id UUID NOT NULL,
    export_type export_type NOT NULL,
    filename TEXT NOT NULL,
    file_path TEXT,
    parameters JSONB,
    record_count INTEGER,
    file_size BIGINT,
    hash_manifest JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES users(id)
);

-- Indexes for performance
CREATE INDEX idx_users_family_id ON users(family_id);
CREATE INDEX idx_theme_family_id ON theme(family_id);
CREATE INDEX idx_contacts_family_id ON contacts(family_id);
CREATE INDEX idx_contacts_phone ON contacts(phone_number);
CREATE INDEX idx_evidence_family_id ON evidence(family_id);
CREATE INDEX idx_evidence_sha256 ON evidence(sha256_hash);
CREATE INDEX idx_evidence_tags ON evidence USING GIN(tags);
CREATE INDEX idx_incidents_family_id ON incidents(family_id);
CREATE INDEX idx_incidents_date ON incidents(incident_date);
CREATE INDEX idx_incidents_tags ON incidents USING GIN(tags);
CREATE INDEX idx_incident_evidence_family_id ON incident_evidence(family_id);
CREATE INDEX idx_incident_evidence_incident ON incident_evidence(incident_id);
CREATE INDEX idx_incident_evidence_evidence ON incident_evidence(evidence_id);
CREATE INDEX idx_messages_family_id ON messages(family_id);
CREATE INDEX idx_messages_contact ON messages(contact_id);
CREATE INDEX idx_messages_phone ON messages(phone_number);
CREATE INDEX idx_messages_sent_at ON messages(sent_at);
CREATE INDEX idx_messages_search ON messages USING GIN(search_vector);
CREATE INDEX idx_messages_tags ON messages USING GIN(tags);
CREATE INDEX idx_incident_messages_family_id ON incident_messages(family_id);
CREATE INDEX idx_incident_messages_incident ON incident_messages(incident_id);
CREATE INDEX idx_incident_messages_message ON incident_messages(message_id);
CREATE INDEX idx_expenses_family_id ON expenses(family_id);
CREATE INDEX idx_expenses_date ON expenses(expense_date);
CREATE INDEX idx_expenses_category ON expenses(category);
CREATE INDEX idx_expenses_tags ON expenses USING GIN(tags);
CREATE INDEX idx_timeline_family_id ON timeline(family_id);
CREATE INDEX idx_timeline_date ON timeline(event_date);
CREATE INDEX idx_timeline_type ON timeline(event_type);
CREATE INDEX idx_timeline_tags ON timeline USING GIN(tags);
CREATE INDEX idx_audit_logs_family_id ON audit_logs(family_id);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);
CREATE INDEX idx_export_history_family_id ON export_history(family_id);

-- Functions for search vector updates
CREATE OR REPLACE FUNCTION update_message_search_vector()
RETURNS TRIGGER AS $$
BEGIN
    NEW.search_vector := to_tsvector('english', COALESCE(NEW.body_final, ''));
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for message search vector
CREATE TRIGGER update_message_search_vector_trigger
    BEFORE INSERT OR UPDATE ON messages
    FOR EACH ROW
    EXECUTE FUNCTION update_message_search_vector();

-- Function to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at columns
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_theme_updated_at BEFORE UPDATE ON theme FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_incidents_updated_at BEFORE UPDATE ON incidents FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_expenses_updated_at BEFORE UPDATE ON expenses FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to populate timeline automatically
CREATE OR REPLACE FUNCTION populate_timeline()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_TABLE_NAME = 'incidents' THEN
        IF TG_OP = 'INSERT' THEN
            INSERT INTO timeline (family_id, event_type, event_id, event_date, title, description, tags)
            VALUES (NEW.family_id, 'incident', NEW.id, NEW.incident_date, NEW.title, NEW.description, NEW.tags);
        ELSIF TG_OP = 'UPDATE' THEN
            UPDATE timeline 
            SET event_date = NEW.incident_date, title = NEW.title, description = NEW.description, tags = NEW.tags
            WHERE event_type = 'incident' AND event_id = NEW.id;
        ELSIF TG_OP = 'DELETE' THEN
            DELETE FROM timeline WHERE event_type = 'incident' AND event_id = OLD.id;
            RETURN OLD;
        END IF;
    ELSIF TG_TABLE_NAME = 'messages' THEN
        IF TG_OP = 'INSERT' THEN
            INSERT INTO timeline (family_id, event_type, event_id, event_date, title, description, tags)
            VALUES (NEW.family_id, 'message', NEW.id, NEW.sent_at, 
                   CASE WHEN NEW.message_type = 'incoming' THEN 'Received message' ELSE 'Sent message' END,
                   LEFT(NEW.body_final, 100), NEW.tags);
        ELSIF TG_OP = 'UPDATE' THEN
            UPDATE timeline 
            SET event_date = NEW.sent_at, 
                title = CASE WHEN NEW.message_type = 'incoming' THEN 'Received message' ELSE 'Sent message' END,
                description = LEFT(NEW.body_final, 100), 
                tags = NEW.tags
            WHERE event_type = 'message' AND event_id = NEW.id;
        ELSIF TG_OP = 'DELETE' THEN
            DELETE FROM timeline WHERE event_type = 'message' AND event_id = OLD.id;
            RETURN OLD;
        END IF;
    ELSIF TG_TABLE_NAME = 'expenses' THEN
        IF TG_OP = 'INSERT' THEN
            INSERT INTO timeline (family_id, event_type, event_id, event_date, title, description, tags)
            VALUES (NEW.family_id, 'expense', NEW.id, NEW.expense_date::timestamptz, 
                   'Expense: ' || NEW.description, '$' || NEW.amount::text, NEW.tags);
        ELSIF TG_OP = 'UPDATE' THEN
            UPDATE timeline 
            SET event_date = NEW.expense_date::timestamptz,
                title = 'Expense: ' || NEW.description,
                description = '$' || NEW.amount::text,
                tags = NEW.tags
            WHERE event_type = 'expense' AND event_id = NEW.id;
        ELSIF TG_OP = 'DELETE' THEN
            DELETE FROM timeline WHERE event_type = 'expense' AND event_id = OLD.id;
            RETURN OLD;
        END IF;
    ELSIF TG_TABLE_NAME = 'evidence' THEN
        IF TG_OP = 'INSERT' THEN
            INSERT INTO timeline (family_id, event_type, event_id, event_date, title, description, tags)
            VALUES (NEW.family_id, 'evidence', NEW.id, NEW.uploaded_at, 
                   'Evidence uploaded: ' || NEW.original_filename, NEW.description, NEW.tags);
        ELSIF TG_OP = 'DELETE' THEN
            DELETE FROM timeline WHERE event_type = 'evidence' AND event_id = OLD.id;
            RETURN OLD;
        END IF;
    END IF;
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Triggers for timeline population
CREATE TRIGGER populate_timeline_incidents AFTER INSERT OR UPDATE OR DELETE ON incidents FOR EACH ROW EXECUTE FUNCTION populate_timeline();
CREATE TRIGGER populate_timeline_messages AFTER INSERT OR UPDATE OR DELETE ON messages FOR EACH ROW EXECUTE FUNCTION populate_timeline();
CREATE TRIGGER populate_timeline_expenses AFTER INSERT OR UPDATE OR DELETE ON expenses FOR EACH ROW EXECUTE FUNCTION populate_timeline();
CREATE TRIGGER populate_timeline_evidence AFTER INSERT OR DELETE ON evidence FOR EACH ROW EXECUTE FUNCTION populate_timeline();

-- Function for audit logging
CREATE OR REPLACE FUNCTION audit_trigger()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO audit_logs (family_id, user_id, action, table_name, record_id, new_values)
        VALUES (NEW.family_id, auth.uid(), 'INSERT', TG_TABLE_NAME, NEW.id, to_jsonb(NEW));
        RETURN NEW;
    ELSIF TG_OP = 'UPDATE' THEN
        INSERT INTO audit_logs (family_id, user_id, action, table_name, record_id, old_values, new_values)
        VALUES (NEW.family_id, auth.uid(), 'UPDATE', TG_TABLE_NAME, NEW.id, to_jsonb(OLD), to_jsonb(NEW));
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        INSERT INTO audit_logs (family_id, user_id, action, table_name, record_id, old_values)
        VALUES (OLD.family_id, auth.uid(), 'DELETE', TG_TABLE_NAME, OLD.id, to_jsonb(OLD));
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Audit triggers for all main tables
CREATE TRIGGER audit_users AFTER INSERT OR UPDATE OR DELETE ON users FOR EACH ROW EXECUTE FUNCTION audit_trigger();
CREATE TRIGGER audit_theme AFTER INSERT OR UPDATE OR DELETE ON theme FOR EACH ROW EXECUTE FUNCTION audit_trigger();
CREATE TRIGGER audit_contacts AFTER INSERT OR UPDATE OR DELETE ON contacts FOR EACH ROW EXECUTE FUNCTION audit_trigger();
CREATE TRIGGER audit_evidence AFTER INSERT OR UPDATE OR DELETE ON evidence FOR EACH ROW EXECUTE FUNCTION audit_trigger();
CREATE TRIGGER audit_incidents AFTER INSERT OR UPDATE OR DELETE ON incidents FOR EACH ROW EXECUTE FUNCTION audit_trigger();
CREATE TRIGGER audit_incident_evidence AFTER INSERT OR UPDATE OR DELETE ON incident_evidence FOR EACH ROW EXECUTE FUNCTION audit_trigger();
CREATE TRIGGER audit_messages AFTER INSERT OR UPDATE OR DELETE ON messages FOR EACH ROW EXECUTE FUNCTION audit_trigger();
CREATE TRIGGER audit_incident_messages AFTER INSERT OR UPDATE OR DELETE ON incident_messages FOR EACH ROW EXECUTE FUNCTION audit_trigger();
CREATE TRIGGER audit_expenses AFTER INSERT OR UPDATE OR DELETE ON expenses FOR EACH ROW EXECUTE FUNCTION audit_trigger();

-- Enable Row Level Security on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE theme ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE incident_evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE incident_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE timeline ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE export_history ENABLE ROW LEVEL SECURITY;

