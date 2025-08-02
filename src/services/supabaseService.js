// Re-export from unified service for compatibility
export { accountRequestService as supabaseService } from './supabaseUnified.js';
export { accountRequestService } from './supabaseUnified.js';

// Legacy compatibility - all functionality moved to unified service
export default { accountRequestService };