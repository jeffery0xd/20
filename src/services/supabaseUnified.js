import { supabase, TABLES, APP_CONFIG } from '../config/supabase.js';

// ========================
// Account Management Service
// ========================
export const accountService = {
  // Get all advertising accounts
  async getAccounts() {
    try {
      const { data, error } = await supabase
        .from(TABLES.ADVERTISING_ACCOUNTS)
        .select('*')
        .order('account_name');
      
      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching accounts:', error);
      return this.getLocalAccounts();
    }
  },

  // Create new account
  async createAccount(accountData) {
    try {
      const { data, error } = await supabase
        .from(TABLES.ADVERTISING_ACCOUNTS)
        .insert([accountData])
        .select();
      
      if (error) throw error;
      return data[0];
    } catch (error) {
      console.error('Error creating account:', error);
      return this.createLocalAccount(accountData);
    }
  },

  // Add new account
  async addAccount(accountData) {
    try {
      console.log('添加新账户:', accountData);
      const { data, error } = await supabase
        .from(TABLES.ADVERTISING_ACCOUNTS)
        .insert([{
          account_id: accountData.account_id,
          account_name: accountData.account_name,
          balance: accountData.balance || 0,
          created_at: accountData.created_at || new Date().toISOString()
        }])
        .select();
      
      if (error) {
        console.error('添加账户错误:', error);
        throw error;
      }
      
      console.log('添加账户成功:', data);
      return data[0];
    } catch (error) {
      console.error('Error adding account:', error);
      return this.createLocalAccount(accountData);
    }
  },

  // Update account balance
  async updateAccountBalance(accountId, newBalance) {
    try {
      console.log('更新账户余额:', { accountId, newBalance });
      const { data, error } = await supabase
        .from(TABLES.ADVERTISING_ACCOUNTS)
        .update({ 
          balance: newBalance, 
          updated_at: new Date().toISOString() 
        })
        .eq('account_id', accountId)
        .select();
      
      if (error) {
        console.error('更新余额错误:', error);
        throw error;
      }
      
      console.log('更新余额成功:', data);
      return data[0];
    } catch (error) {
      console.error('Error updating balance:', error);
      return this.updateLocalBalance(accountId, newBalance);
    }
  },

  // Local storage fallback methods
  getLocalAccounts() {
    const accounts = localStorage.getItem('advertising_accounts');
    return accounts ? JSON.parse(accounts) : [
      { account_name: '青账户', account_id: 'QING_001', balance: 0 },
      { account_name: '乔账户', account_id: 'QIAO_002', balance: 0 },
      { account_name: '白账户', account_id: 'BAI_003', balance: 0 },
      { account_name: '丁账户', account_id: 'DING_004', balance: 0 },
      { account_name: '妹账户', account_id: 'MEI_005', balance: 0 }
    ];
  },

  createLocalAccount(accountData) {
    const accounts = this.getLocalAccounts();
    const newAccount = {
      ...accountData,
      id: Date.now().toString(),
      created_at: new Date().toISOString()
    };
    accounts.push(newAccount);
    localStorage.setItem('advertising_accounts', JSON.stringify(accounts));
    return newAccount;
  },

  updateLocalBalance(accountId, balance) {
    const accounts = this.getLocalAccounts();
    const accountIndex = accounts.findIndex(acc => acc.account_id === accountId);
    if (accountIndex !== -1) {
      accounts[accountIndex].balance = balance;
      accounts[accountIndex].updated_at = new Date().toISOString();
      localStorage.setItem('advertising_accounts', JSON.stringify(accounts));
      return accounts[accountIndex];
    }
    return null;
  }
};

