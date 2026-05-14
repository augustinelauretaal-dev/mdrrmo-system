export type UserRole = 'user' | 'admin' | 'rescue_team' | 'staff';

export interface User {
  id: number;
  role: UserRole;
  full_name: string;
  email: string;
  phone_number: string;
  address: string;
  barangay: string;
  profile_photo: string | null;
  profile_photo_url: string | null;
  latitude: number | null;
  longitude: number | null;
  is_active: boolean;
  location_sharing_enabled: boolean;
  last_location_update: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserProfile extends User {
  email_verified_at: string | null;
}
