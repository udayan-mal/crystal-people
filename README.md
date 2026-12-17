# Crystal People (Lite) — Monthly Performance Check-Ins

Internal monthly performance check-in prototype built for **Crystal Group** using **React + Vite**, **Tailwind CSS**, **Supabase**, **Google Gemini API**, **Recharts**, and **Lucide React**.

## Features

- **Simple Role-Based Login**: Instant sign-in as **Manager** (`Ananya Sen`) or any of the **20 Crystal Group Employees** (no password friction for prototype evaluation).
- **Manager Dashboard**:
  - Track monthly review completion across all 20 employees (`X / 20`).
  - Score employees `1–5` across **Output Quality**, **Attendance**, and **Teamwork** with live overall average calculation.
  - **AI Review Coach (Gemini 3.5 Flash-Lite)**: Turns rough bullet notes into balanced Situation-Behavior-Impact feedback, checks for score–comment mismatches, and suggests a 1-on-1 coaching tip.
  - Department average bar chart (Recharts) and recent review log.
- **Employee Dashboard**:
  - Personal KPI summary and 3-dimension breakdown.
  - Multi-month score trajectory chart (Recharts).
  - **AI Growth Insights (Gemini 3.5 Flash-Lite)**: Synthesizes score history and manager comments into strengths, next-month focus area, and concrete action items.
  - Chronological **Performance & Feedback Timeline** with exact timestamps.

## Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Supabase
1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** and run `supabase/schema.sql`.
3. Run `supabase/seed.sql` to populate realistic historical check-ins (Sept–Nov 2026) while leaving December 2026 open for fresh submissions.

### 3. Environment Variables
Copy `.env.example` to `.env.local` and fill in your keys:
```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_GEMINI_API_KEY=your-gemini-api-key
```

### 4. Run Locally
```bash
npm run dev
```

### 5. Deploy to Vercel
1. Push this repository to GitHub.
2. Import the repo in [vercel.com](https://vercel.com).
3. Add environment variables in Vercel Project Settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `GEMINI_API_KEY` (used securely server-side by `/api/ai.ts`)
4. Deploy.
