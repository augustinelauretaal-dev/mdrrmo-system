export interface Highlight {
  id: number;
  title: string;
  category: 'highlight' | 'news' | 'event';
  description: string;
  content?: string | null;
  icon: string;
  color: string;
  image_url?: string | null;
  is_active: boolean;
  is_featured: boolean;
  sort_order: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  author?: { full_name: string } | null;
}
