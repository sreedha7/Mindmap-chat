import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database table names
export const TABLES = {
  USERS: 'users',
  MIND_MAPS: 'mind_maps',
  UPLOADED_FILES: 'uploaded_files',
  CHAT_HISTORY: 'chat_history'
}

// Storage bucket names
export const STORAGE_BUCKETS = {
  FILES: 'uploaded-files'
} 