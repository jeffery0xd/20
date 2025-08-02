// Re-export from the unified configuration
export { supabase, TABLES, APP_CONFIG } from '../config/supabase.js';

// Compatibility layer for existing ad data service
export const adDataService = {
  // Get all ad data entries
  async getAll() {
    const adService = await import('../services/supabaseUnified.js').then(m => m.adService);
    return adService.getAdData();
  },

  // Insert or update ad data entry
  async upsert(entry) {
    const adService = await import('../services/supabaseUnified.js').then(m => m.adService);
    // Transform the entry format
    const transformedEntry = {
      date: entry.date,
      advertiser: entry.staff,
      ad_spend: entry.adSpend,
      credit_card_amount: entry.creditCardOrders, 
      payment_info_count: entry.paymentInfoCount,
      credit_card_orders: entry.orderCount
    };
    return adService.addAdData(transformedEntry);
  },

  // Delete ad data entry
  async delete(id) {
    const adService = await import('../services/supabaseUnified.js').then(m => m.adService);
    return adService.deleteAdData(id);
  }
};

// Products service compatibility layer
export const productsService = {
  async clearAll() {
    const productService = await import('../services/supabaseUnified.js').then(m => m.productService);
    return productService.clearAll();
  },

  async insertMany(products) {
    const productService = await import('../services/supabaseUnified.js').then(m => m.productService);
    return productService.insertMany(products);
  },

  async getAll() {
    const productService = await import('../services/supabaseUnified.js').then(m => m.productService);
    return productService.getAll();
  }
};

// Generated images service compatibility layer  
export const generatedImagesService = {
  async save(imageData) {
    const imageService = await import('../services/supabaseUnified.js').then(m => m.imageService);
    return imageService.save(imageData);
  },

  async getAll() {
    const imageService = await import('../services/supabaseUnified.js').then(m => m.imageService);
    return imageService.getAll();
  },

  async clearAll() {
    const imageService = await import('../services/supabaseUnified.js').then(m => m.imageService);
    return imageService.clearAll();
  }
};