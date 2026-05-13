export interface Announcement {
  id: number;
  created_by: number;
  creator?: { full_name: string };
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  type: 'general' | 'weather_alert' | 'evacuation' | 'emergency' | 'all_clear';
  is_published: boolean;
  published_at: string | null;
  created_at: string;
}

export interface UserAlert {
  id: number;
  user_id: number;
  alert_type: 'rescue_assigned' | 'rescue_cancelled' | 'announcement' | 'evacuation_order' | 'weather_warning' | 'team_update';
  title: string;
  message: string;
  data: Record<string, unknown> | null;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
}

export interface LocationUpdate {
  latitude: number;
  longitude: number;
  accuracy?: number;
  speed?: number;
}

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface NavItem {
  href: string;
  label: string;
  icon?: React.ComponentType<{ size?: number }>;
}
