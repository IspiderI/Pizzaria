import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Supabase URL ou Anon Key não está definida nas variáveis de ambiente.');
  console.error('VITE_SUPABASE_URL:', supabaseUrl);
  console.error('VITE_SUPABASE_ANON_KEY:', supabaseAnonKey);
} else {
  console.log('Supabase client inicializado com URL:', supabaseUrl ? 'presente' : 'ausente');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);