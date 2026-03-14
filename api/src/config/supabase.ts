import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_KEY || '';

let client: any;
let isConfigured = false;

if (supabaseUrl && supabaseKey && supabaseKey !== 'your_supabase_service_key') {
  client = createClient(supabaseUrl, supabaseKey, {
    auth: { autoRefreshToken: true, persistSession: true },
    global: { headers: { 'x-application-name': 'jumeng-platform-api' } },
  });
  isConfigured = true;
} else {
  // Mock client for development/demo without Supabase
  console.log('[INFO] 使用演示模式 (Mock Supabase) - 请在 api/.env 中配置真实 Supabase 以启用完整功能');
  client = {
    from: (table: string) => ({
      select: () => ({
        eq: () => Promise.resolve({ data: [], error: null }),
        order: () => Promise.resolve({ data: [], error: null }),
        limit: () => Promise.resolve({ data: [], error: null }),
        insert: () => Promise.resolve({ data: null, error: null }),
        update: () => Promise.resolve({ data: null, error: null }),
        delete: () => Promise.resolve({ data: null, error: null }),
      }),
      insert: () => Promise.resolve({ data: null, error: null }),
      update: () => Promise.resolve({ data: null, error: null }),
      delete: () => Promise.resolve({ data: null, error: null }),
    }),
    auth: {
      getSession: () => Promise.resolve({ data: { session: null }, error: null }),
      signUp: () => Promise.resolve({ data: { user: null, session: null }, error: null }),
      signInWithPassword: () => Promise.resolve({ data: { user: null, session: null }, error: null }),
      signOut: () => Promise.resolve({ error: null }),
    },
    storage: {
      from: () => ({
        upload: () => Promise.resolve({ data: { path: '' }, error: null }),
        getPublicUrl: () => ({ data: { publicUrl: '' } }),
      }),
    },
  };
  isConfigured = false;
}

export const supabase = client;
export const supabaseConfigured = isConfigured;
export default supabase;