// ========================
// Advertising Data Service  
// ========================
export const adService = {
  // Add advertising data
  async addAdData(data) {
    console.log('尝试添加数据:', data);
    try {
      const dbData = {
        date: data.date,
        advertiser: data.advertiser,
        account_id: data.account_id || data.account_name || `${data.advertiser}_${Date.now()}`,
        spend_amount: parseFloat(data.ad_spend || 0),
        credit_card_amount: parseFloat(data.credit_card_amount || 0),
        payment_info_count: parseInt(data.payment_info_count || 0),
        credit_card_orders: parseInt(data.credit_card_orders || 0),
        usd_amount: parseFloat(data.ad_spend || 0),
        currency: 'USD'
      };
      
      console.log('转换后的数据库数据:', dbData);
      
      const { data: result, error } = await supabase
        .from(TABLES.ADVERTISING_DATA)
        .insert([dbData])
        .select();
      
      if (error) {
        console.error('Supabase 插入错误:', error);
        throw error;
      }
      
      console.log('Supabase 插入成功:', result);
      return result[0];
    } catch (error) {
      console.error('Error adding ad data:', error);
      throw error;
    }
  },

  // Get all advertising data
  async getAdData() {
    try {
      const { data, error } = await supabase
        .from(TABLES.ADVERTISING_DATA)
        .select('*')
        .order('date', { ascending: false });
      
      if (error) throw error;
      
      // Transform data fields to match frontend expectations
      const transformedData = (data || []).map(record => ({
        id: record.id,
        date: record.date,
        advertiser: record.advertiser,
        account_name: record.account_id,
        account_id: record.account_id,
        ad_spend: record.spend_amount || record.usd_amount || 0,
        credit_card_amount: record.credit_card_amount || 0,
        payment_info_count: record.payment_info_count || 0,
        credit_card_orders: record.credit_card_orders || 0,
        created_at: record.created_at
      }));
      
      return transformedData;
    } catch (error) {
      console.error('Error fetching ad data:', error);
      return [];
    }
  },

  // Get daily stats by advertiser
  async getDailyStatsByAdvertiser() {
    try {
      const { data, error } = await supabase
        .from(TABLES.ADVERTISING_DATA)
        .select('*')
        .order('date', { ascending: false });
      
      if (error) throw error;
      
      // Group by date and advertiser
      const statsMap = {};
      
      (data || []).forEach(record => {
        const key = `${record.date}_${record.advertiser}`;
        if (!statsMap[key]) {
          statsMap[key] = {
            date: record.date,
            advertiser: record.advertiser,
            ad_spend: 0,
            credit_card_amount: 0,
            payment_info_count: 0,
            credit_card_orders: 0,
            cost_per_payment_info: 0,
            cost_per_order: 0,
            records: []
          };
        }
        
        const stat = statsMap[key];
        stat.ad_spend += parseFloat(record.spend_amount || record.usd_amount || 0);
        stat.credit_card_amount += parseFloat(record.credit_card_amount || 0);
        stat.payment_info_count += parseInt(record.payment_info_count || 0);
        stat.credit_card_orders += parseInt(record.credit_card_orders || 0);
        stat.records.push(record);
      });
      
      // Calculate cost per action
      Object.values(statsMap).forEach(stat => {
        stat.cost_per_payment_info = stat.payment_info_count > 0 
          ? stat.ad_spend / stat.payment_info_count 
          : 0;
        stat.cost_per_order = stat.credit_card_orders > 0 
          ? stat.ad_spend / stat.credit_card_orders 
          : 0;
      });
      
      return Object.values(statsMap).sort((a, b) => new Date(b.date) - new Date(a.date));
    } catch (error) {
      console.error('Error fetching daily stats:', error);
      return [];
    }
  },

  // Delete advertising data
  async deleteAdData(id) {
    try {
      const { error } = await supabase
        .from(TABLES.ADVERTISING_DATA)
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      console.log('删除数据成功:', id);
      return true;
    } catch (error) {
      console.error('Error deleting ad data:', error);
      throw error;
    }
  }
};

// ========================
// Recharge Service
// ========================
export const rechargeService = {
  // Add recharge record
  async addRecharge(rechargeData) {
    try {
      console.log('添加充值记录:', rechargeData);
      
      const { data, error } = await supabase
        .from(TABLES.RECHARGE_RECORDS)
        .insert([rechargeData])
        .select();
      
      if (error) {
        console.error('插入充值记录错误:', error);
        throw error;
      }
      
      console.log('充值记录插入成功:', data);
      return data[0];
    } catch (error) {
      console.error('Error adding recharge:', error);
      throw error;
    }
  },

  // Get recharge records
  async getRechargeRecords() {
    try {
      const { data, error } = await supabase
        .from(TABLES.RECHARGE_RECORDS)
        .select('*')
        .order('recharge_date', { ascending: false });
      
      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching recharge records:', error);
      return [];
    }
  }
};

