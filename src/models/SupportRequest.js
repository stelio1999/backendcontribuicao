// backend/src/models/SupportRequest.js
import supabase from '../config/supabase.js';

export const SupportRequest = {
  async create(data) {
    const { data: request, error } = await supabase
      .from('support_requests')
      .insert([data])
      .select()
      .single();
    
    if (error) throw error;
    return request;
  },

  async findById(id) {
    const { data, error } = await supabase
      .from('support_requests')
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

  async findByStatus(status) {
    const { data, error } = await supabase
      .from('support_requests')
      .select(`
        *,
        users!user_id(
          name,
          email,
          phone,
          avatar_url
        )
      `)
      .eq('status', status)
      .eq('is_active', true)
      .order('created_at', { ascending: true });
    
    if (error) throw error;
    return data;
  },

  async findByUser(userId) {
    const { data, error } = await supabase
      .from('support_requests')
      .select(`
        *,
        users!user_id(
          name,
          email,
          phone
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  async update(id, updates) {
    const { data, error } = await supabase
      .from('support_requests')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async getAllActive() {
    const { data, error } = await supabase
      .from('support_requests')
      .select(`
        *,
        users!user_id(
          name,
          email,
          phone,
          avatar_url
        )
      `)
      .eq('is_active', true)
      .eq('status', 'pending')
      .order('created_at', { ascending: true });
    
    if (error) throw error;
    return data;
  },

  async getAllAttended() {
    const { data, error } = await supabase
      .from('support_requests')
      .select(`
        *,
        users!user_id(
          name,
          email,
          phone,
          avatar_url
        )
      `)
      .eq('is_active', false)
      .eq('status', 'attended')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  async getTotalPendingAmount() {
    const { data, error } = await supabase
      .from('support_requests')
      .select('amount_requested')
      .eq('is_active', true)
      .eq('status', 'pending');
    
    if (error) throw error;
    return data.reduce((sum, item) => sum + parseFloat(item.amount_requested || 0), 0);
  },

  async findAll(filters = {}) {
  let query = supabase.from('users').select('*');

  if (filters.role) {
    query = query.eq('role', filters.role);
  }

  const { data, error } = await query;

  if (error) throw error;

  return data;
}
};