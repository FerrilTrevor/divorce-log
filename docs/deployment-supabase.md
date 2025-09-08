# Supabase Deployment & Setup Guide

This guide provides instructions for setting up and deploying the Supabase backend for the Divorce Log PWA.

## 1. Create a Supabase Project

1.  **Sign up or log in** to your [Supabase account](https://supabase.com/).
2.  Click **New project** and choose your organization.
3.  **Name your project** (e.g., `divorce-log-pwa`).
4.  **Generate a secure database password** and save it in a safe place.
5.  **Choose the region** closest to your users for optimal performance.
6.  Click **Create project**.

## 2. Set Up the Database Schema

1.  Once your project is created, go to the **SQL Editor** from the left sidebar.
2.  Click **New query**.
3.  **Copy the entire content** of the `database/schema.sql` file from this repository.
4.  **Paste the SQL content** into the query editor.
5.  Click **Run** to create all the necessary tables and relationships.

## 3. Enable Row Level Security (RLS)

RLS is a critical security feature that ensures users can only access their own data.

1.  In the **SQL Editor**, create a new query.
2.  **Copy the entire content** of the `database/rls_policies.sql` file.
3.  **Paste the SQL content** into the query editor.
4.  Click **Run** to apply all the RLS policies to your tables.

## 4. Configure Authentication

1.  Go to **Authentication** from the left sidebar.
2.  Under **Configuration > Providers**, you can enable additional sign-in methods (e.g., Google, GitHub).
3.  Under **Configuration > Settings**, you can configure email templates, password requirements, and other authentication settings.

## 5. Set Up Storage

1.  Go to **Storage** from the left sidebar.
2.  Click **Create a new bucket**.
3.  **Name the bucket** `evidence`.
4.  **Set the bucket to be public** (we will use RLS policies to secure access).
5.  Click **Create bucket**.

## 6. Seed Initial Data (Optional)

If you want to start with some sample data for testing, you can run the seed script.

1.  In the **SQL Editor**, create a new query.
2.  **Copy the content** of the `database/seed.sql` file.
3.  **Paste the SQL content** into the query editor.
4.  Click **Run**.

## 7. Get API Keys

You will need these keys to connect your Next.js frontend to Supabase.

1.  Go to **Project Settings > API**.
2.  You will find the following:
    -   **Project URL**: Your Supabase project URL.
    -   **Project API Keys > anon (public)**: Your public anonymous key.
    -   **Project API Keys > service_role (secret)**: Your secret service role key.

    **Important**: Keep your `service_role` key secure and never expose it in the frontend code.

## 8. First-Run Setup

After deploying your Next.js application, the first user who signs up will automatically be assigned the **admin** role. This user can then invite other users and manage the application.

---

Your Supabase backend is now fully configured and ready to be used with the Divorce Log PWA.

