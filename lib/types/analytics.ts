export type Period = "1m" | "3m" | "1y" | "all" | "custom";

export interface AnalyticsSummary {
  total: number;
  by_status: Record<string, number>;
}

export interface TrendPoint {
  date: string;
  count: number;
}

export interface AnalyticsData {
  summary: AnalyticsSummary;
  trend: TrendPoint[];
}

export interface UserOption {
  id: string;
  name: string | null;
  role: string;
}
