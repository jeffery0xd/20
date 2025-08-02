import { createClient } from '@supabase/supabase-js';

// Supabase configuration from environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://pfkqocxbvnfebuhrjnxm.supabase.co';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBma3FvY3hidm5mZWJ1aHJqbnhtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTI0OTMwNjksImV4cCI6MjA2ODA2OTA2OX0.B-IoA9SkLH8tmj9xXObklN9PmDj1jnj9B9lpChDDgMM';

console.log('Supabase配置:', { url: supabaseUrl, hasKey: !!supabaseKey });

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
});

// App configuration
export const APP_CONFIG = {
  APP_ID_1: import.meta.env.VITE_APP_ID_1 || 'e87b41cfe355428b8146f8bae8184e10',
  APP_ID_2: import.meta.env.VITE_APP_ID_2 || '5c098b55fc88465db9b331c43b51ef43',
  DEV_MODE: import.meta.env.VITE_DEV_MODE === 'true'
};

// Table name helpers
export const getTableName = (tableName, appId = APP_CONFIG.APP_ID_1) => {
  return `app_${appId}_${tableName}`;
};

// Predefined table names
export const TABLES = {
  // App 1 tables (e87b41cf...)
  AD_DATA_ENTRIES: getTableName('ad_data_entries', APP_CONFIG.APP_ID_1),
  PRODUCTS: getTableName('products', APP_CONFIG.APP_ID_1),
  GENERATED_IMAGES: getTableName('generated_images', APP_CONFIG.APP_ID_1),
  
  // App 2 tables (5c098b55...)
  ACCOUNT_REQUESTS: getTableName('account_requests', APP_CONFIG.APP_ID_2),
  ADVERTISING_ACCOUNTS: getTableName('advertising_accounts', APP_CONFIG.APP_ID_2),
  ADVERTISING_DATA: getTableName('advertising_data', APP_CONFIG.APP_ID_2),
  RECHARGE_RECORDS: getTableName('recharge_records', APP_CONFIG.APP_ID_2),
  PERSONAL_NOTES: getTableName('personal_notes', APP_CONFIG.APP_ID_2)
};

// Database health check
export const checkDatabaseConnection = async () => {
  try {
    const { data, error } = await supabase
      .from(TABLES.ADVERTISING_DATA)
      .select('count')
      .limit(1);
    
    return { isHealthy: !error, error };
  } catch (error) {
    return { isHealthy: false, error };
  }
};

export default supabase;
