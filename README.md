# Divorce Log PWA

**A private, secure, and mobile-first Progressive Web App (PWA) for managing divorce case documentation and communication.**

[![Build Status](https://img.shields.io/badge/build-passing-brightgreen)](https://github.com/your-username/divorce-log-pwa)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![PWA Ready](https://img.shields.io/badge/PWA-Ready-blueviolet)](https://web.dev/progressive-web-apps/)

---

## Table of Contents

- [Introduction](#introduction)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Configuration](#configuration)
- [Usage](#usage)
  - [Running the Application](#running-the-application)
  - [User Roles](#user-roles)
  - [First Run Setup](#first-run-setup)
- [Deployment](#deployment)
  - [Netlify Deployment](#netlify-deployment)
  - [Supabase Deployment](#supabase-deployment)
- [Security](#security)
- [Testing](#testing)
- [Contributing](#contributing)
- [License](#license)

---

## Introduction

The Divorce Log PWA is a comprehensive solution for individuals navigating the complexities of divorce. It provides a secure, private, and mobile-first platform to manage all aspects of your case, from documenting incidents and messages to tracking expenses and exporting court-ready documents.

This application is designed to be a single source of truth, helping you stay organized, prepared, and in control of your legal proceedings. With a focus on privacy and security, all data is scoped to your family and protected with Supabase Row Level Security (RLS).

## Features

- **Mobile-First PWA**: Installable on any device with offline functionality and a native app experience.
- **Role-Based Access Control**: Admin (full access) and Viewer (read-only) roles for secure collaboration with legal professionals.
- **Comprehensive Data Management**: Manage incidents, messages, expenses, contacts, and evidence in one place.
- **Secure File Handling**: EXIF data stripping, SHA-256 hashing, and signed URLs for all file uploads.
- **Message Import**: Import messages from CSV, XLSX, or TXT backups with automatic contact mapping.
- **BIFF Message Composer**: A helper for writing Brief, Informative, Friendly, and Firm messages.
- **Timeline Aggregation**: A chronological view of all case events with advanced filtering.
- **PDF & CSV Exports**: Generate court-ready PDF packets and CSV exports for incidents and expenses.
- **Customizable Theme**: Personalize the application with your own branding and color scheme.
- **Audit Logging**: A complete audit trail of all user actions for security and compliance.

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Backend**: Supabase (Auth, Postgres, Storage)
- **UI**: shadcn/ui, Tailwind CSS, Lucide Icons
- **State Management**: React Context API
- **Data Fetching**: Server Actions, SWR
- **PWA**: Service Worker, Manifest
- **Deployment**: Netlify, Supabase

## Getting Started

### Prerequisites

- Node.js (v18 or later)
- npm (v8 or later)
- Supabase account
- Netlify account

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/divorce-log-pwa.git
   cd divorce-log-pwa
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

### Configuration

1. **Create a Supabase project:**
   - Go to [Supabase](https://supabase.com/) and create a new project.
   - In your project, go to **Settings > API** and get your **Project URL** and **anon key**.

2. **Set up environment variables:**
   - Create a `.env.local` file in the root of the project.
   - Add the following variables:
     ```env
     NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
     SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
     ```

3. **Set up the database:**
   - Go to the **SQL Editor** in your Supabase project.
   - Run the `database/schema.sql` file to create the tables.
   - Run the `database/rls_policies.sql` file to enable Row Level Security.
   - Run the `database/seed.sql` file to seed the database with initial data.

## Usage

### Running the Application

- **Development:**
  ```bash
  npm run dev
  ```
  The application will be available at `http://localhost:3000`.

- **Production:**
  ```bash
  npm run build
  npm run start
  ```

### User Roles

- **Admin**: Full access to all features, including settings and user management.
- **Viewer (Legal)**: Read-only access to all data, ideal for legal professionals.

### First Run Setup

1. **Sign up as the first user.** This user will automatically be assigned the **admin** role.
2. **A new `family_id` will be created for you.** All subsequent users you invite will be associated with this `family_id`.
3. **Go to Settings > Users** to invite your legal representative or other viewers.

## Deployment

### Netlify Deployment

1. **Connect your GitHub repository to Netlify.**
2. **Configure the build settings:**
   - **Build command**: `npm run build`
   - **Publish directory**: `.next`
3. **Add your environment variables** in the Netlify UI.
4. **Deploy the site.**

### Supabase Deployment

Your Supabase project is already deployed. Ensure you have configured the production environment variables in your Netlify deployment.

## Security

- **Row Level Security (RLS)**: All data is scoped by `family_id` to ensure privacy.
- **Signed URLs**: All files are accessed via signed URLs with a short expiration time.
- **Audit Logging**: All user actions are logged for security and compliance.
- **No PII in Logs**: Personally Identifiable Information is not stored in application logs.
- **Security Headers**: The application uses modern security headers to protect against common attacks.

## Testing

- **Run the full test suite:**
  ```bash
  npm run test:all
  ```
- **Run individual tests:**
  - `npm run test` (functionality)
  - `npm run test:performance` (performance audit)
  - `npm run test:deployment` (deployment readiness)

## Contributing

Contributions are welcome! Please open an issue or submit a pull request.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
