export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
  links: {
    first: string;
    last: string;
    prev: string | null;
    next: string | null;
  };
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}

export interface DashboardStats {
  total_citizens: number;
  total_requests: number;
  active_rescue_requests: number;
  online_users: number;
  evacuation_centers: number;
  rescue_teams: number;
  pending_requests: number;
  completed_today: number;
  available_teams: number;
}
