import { User } from './user.types';

export type EmergencyType =
  | 'medical'
  | 'fire'
  | 'flood'
  | 'landslide'
  | 'accident'
  | 'missing_person'
  | 'other';

export type RescueStatus =
  | 'pending'
  | 'responding'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export interface RescueTeam {
  id: number;
  team_name: string;
  team_type: 'fire' | 'medical' | 'search_rescue' | 'police';
  contact_person: string;
  contact_number: string;
  latitude: number | null;
  longitude: number | null;
  status: 'available' | 'on_duty' | 'offline';
  member_count: number;
  last_location_update: string | null;
  created_at: string;
  members?: (User & { pivot: { role: 'leader' | 'member' } })[];
}

export interface RescueRequest {
  id: number;
  user_id: number;
  user?: User;
  assigned_team_id: number | null;
  assigned_team?: RescueTeam;
  latitude: number;
  longitude: number;
  emergency_type: EmergencyType;
  status: RescueStatus;
  description: string | null;
  victim_count: number;
  contact_person: string | null;
  contact_number: string | null;
  responded_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateRescueRequestPayload {
  latitude: number;
  longitude: number;
  emergency_type: EmergencyType;
  description?: string;
  victim_count?: number;
  contact_person?: string;
  contact_number?: string;
}
