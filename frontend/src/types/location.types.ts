export interface LocationUpdate {
  latitude: number;
  longitude: number;
  accuracy?: number;
  speed?: number;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface LocationLog {
  id: number;
  user_id: number;
  latitude: number;
  longitude: number;
  accuracy: number | null;
  speed: number | null;
  created_at: string;
}

export interface LiveMapData {
  citizens: Array<{
    id: number;
    full_name: string;
    latitude: number;
    longitude: number;
    barangay: string;
    last_location_update: string;
  }>;
  rescue_requests: Array<{
    id: number;
    latitude: number;
    longitude: number;
    emergency_type: string;
    status: string;
    created_at: string;
  }>;
  teams: Array<{
    id: number;
    team_name: string;
    latitude: number | null;
    longitude: number | null;
    status: string;
  }>;
  evacuation_centers: Array<{
    id: number;
    name: string;
    latitude: number;
    longitude: number;
    status: string;
    current_occupancy: number;
    capacity: number;
  }>;
}
