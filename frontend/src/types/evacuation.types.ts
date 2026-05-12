export type CenterStatus = 'open' | 'closing' | 'closed';

export interface EvacuationCenter {
  id: number;
  name: string;
  address: string;
  barangay: string | null;
  latitude: number;
  longitude: number;
  capacity: number;
  current_occupancy: number;
  contact_person: string | null;
  contact_number: string | null;
  status: CenterStatus;
  facilities: string[] | null;
  occupancy_percentage: number;
  created_at: string;
}
