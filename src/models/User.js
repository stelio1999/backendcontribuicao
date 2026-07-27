// backend/src/models/User.js
import supabase from '../config/supabase.js';

export const User = {
  async create(userData) {
    const { data, error } = await supabase
      .from('users')
      .insert([userData])
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async findByEmail(email) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  async findById(id) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return data;
  },

  async update(id, updates) {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async findAll(filters = {}) {
    let query = supabase.from('users').select('*');
    
    if (filters.role) {
      query = query.eq('role', filters.role);
    }
    
    const { data, error } = await query;
    if (error) throw error;
    return data;
  },

  async getContributorsWithBalances() {
    const { data, error } = await supabase
      .from('users')
      .select(`
        *,
        contributions:contributions!user_id(
          amount,
          status,
          created_at
        ),
        transactions_from:transactions!from_user_id(
          amount,
          created_at
        )
      `)
      .eq('role', 'contributor');
    
    if (error) throw error;
    return data;
  }
};