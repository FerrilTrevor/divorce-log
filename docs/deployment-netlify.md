# Netlify Deployment Guide

This guide provides step-by-step instructions for deploying the Divorce Log PWA to Netlify.

## Prerequisites

- A Netlify account
- A GitHub account with the project repository
- Supabase project with all database setup complete

## 1. Connect to GitHub

1.  **Log in to Netlify** and go to your dashboard.
2.  Click **Add new site** and select **Import an existing project**.
3.  **Connect to your Git provider** (GitHub) and authorize Netlify.
4.  **Select the repository** for your Divorce Log PWA.

## 2. Configure Build Settings

Netlify will automatically detect that this is a Next.js project and configure most settings for you. However, you should verify the following:

-   **Branch to deploy**: `main` (or your primary branch)
-   **Base directory**: (leave blank)
-   **Build command**: `npm run build`
-   **Publish directory**: `.next`

## 3. Add Environment Variables

This is the most critical step for connecting your frontend to your Supabase backend.

1.  In the Netlify site settings, go to **Site configuration > Environment variables**.
2.  Click **Add a variable** and add the following:

    -   `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase project URL.
    -   `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Your Supabase anonymous key.
    -   `SUPABASE_SERVICE_ROLE_KEY`: Your Supabase service role key (this is a secret and should be treated with care).

    You can find these values in your Supabase project under **Settings > API**.

## 4. Deploy the Site

1.  Click the **Deploy site** button.
2.  Netlify will start the build process. You can monitor the progress in the **Deploys** tab.
3.  Once the build is complete, your site will be live at the URL provided by Netlify.

## 5. Custom Domain (Optional)

1.  Go to **Domain management** in your Netlify site settings.
2.  Click **Add a domain** and follow the instructions to configure your custom domain.

## 6. Post-Deployment Checks

-   **Verify functionality**: Test all features of the application, including login, data entry, and file uploads.
-   **Check environment variables**: Ensure that the application is connecting to your Supabase backend correctly.
-   **Test PWA features**: Verify that the application is installable and works offline.

---

By following these steps, you will have a fully functional, production-ready deployment of the Divorce Log PWA on Netlify.

