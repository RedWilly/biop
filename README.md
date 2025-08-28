# Bio.xyz - AI Agent Submission Flow

This repository contains the code for a simple AI Agent Submission Flow for Bio.xyz. The application is built using Next.js 15, TypeScript, TailwindCSS 4, and Supabase for database operations.

## 📋 Prerequisites

- [Bun](https://bun.sh/) installed on your system (or node)
- [Supabase](https://supabase.com/) account (free tier works)
- Node.js 18+ (for compatibility)

## 🔧 Setup Instructions

### 1. Clone and Install Dependencies

```bash
git clone https://github.com/RedWilly/biop.git
cd biop
bun install
```

### 2. Supabase Setup

1. Create a new project on [Supabase](https://supabase.com/)
2. Go to Settings > API to get your project URL and anon key
3. Copy the environment variables:

4. Create `.env.local` with your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Database Schema Setup

1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. copy the SQL script from `database/schema.sql`
3. and run on superbase SQL Editor

This will create the `agent_submissions` table with all necessary indexes.

### 4. Run the Development Server

```bash
bun dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.