import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Listing = {
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  price_range: string;
  contact_info: string | null;
  website: string | null;
  image_url: string | null;
  tags: string[];
  featured: boolean;
  created_at: string;
  updated_at: string;
};

export type Advertisement = {
  id: string;
  company_name: string;
  ad_title: string;
  ad_description: string;
  ad_url: string;
  keywords: string[];
  budget: number;
  cost_per_click: number;
  is_active: boolean;
  impressions: number;
  clicks: number;
  start_date: string;
  end_date: string | null;
  created_at: string;
};
