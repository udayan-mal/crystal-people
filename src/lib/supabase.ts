import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { PerformanceReview, ReviewSubmission } from '../types';
import { FALLBACK_REVIEWS } from '../data/team';

function normalizeSupabaseUrl(raw?: string): string | undefined {
  if (!raw) return undefined;
  return raw
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/rest\/v1$/i, '');
}

const supabaseUrl = normalizeSupabaseUrl(
  import.meta.env.VITE_SUPABASE_URL as string | undefined
);
const supabaseAnonKey = (
  import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
)?.trim();

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('your-project-ref') &&
    !supabaseUrl.includes('YOUR_PROJECT_ID') &&
    !supabaseAnonKey.includes('your-supabase-anon-key') &&
    !supabaseAnonKey.includes('sb_publishable_YOUR_KEY')
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;

const LOCAL_STORAGE_KEY = 'crystal_people_demo_reviews_v1';

function readLocalReviews(): PerformanceReview[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(FALLBACK_REVIEWS));
      return FALLBACK_REVIEWS;
    }
    return JSON.parse(raw) as PerformanceReview[];
  } catch {
    return FALLBACK_REVIEWS;
  }
}

function writeLocalReviews(reviews: PerformanceReview[]) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(reviews));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export async function fetchAllReviews(): Promise<{
  reviews: PerformanceReview[];
  source: 'supabase' | 'demo';
}> {
  if (!supabase) {
    return { reviews: readLocalReviews(), source: 'demo' };
  }

  const { data, error } = await supabase
    .from('performance_reviews')
    .select('*')
    .order('review_month', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Supabase fetch failed: ${error.message}`);
  }

  return { reviews: (data ?? []) as PerformanceReview[], source: 'supabase' };
}

export async function fetchEmployeeReviews(employeeId: string): Promise<{
  reviews: PerformanceReview[];
  source: 'supabase' | 'demo';
}> {
  if (!supabase) {
    const local = readLocalReviews()
      .filter((r) => r.employee_id === employeeId)
      .sort((a, b) => b.review_month.localeCompare(a.review_month));
    return { reviews: local, source: 'demo' };
  }

  const { data, error } = await supabase
    .from('performance_reviews')
    .select('*')
    .eq('employee_id', employeeId)
    .order('review_month', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Supabase fetch failed: ${error.message}`);
  }

  return { reviews: (data ?? []) as PerformanceReview[], source: 'supabase' };
}

export async function submitMonthlyReview(
  payload: ReviewSubmission
): Promise<PerformanceReview> {
  const overall = Number(
    ((payload.output_quality + payload.attendance + payload.teamwork) / 3).toFixed(2)
  );

  if (!supabase) {
    const current = readLocalReviews();
    const existingIdx = current.findIndex(
      (r) =>
        r.employee_id === payload.employee_id &&
        r.review_month === payload.review_month
    );

    const record: PerformanceReview = {
      id: existingIdx >= 0 ? current[existingIdx].id : `demo-${Date.now()}`,
      ...payload,
      overall_score: overall,
      created_at: new Date().toISOString(),
    };

    const next =
      existingIdx >= 0
        ? current.map((r, i) => (i === existingIdx ? record : r))
        : [record, ...current];

    writeLocalReviews(next);
    return record;
  }

  const { data, error } = await supabase
    .from('performance_reviews')
    .upsert(
      {
        employee_id: payload.employee_id,
        employee_name: payload.employee_name,
        department: payload.department,
        role_title: payload.role_title,
        review_month: payload.review_month,
        output_quality: payload.output_quality,
        attendance: payload.attendance,
        teamwork: payload.teamwork,
        comment: payload.comment.trim(),
        manager_name: payload.manager_name,
      },
      { onConflict: 'employee_id,review_month' }
    )
    .select('*')
    .single();

  if (error) {
    throw new Error(`Supabase save failed: ${error.message}`);
  }

  return data as PerformanceReview;
}
