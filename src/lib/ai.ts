import type {
  AIGrowthInsightResult,
  AIRefineResult,
  PerformanceReview,
} from '../types';

async function postAI<T>(payload: Record<string, unknown>): Promise<T> {
  const res = await fetch('/api/ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) {
    throw new Error(data.error || `AI request failed (${res.status})`);
  }

  return data as T;
}

export async function refineReviewWithAI(params: {
  employeeName: string;
  roleTitle: string;
  department: string;
  reviewMonth: string;
  outputQuality: number;
  attendance: number;
  teamwork: number;
  draftComment: string;
  recentReviews: PerformanceReview[];
}): Promise<AIRefineResult> {
  const compactHistory = params.recentReviews.slice(0, 3).map((r) => ({
    month: r.review_month,
    output_quality: r.output_quality,
    attendance: r.attendance,
    teamwork: r.teamwork,
    comment: r.comment,
  }));

  return postAI<AIRefineResult>({
    action: 'refine_review',
    ...params,
    recentReviews: compactHistory,
  });
}

export async function generateGrowthInsights(params: {
  employeeName: string;
  roleTitle: string;
  department: string;
  reviews: PerformanceReview[];
}): Promise<AIGrowthInsightResult> {
  const compactReviews = params.reviews.slice(0, 6).map((r) => ({
    month: r.review_month,
    output_quality: r.output_quality,
    attendance: r.attendance,
    teamwork: r.teamwork,
    overall_score: r.overall_score,
    comment: r.comment,
  }));

  return postAI<AIGrowthInsightResult>({
    action: 'growth_insights',
    ...params,
    reviews: compactReviews,
  });
}
