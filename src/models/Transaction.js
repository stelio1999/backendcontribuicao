// backend/src/models/Transaction.js
import supabase from '../config/supabase.js';

export const Transaction = {
  async create(data) {
    const { data: transaction, error } = await supabase
      .from('transactions')
      .insert([data])
      .select()
      .single();
    
    if (error) throw error;
    return transaction;
  },

  async findBySupportRequest(supportRequestId) {
    const { data, error } = await supabase
      .from('transactions')
      .select(`
        *,
        from_user:from_user_id(
          name,
          email
        ),
        support_request:support_request_id(
          reason,
          amount_requested
        )
      `)
      .eq('support_request_id', supportRequestId)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  async findByUser(userId) {
    const { data, error } = await supabase
      .from('transactions')
      .select(`
        *,
        support_request:support_request_id(
          reason,
          amount_requested
        )
      `)
      .eq('from_user_id', userId)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  async getTotalByUser(userId) {
    const { data, error } = await supabase
      .from('transactions')
      .select('amount')
      .eq('from_user_id', userId)
      .eq('type', 'support');
    
    if (error) throw error;
    return data.reduce((sum, item) => sum + parseFloat(item.amount), 0);
  },

  async getByDateRange(startDate, endDate) {
    const { data, error } = await supabase
      .from('transactions')
      .select(`
        *,
        from_user:from_user_id(
          name,
          email
        ),
        support_request:support_request_id(
          reason,
          users!inner(
            name,
            email
          )
        )
      `)
      .gte('created_at', startDate)
      .lte('created_at', endDate)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  }
};