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
  pending:     'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
  responding:  'bg-blue-500/20 text-blue-400 border border-blue-500/30',
  in_progress: 'bg-orange-500/20 text-orange-400 border border-orange-500/30',
  completed:   'bg-green-500/20 text-green-400 border border-green-500/30',
  cancelled:   'bg-slate-500/20 text-slate-400 border border-slate-500/30',
};

// Inline style version — use this for dark mode safe badges
export const RESCUE_STATUS_STYLES: Record<string, React.CSSProperties> = {
  pending:     { backgroundColor: '#FFFBEB', color: '#92400E', border: '1px solid #FDE68A',  fontWeight: 600 },
  responding:  { backgroundColor: '#EFF6FF', color: '#1D4ED8', border: '1px solid #BFDBFE', fontWeight: 600 },
  in_progress: { backgroundColor: '#FFF7ED', color: '#9A3412', border: '1px solid #FED7AA', fontWeight: 600 },
  completed:   { backgroundColor: '#ECFDF5', color: '#065F46', border: '1px solid #A7F3D0', fontWeight: 600 },
  cancelled:   { backgroundColor: '#F8FAFC', color: '#475569', border: '1px solid #E2E8F0', fontWeight: 600 },
};

export const RESCUE_STATUS_STYLES_DARK: Record<string, React.CSSProperties> = {
  pending:     { backgroundColor: '#1C1500', color: '#FBBF24', border: '1px solid #2A1F00',  fontWeight: 600 },
  responding:  { backgroundColor: '#0F2040', color: '#60A5FA', border: '1px solid #1E2D45',  fontWeight: 600 },
  in_progress: { backgroundColor: '#1C0E00', color: '#FB923C', border: '1px solid #2A1500',  fontWeight: 600 },
  completed:   { backgroundColor: '#071A10', color: '#34D399', border: '1px solid #0D2E1A',  fontWeight: 600 },
  cancelled:   { backgroundColor: '#111827', color: '#64748B', border: '1px solid #1E2D45',  fontWeight: 600 },
};

export const getStatusStyle = (status: string, darkMode: boolean): React.CSSProperties =>
  darkMode ? (RESCUE_STATUS_STYLES_DARK[status] ?? {}) : (RESCUE_STATUS_STYLES[status] ?? {});

export const HOTLINES = [
  { name: 'MDRRMO Emergency Hotline', number: '(044) 940-0000', type: 'primary' },
  { name: 'Bureau of Fire Protection', number: '(044) 940-1111', type: 'fire' },
  { name: 'Philippine National Police', number: '(044) 940-2222', type: 'police' },
  { name: 'Rural Health Unit', number: '(044) 940-3333', type: 'medical' },
  { name: 'National Emergency Hotline', number: '911', type: 'national' },
  { name: 'Red Cross Nueva Ecija', number: '(044) 940-4444', type: 'redcross' },
];
