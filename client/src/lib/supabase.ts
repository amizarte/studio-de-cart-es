import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabaseConfigured = Boolean(url && anonKey);
export const supabase = supabaseConfigured ? createClient(url!, anonKey!) : null;

export type CardProject = {
  id: string;
  name: string;
  data: Record<string, unknown>;
  public_slug: string | null;
  is_public: boolean;
  updated_at: string;
  created_at: string;
};
