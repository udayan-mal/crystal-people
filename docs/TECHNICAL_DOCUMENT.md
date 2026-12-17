# Crystal People (Lite) — One-Page Technical Document

## 1. Architecture Overview
Crystal People (Lite) is a lightweight internal performance check-in application designed for a 20-person team at Crystal Group.

- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS v4, with Recharts for trend/department visualizations and Lucide React for iconography.
- **Database**: Supabase (PostgreSQL) storing one row per monthly review in `public.performance_reviews` with `employee_id`, `employee_name`, `department`, `role_title`, `review_month` (`YYYY-MM`), `output_quality` (`1–5`), `attendance` (`1–5`), `teamwork` (`1–5`), a generated `overall_score`, written `comment`, `manager_name`, and `created_at` timestamp.
- **AI Layer**: Google Gemini (`gemini-3.5-flash-lite`) invoked via a Vercel Serverless Function (`/api/ai.ts`) in production so `GEMINI_API_KEY` never ships to the browser, with a Vite dev middleware (`/api/ai`) in local development.

```
[React + Vite UI] ---> [Supabase Postgres] (performance_reviews table)
       |
       +---> [/api/ai Serverless Function] ---> [Google Gemini 2.5 Flash]
```

## 2. Database Design & Integrity
- **Single-Table Simplicity**: One row per `(employee_id, review_month)` enforced by a PostgreSQL `UNIQUE` constraint and `CHECK (1..5)` bounds on all three score dimensions.
- **Upsert Semantics**: Re-submitting a review for the same employee and month updates the existing row cleanly rather than creating duplicates.
- **Prototype RLS**: Row-Level Security is enabled with prototype policies matching the passwordless hardcoded login requirement, ready to be tightened to `auth.uid()` claims when real authentication is added.

## 3. Core User Flows
1. **Simple Login**: Role-based entry (`Manager` or any of the `20` employees) without auth friction.
2. **Manager Dashboard**: Displays monthly completion progress (`X/20`), searchable 20-employee roster, 1–5 dimension scoring, AI Review Coach, and department averages.
3. **Employee Dashboard**: Displays personal KPI cards, multi-month score trajectory chart, AI Growth Insights, and a chronological feedback timeline.

---

## Short Note: Why We Used AI This Way & Future Improvements

### Why did we use AI the way we did?
Rather than adding a generic chatbot, we targeted two real bottlenecks in monthly performance check-ins:
1. **Manager Review Coach (Write-Time Quality)**: Managers often write vague 1-line comments or give scores that contradict their text (e.g., `2/5` in Attendance while writing only positive praise). Gemini turns rough manager bullet points into structured Situation-Behavior-Impact feedback and runs a **Score–Comment Alignment Check** before submission.
2. **Employee Growth Insights (Read-Time Synthesis)**: Employees benefit more from clear next steps than raw numbers. Gemini synthesizes an employee's multi-month scores and manager comments into concrete strengths, a primary focus area, and 2–3 actionable habits for the coming month.

### What would we improve with more time?
1. **Real Authentication & Strict RLS**: Replace hardcoded user switching with Supabase Auth (magic link / Google Workspace SSO) and enforce row-level policies so employees can only read their own rows and managers can only write for direct reports.
2. **Normalized `employees` & `cycles` Tables**: Move the 20-employee roster into a dedicated Supabase `employees` table with manager relationships and configurable review cycle deadlines/reminders.
3. **Automated Testing & Observability**: Add Playwright end-to-end tests for the manager submission and employee timeline flows, plus structured logging/rate-limiting on `/api/ai`.
