import type { AuthUser, Employee, PerformanceReview } from '../types';

export const MANAGER_USER: AuthUser = {
  id: 'mgr-01',
  name: 'Ananya Sen',
  email: 'ananya.sen@crystalgroup.in',
  role: 'manager',
  title: 'Engineering & People Manager',
  department: 'Leadership',
};

export const TEAM_EMPLOYEES: Employee[] = [
  { id: 'emp-01', name: 'Aarav Mehta', email: 'aarav.mehta@crystalgroup.in', department: 'Engineering', roleTitle: 'Frontend Developer', avatarColor: 'bg-indigo-600' },
  { id: 'emp-02', name: 'Priya Nair', email: 'priya.nair@crystalgroup.in', department: 'Engineering', roleTitle: 'Backend Developer', avatarColor: 'bg-emerald-600' },
  { id: 'emp-03', name: 'Rohan Das', email: 'rohan.das@crystalgroup.in', department: 'Design', roleTitle: 'UI/UX Designer', avatarColor: 'bg-violet-600' },
  { id: 'emp-04', name: 'Sneha Kapoor', email: 'sneha.kapoor@crystalgroup.in', department: 'Product', roleTitle: 'Product Analyst', avatarColor: 'bg-amber-600' },
  { id: 'emp-05', name: 'Vikram Chatterjee', email: 'vikram.c@crystalgroup.in', department: 'Engineering', roleTitle: 'QA Engineer', avatarColor: 'bg-cyan-600' },
  { id: 'emp-06', name: 'Ishita Bose', email: 'ishita.bose@crystalgroup.in', department: 'Operations', roleTitle: 'People Ops Coordinator', avatarColor: 'bg-rose-600' },
  { id: 'emp-07', name: 'Kabir Sharma', email: 'kabir.sharma@crystalgroup.in', department: 'Engineering', roleTitle: 'Full Stack Developer', avatarColor: 'bg-blue-600' },
  { id: 'emp-08', name: 'Anjali Verma', email: 'anjali.verma@crystalgroup.in', department: 'Marketing', roleTitle: 'Content Strategist', avatarColor: 'bg-fuchsia-600' },
  { id: 'emp-09', name: 'Devansh Roy', email: 'devansh.roy@crystalgroup.in', department: 'Engineering', roleTitle: 'DevOps Engineer', avatarColor: 'bg-teal-600' },
  { id: 'emp-10', name: 'Meera Iyer', email: 'meera.iyer@crystalgroup.in', department: 'Sales', roleTitle: 'Account Executive', avatarColor: 'bg-orange-600' },
  { id: 'emp-11', name: 'Siddharth Joshi', email: 'siddharth.j@crystalgroup.in', department: 'Engineering', roleTitle: 'Mobile Developer', avatarColor: 'bg-sky-600' },
  { id: 'emp-12', name: 'Neha Kulkarni', email: 'neha.k@crystalgroup.in', department: 'Design', roleTitle: 'Product Designer', avatarColor: 'bg-pink-600' },
  { id: 'emp-13', name: 'Arjun Mukherjee', email: 'arjun.m@crystalgroup.in', department: 'Product', roleTitle: 'Associate PM', avatarColor: 'bg-indigo-500' },
  { id: 'emp-14', name: 'Tanvi Deshmukh', email: 'tanvi.d@crystalgroup.in', department: 'Marketing', roleTitle: 'Growth Marketer', avatarColor: 'bg-emerald-500' },
  { id: 'emp-15', name: 'Karan Malhotra', email: 'karan.m@crystalgroup.in', department: 'Sales', roleTitle: 'Sales Operations', avatarColor: 'bg-violet-500' },
  { id: 'emp-16', name: 'Riya Banerjee', email: 'riya.b@crystalgroup.in', department: 'Operations', roleTitle: 'Finance Associate', avatarColor: 'bg-amber-500' },
  { id: 'emp-17', name: 'Nikhil Rao', email: 'nikhil.rao@crystalgroup.in', department: 'Engineering', roleTitle: 'Data Engineer', avatarColor: 'bg-cyan-500' },
  { id: 'emp-18', name: 'Pooja Menon', email: 'pooja.menon@crystalgroup.in', department: 'Operations', roleTitle: 'Office Coordinator', avatarColor: 'bg-rose-500' },
  { id: 'emp-19', name: 'Aditya Kulkarni', email: 'aditya.k@crystalgroup.in', department: 'Engineering', roleTitle: 'Junior Full Stack Dev', avatarColor: 'bg-blue-500' },
  { id: 'emp-20', name: 'Divya Krishnan', email: 'divya.k@crystalgroup.in', department: 'Product', roleTitle: 'UX Researcher', avatarColor: 'bg-teal-500' },
];

