export type UserRole = 'manager' | 'employee';

export interface Employee {
  id: string;
  name: string;
  email: string;
  department: string;
  roleTitle: string;
  avatarColor: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  title: string;
  department?: string;
}

export interface PerformanceReview {
  id: string;
  employee_id: string;
  employee_name: string;
  department: string;
  role_title: string;
  review_month: string; // YYYY-MM
  output_quality: number; // 1-5
  attendance: number; // 1-5
  teamwork: number; // 1-5
  overall_score: number;
  comment: string;
  manager_name: string;
  created_at: string;
}

export interface ReviewSubmission {
  employee_id: string;
  employee_name: string;
  department: string;
  role_title: string;
  review_month: string;
  output_quality: number;
  attendance: number;
  teamwork: number;
  comment: string;
  manager_name: string;
}

export interface AIRefineResult {
  refinedComment: string;
  alignmentWarning: string | null;
  coachingTip: string;
}

export interface AIGrowthInsightResult {
  summary: string;
  strengths: string[];
  focusArea: string;
  actionItems: string[];
}