// ========================
// Account Request Service
// ========================
export const accountRequestService = {
  // Get all account requests
  async getAccountRequests() {
    console.log('Fetching account requests...');
    
    try {
      const { data, error } = await supabase
        .from(TABLES.ACCOUNT_REQUESTS)
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching account requests:', error);
        throw error;
      }

      console.log('Account requests fetched:', data?.length || 0);
      return data || [];
    } catch (error) {
      console.error('Error in getAccountRequests:', error);
      throw error;
    }
  },

  // Create new account request
  async createAccountRequest(requestData) {
    console.log('Creating account request:', requestData);
    
    try {
      const { data, error } = await supabase
        .from(TABLES.ACCOUNT_REQUESTS)
        .insert([{
          person_name: requestData.person_name,
          business_name: requestData.business_name,
          contact_info: requestData.contact_info,
          request_reason: requestData.request_reason,
          status: 'pending',
          created_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) {
        console.error('Error creating account request:', error);
        throw error;
      }

      console.log('Account request created:', data);
      return data;
    } catch (error) {
      console.error('Error in createAccountRequest:', error);
      throw error;
    }
  },

  // Update account request
  async updateAccountRequest(id, updates) {
    console.log('Updating account request:', { id, updates });
    
    try {
      const { data, error } = await supabase
        .from(TABLES.ACCOUNT_REQUESTS)
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select();

      if (error) {
        console.error('Error updating account request:', error);
        throw error;
      }

      console.log('Account request updated:', data);
      return data;
    } catch (error) {
      console.error('Error in updateAccountRequest:', error);
      throw error;
    }
  },

  // Delete account request
  async deleteAccountRequest(id) {
    console.log('Deleting account request:', id);
    
    try {
      const { data, error } = await supabase
        .from(TABLES.ACCOUNT_REQUESTS)
        .delete()
        .eq('id', id)
        .select();

      if (error) {
        console.error('Error deleting account request:', error);
        throw error;
      }

      console.log('Account request deleted:', data);
      return data;
    } catch (error) {
      console.error('Error in deleteAccountRequest:', error);
      throw error;
    }
  },

  // Approve account request
  async approveAccountRequest(id, approverNotes = '') {
    console.log('Approving account request:', id);
    
    try {
      const { data, error } = await supabase
        .from(TABLES.ACCOUNT_REQUESTS)
        .update({
          status: 'approved',
          approver_notes: approverNotes,
          approved_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select();

      if (error) {
        console.error('Error approving account request:', error);
        throw error;
      }

      console.log('Account request approved:', data);
      return data;
    } catch (error) {
      console.error('Error in approveAccountRequest:', error);
      throw error;
    }
  }
};

// ========================
// Product and Image Services
// ========================
export const productService = {
  // Clear all products
  async clearAll() {
    const { error } = await supabase
      .from(TABLES.PRODUCTS)
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000');
    
    if (error) throw error;
  },

  // Insert multiple products
  async insertMany(products) {
    const productsData = products.map(product => ({
      spu: product.spu,
      price: product.price,
      images: product.images || [],
      links: product.links || []
    }));

    const { data, error } = await supabase
      .from(TABLES.PRODUCTS)
      .insert(productsData)
      .select();
    
    if (error) throw error;
    return data;
  },

  // Get all products
  async getAll() {
    const { data, error } = await supabase
      .from(TABLES.PRODUCTS)
      .select('*')
      .order('created_at', { ascending: true });
    
    if (error) throw error;
    return data;
  }
};

export const imageService = {
  // Save generated image
  async save(imageData) {
    const { data, error } = await supabase
      .from(TABLES.GENERATED_IMAGES)
      .insert({
        filename: imageData.filename,
        image_data: imageData.url,
        image_type: imageData.type,
        products_used: imageData.products || []
      })
      .select();
    
    if (error) throw error;
    return data[0];
  },

  // Get all generated images
  async getAll() {
    const { data, error } = await supabase
      .from(TABLES.GENERATED_IMAGES)
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  // Delete all generated images
  async clearAll() {
    const { error } = await supabase
      .from(TABLES.GENERATED_IMAGES)
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000');
    
    if (error) throw error;
  }
};

// Export unified service
export default {
  accountService,
  adService,
  rechargeService,
  accountRequestService,
  productService,
  imageService
};