export function employeeToAuthUser(emp: Employee): AuthUser {
  return {
    id: emp.id,
    name: emp.name,
    email: emp.email,
    role: 'employee',
    title: emp.roleTitle,
    department: emp.department,
  };
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function formatMonthLabel(monthKey: string): string {
  const [year, month] = monthKey.split('-').map(Number);
  if (!year || !month) return monthKey;
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
}

export function getDefaultReviewMonth(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

export const SCORE_RUBRIC: Record<number, string> = {
  1: 'Needs Urgent Attention',
  2: 'Below Expectations',
  3: 'Meets Expectations',
  4: 'Exceeds Expectations',
  5: 'Exceptional',
};

// Local fallback seed used only when Supabase env vars are not yet configured
export const FALLBACK_REVIEWS: PerformanceReview[] = [
  {
    id: 'demo-1',
    employee_id: 'emp-01',
    employee_name: 'Aarav Mehta',
    department: 'Engineering',
    role_title: 'Frontend Developer',
    review_month: '2026-09',
    output_quality: 4,
    attendance: 5,
    teamwork: 4,
    overall_score: 4.33,
    comment: 'Delivered the customer portal redesign ahead of schedule with clean component structure. Consistently punctual for daily standups.',
    manager_name: 'Ananya Sen',
    created_at: '2026-09-30T11:30:00Z',
  },
  {
    id: 'demo-2',
    employee_id: 'emp-01',
    employee_name: 'Aarav Mehta',
    department: 'Engineering',
    role_title: 'Frontend Developer',
    review_month: '2026-10',
    output_quality: 4,
    attendance: 4,
    teamwork: 5,
    overall_score: 4.33,
    comment: 'Great collaboration with backend engineers on API error states. Proactive in reviewing PRs for junior teammates.',
    manager_name: 'Ananya Sen',
    created_at: '2026-10-30T14:15:00Z',
  },
  {
    id: 'demo-3',
    employee_id: 'emp-01',
    employee_name: 'Aarav Mehta',
    department: 'Engineering',
    role_title: 'Frontend Developer',
    review_month: '2026-11',
    output_quality: 5,
    attendance: 5,
    teamwork: 5,
    overall_score: 5.0,
    comment: 'Standout month: reduced bundle size by 28% and mentored two interns through their first production release.',
    manager_name: 'Ananya Sen',
    created_at: '2026-11-29T16:40:00Z',
  },
  {
    id: 'demo-4',
    employee_id: 'emp-02',
    employee_name: 'Priya Nair',
    department: 'Engineering',
    role_title: 'Backend Developer',
    review_month: '2026-10',
    output_quality: 5,
    attendance: 3,
    teamwork: 4,
    overall_score: 4.0,
    comment: 'High-quality database migrations with zero downtime. Missed two morning syncs without prior notice; please flag absences earlier.',
    manager_name: 'Ananya Sen',
    created_at: '2026-10-30T15:00:00Z',
  },
  {
    id: 'demo-5',
    employee_id: 'emp-02',
    employee_name: 'Priya Nair',
    department: 'Engineering',
    role_title: 'Backend Developer',
    review_month: '2026-11',
    output_quality: 5,
    attendance: 5,
    teamwork: 5,
    overall_score: 5.0,
    comment: 'Attendance bounced back completely and query optimization cut report latency in half. Excellent cross-team support.',
    manager_name: 'Ananya Sen',
    created_at: '2026-11-29T17:10:00Z',
  },
  {
    id: 'demo-6',
    employee_id: 'emp-07',
    employee_name: 'Kabir Sharma',
    department: 'Engineering',
    role_title: 'Full Stack Developer',
    review_month: '2026-10',
    output_quality: 3,
    attendance: 3,
    teamwork: 4,
    overall_score: 3.33,
    comment: 'Solid feature delivery once started, though task estimation was off on two tickets and morning check-ins were inconsistent.',
    manager_name: 'Ananya Sen',
    created_at: '2026-10-31T16:30:00Z',
  },
  {
    id: 'demo-7',
    employee_id: 'emp-07',
    employee_name: 'Kabir Sharma',
    department: 'Engineering',
    role_title: 'Full Stack Developer',
    review_month: '2026-11',
    output_quality: 4,
    attendance: 4,
    teamwork: 4,
    overall_score: 4.0,
    comment: 'Noticeable improvement in sprint predictability and daily attendance. Keep breaking large tickets into smaller PRs.',
    manager_name: 'Ananya Sen',
    created_at: '2026-11-30T15:45:00Z',
  },
];
