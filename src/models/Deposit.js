// backend/src/models/Deposit.js
import supabase from '../config/supabase.js';

export const Deposit = {
  async create(data) {
    const { data: deposit, error } = await supabase
      .from('deposits')
      .insert([data])
      .select()
      .single();
    
    if (error) throw error;
    return deposit;
  },

  async findById(id) {
    const { data, error } = await supabase
      .from('deposits')
      .select(`
        *,
        users!user_id(
          name,
          email,
          phone
        )
      `)
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return data;
  },

  async findByUserId(userId) {
    const { data, error } = await supabase
      .from('deposits')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  async findByStatus(status) {
    const { data, error } = await supabase
      .from('deposits')
      .select(`
        *,
        users!user_id(
          name,
          email,
          phone
        )
      `)
      .eq('status', status)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  async updateStatus(id, status, adminNotes = null) {
    const updates = { 
      status,
      ...(status === 'confirmed' && { confirmed_at: new Date().toISOString() })
    };
    if (adminNotes) updates.admin_notes = adminNotes;
    
    const { data, error } = await supabase
      .from('deposits')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async getTotalByStatus(status) {
    const { data, error } = await supabase
      .from('deposits')
      .select('amount')
      .eq('status', status);
    
    if (error) throw error;
    return data.reduce((sum, item) => sum + parseFloat(item.amount), 0);
  },

  async getByDateRange(startDate, endDate, status = null) {
    let query = supabase
      .from('deposits')
      .select(`
        *,
        users!user_id(
          name,
          email
        )
      `)
      .gte('created_at', startDate)
      .lte('created_at', endDate);
    
    if (status) {
      query = query.eq('status', status);
    }
    
    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  }
};