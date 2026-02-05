import { createClient } from '@supabase/supabase-js';

// Get environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Validate environment variables
if (!supabaseUrl) {
  console.error('VITE_SUPABASE_URL is missing from environment variables');
  throw new Error(
    'Missing VITE_SUPABASE_URL. Please add it to your .env file.\n' +
    'Example: VITE_SUPABASE_URL=https://xxxxx.supabase.co'
  );
}

if (!supabaseAnonKey) {
  console.error('VITE_SUPABASE_ANON_KEY is missing from environment variables');
  throw new Error(
    'Missing VITE_SUPABASE_ANON_KEY. Please add it to your .env file.\n' +
    'Example: VITE_SUPABASE_ANON_KEY=eyJxxx...'
  );
}

// Create Supabase client with auth persistence
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true, // Persist auth session in localStorage
    autoRefreshToken: true, // Automatically refresh token before expiry
    detectSessionInUrl: true, // Detect auth redirects
    storage: window.localStorage, // Use localStorage for session persistence
    storageKey: 'skf-machine-monitor-auth', // Custom storage key
  },
  global: {
    headers: {
      'X-Client-Info': 'machine-monitoring-system',
    },
  },
});

// Log configuration (only in development)
if (import.meta.env.DEV) {
  console.log('Supabase client initialized');
  console.log('URL:', supabaseUrl);
  console.log('Auth persistence: enabled');
}

// Export helper to check connection
export const checkSupabaseConnection = async (): Promise<boolean> => {
  try {
    const { error } = await supabase.from('machine_status_logs').select('count', { count: 'exact', head: true });
    if (error) {
      console.error('Supabase connection check failed:', error);
      return false;
    }
    return true;
  } catch (error) {
    console.error('Failed to connect to Supabase:', error);
    return false;
  }
};