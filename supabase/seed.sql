-- Crystal People (Lite) — Seed Data (September–November 2026)
-- Leaves December 2026 mostly open so the Manager can submit fresh reviews during evaluation.

insert into public.performance_reviews (
  employee_id, employee_name, department, role_title, review_month,
  output_quality, attendance, teamwork, comment, manager_name, created_at
) values
  -- Aarav Mehta (emp-01)
  ('emp-01', 'Aarav Mehta', 'Engineering', 'Frontend Developer', '2026-09', 4, 5, 4,
   'Delivered the customer portal redesign ahead of schedule with clean component structure. Consistently punctual for daily standups.', 'Ananya Sen', '2026-09-30T11:30:00Z'),
  ('emp-01', 'Aarav Mehta', 'Engineering', 'Frontend Developer', '2026-10', 4, 4, 5,
   'Great collaboration with backend engineers on API error states. Proactive in reviewing PRs for junior teammates.', 'Ananya Sen', '2026-10-30T14:15:00Z'),
  ('emp-01', 'Aarav Mehta', 'Engineering', 'Frontend Developer', '2026-11', 5, 5, 5,
   'Standout month: reduced bundle size by 28% and mentored two interns through their first production release.', 'Ananya Sen', '2026-11-29T16:40:00Z'),

  -- Priya Nair (emp-02)
  ('emp-02', 'Priya Nair', 'Engineering', 'Backend Developer', '2026-09', 5, 4, 4,
   'Architected the webhook retry queue reliably. Would benefit from sharing architecture notes earlier in sprint planning.', 'Ananya Sen', '2026-09-30T12:00:00Z'),
  ('emp-02', 'Priya Nair', 'Engineering', 'Backend Developer', '2026-10', 5, 3, 4,
   'High-quality database migrations with zero downtime. Missed two morning syncs without prior notice; please flag absences earlier.', 'Ananya Sen', '2026-10-30T15:00:00Z'),
  ('emp-02', 'Priya Nair', 'Engineering', 'Backend Developer', '2026-11', 5, 5, 5,
   'Attendance bounced back completely and query optimization cut report latency in half. Excellent cross-team support.', 'Ananya Sen', '2026-11-29T17:10:00Z'),

  -- Rohan Das (emp-03)
  ('emp-03', 'Rohan Das', 'Design', 'UI/UX Designer', '2026-09', 4, 5, 5,
   'Created cohesive Figma tokens for the mobile app. Very receptive to engineering feasibility feedback.', 'Ananya Sen', '2026-09-29T10:20:00Z'),
  ('emp-03', 'Rohan Das', 'Design', 'UI/UX Designer', '2026-10', 4, 5, 4,
   'Solid usability testing sessions with 8 customers. Documentation of edge-case empty states can be more detailed.', 'Ananya Sen', '2026-10-31T10:45:00Z'),
  ('emp-03', 'Rohan Das', 'Design', 'UI/UX Designer', '2026-11', 5, 5, 5,
   'Shipped an accessible design system update and paired closely with frontend devs during QA polish.', 'Ananya Sen', '2026-11-30T09:50:00Z'),

  -- Sneha Kapoor (emp-04)
  ('emp-04', 'Sneha Kapoor', 'Product', 'Product Analyst', '2026-09', 3, 4, 4,
   'Good initial funnel dashboards. Insights need clearer executive takeaways before stakeholder meetings.', 'Ananya Sen', '2026-09-29T15:10:00Z'),
  ('emp-04', 'Sneha Kapoor', 'Product', 'Product Analyst', '2026-10', 4, 4, 4,
   'Much sharper cohort analysis this month. Helped PMs prioritize onboarding friction fixes.', 'Ananya Sen', '2026-10-30T13:25:00Z'),
  ('emp-04', 'Sneha Kapoor', 'Product', 'Product Analyst', '2026-11', 4, 5, 5,
   'Reliable partner across Product and Marketing. Delivered Q4 retention forecast right on time.', 'Ananya Sen', '2026-11-28T14:00:00Z'),

  -- Vikram Chatterjee (emp-05)
  ('emp-05', 'Vikram Chatterjee', 'Engineering', 'QA Engineer', '2026-10', 4, 5, 5,
   'Caught three critical regression bugs before release. Great attitude during crunch week.', 'Ananya Sen', '2026-10-30T11:00:00Z'),
  ('emp-05', 'Vikram Chatterjee', 'Engineering', 'QA Engineer', '2026-11', 5, 5, 4,
   'Automated 35 smoke tests in Playwright, cutting manual regression time from 6 hours to 40 minutes.', 'Ananya Sen', '2026-11-30T11:30:00Z'),

  -- Ishita Bose (emp-06)
  ('emp-06', 'Ishita Bose', 'Operations', 'People Ops Coordinator', '2026-10', 4, 5, 5,
   'Seamless onboarding for three new hires in Kolkata. Always approachable and well-organized.', 'Ananya Sen', '2026-10-29T16:00:00Z'),
  ('emp-06', 'Ishita Bose', 'Operations', 'People Ops Coordinator', '2026-11', 4, 5, 5,
   'Coordinated monthly pulse surveys with 100% completion rate. Consider automating reminder templates next.', 'Ananya Sen', '2026-11-29T12:15:00Z'),

  -- Kabir Sharma (emp-07)
  ('emp-07', 'Kabir Sharma', 'Engineering', 'Full Stack Developer', '2026-10', 3, 3, 4,
   'Solid feature delivery once started, though task estimation was off on two tickets and morning check-ins were inconsistent.', 'Ananya Sen', '2026-10-31T16:30:00Z'),
  ('emp-07', 'Kabir Sharma', 'Engineering', 'Full Stack Developer', '2026-11', 4, 4, 4,
   'Noticeable improvement in sprint predictability and daily attendance. Keep breaking large tickets into smaller PRs.', 'Ananya Sen', '2026-11-30T15:45:00Z'),

  -- Anjali Verma (emp-08)
  ('emp-08', 'Anjali Verma', 'Marketing', 'Content Strategist', '2026-11', 5, 5, 4,
   'Published four high-converting customer case studies. Strong research rigor and zero missed deadlines.', 'Ananya Sen', '2026-11-28T10:00:00Z'),

  -- Devansh Roy (emp-09)
  ('emp-09', 'Devansh Roy', 'Engineering', 'DevOps Engineer', '2026-11', 5, 4, 5,
   'Zero-downtime CI/CD upgrade and clear runbook documentation for the entire engineering team.', 'Ananya Sen', '2026-11-29T18:00:00Z'),

  -- Meera Iyer (emp-10)
  ('emp-10', 'Meera Iyer', 'Sales', 'Account Executive', '2026-11', 4, 5, 5,
   'Exceeded monthly demo target and shared objection-handling notes generously with new reps.', 'Ananya Sen', '2026-11-30T13:20:00Z')
on conflict (employee_id, review_month) do nothing;
