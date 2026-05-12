export const MAP_CENTER: [number, number] = [15.5964, 120.8774];
export const MAP_ZOOM = 13;

export const BARANGAYS = [
  'Baloc',
  'Buasao',
  'Burgos',
  'Cabugao',
  'Casulucan',
  'Comitang',
  'Concepcion',
  'Dolores',
  'General Luna',
  'Hulo',
  'Mabini',
  'Malasin',
  'Malayantoc',
  'Mambarao',
  'Poblacion',
  'Malaya',
  'Pulong Buli',
  'Sagaba',
  'San Agustin',
  'San Fabian',
  'San Francisco',
  'San Pascual',
  'Santa Rita',
  'Santo Rosario',
];

export const EMERGENCY_TYPES = [
  { value: 'medical', label: 'Medical Emergency' },
  { value: 'fire', label: 'Fire' },
  { value: 'flood', label: 'Flood' },
  { value: 'landslide', label: 'Landslide' },
  { value: 'accident', label: 'Accident' },
  { value: 'missing_person', label: 'Missing Person' },
  { value: 'other', label: 'Other' },
];

export const RESCUE_STATUS_LABELS: Record<string, string> = {
  pending: 'Pending',
  responding: 'Responding',
  in_progress: 'In Progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export const RESCUE_STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  responding: 'bg-blue-100 text-blue-800',
  in_progress: 'bg-orange-100 text-orange-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-gray-100 text-gray-800',
};

export const HOTLINES = [
  { name: 'MDRRMO Emergency Hotline', number: '(044) 940-0000', type: 'primary' },
  { name: 'Bureau of Fire Protection', number: '(044) 940-1111', type: 'fire' },
  { name: 'Philippine National Police', number: '(044) 940-2222', type: 'police' },
  { name: 'Rural Health Unit', number: '(044) 940-3333', type: 'medical' },
  { name: 'National Emergency Hotline', number: '911', type: 'national' },
  { name: 'Red Cross Nueva Ecija', number: '(044) 940-4444', type: 'redcross' },
];
