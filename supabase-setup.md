# Supabase Setup Instructions

## 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Note down your project URL and anon key from the project settings
3. Get your service role key from the project settings (keep this secure)

## 2. Database Setup

### Run Schema
1. Go to the SQL Editor in your Supabase dashboard
2. Copy and paste the contents of `database/schema.sql`
3. Run the script to create all tables, functions, and triggers

### Apply RLS Policies
1. In the SQL Editor, copy and paste the contents of `database/rls_policies.sql`
2. Run the script to apply all Row Level Security policies

### Seed Data (Optional)
1. For testing, you can run `database/seed.sql` to create sample data
2. This creates a test family with sample incidents, messages, and expenses

## 3. Storage Setup

### Create Storage Bucket
1. Go to Storage in your Supabase dashboard
2. Create a new bucket named `evidence`
3. Set the bucket to private (not public)

### Apply Storage Policies
Apply these policies in the Storage section:

**SELECT Policy (View Files):**
```sql
(storage.foldername(name))[1] = get_user_family_id()::text
```

**INSERT Policy (Upload Files):**
```sql
is_admin() AND (storage.foldername(name))[1] = get_user_family_id()::text
```

**UPDATE Policy (Update Files):**
```sql
is_admin() AND (storage.foldername(name))[1] = get_user_family_id()::text
```

**DELETE Policy (Delete Files):**
```sql
is_admin() AND (storage.foldername(name))[1] = get_user_family_id()::text
```

## 4. Authentication Setup

### Configure Auth Providers
1. Go to Authentication > Settings
2. Configure email authentication
3. Set up any additional providers if needed (Google, etc.)

### Auth Hooks (Optional)
You can set up database webhooks to automatically create user records when users sign up.

## 5. Environment Variables

Copy `.env.example` to `.env.local` and fill in your Supabase credentials:

```bash
cp .env.example .env.local
```

Update the following variables:
- `NEXT_PUBLIC_SUPABASE_URL`: Your project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Your anon key
- `SUPABASE_SERVICE_ROLE_KEY`: Your service role key

## 6. First Run Setup

When you first run the application:

1. The first user to sign up will automatically become an admin
2. They will be assigned a new `family_id`
3. All subsequent users must be invited by the admin
4. The admin can configure the theme and manage users

## Security Notes

- All data is scoped by `family_id` through RLS policies
- Only admins can create, update, or delete data
- Viewer_legal users have read-only access
- File uploads are restricted to the family's folder
- All actions are logged in the audit_logs table
- No PII is stored in log files

