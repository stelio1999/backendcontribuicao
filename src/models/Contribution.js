// backend/src/models/Contribution.js
import supabase from '../config/supabase.js';

export const Contribution = {
  async create(data) {
    const { data: contribution, error } = await supabase
      .from('contributions')
      .insert([data])
      .select()
      .single();
    
    if (error) throw error;
    return contribution;
  },

  async findByUserId(userId) {
    const { data, error } = await supabase
      .from('contributions')
      .select(`
        *,
        deposits!deposit_id(
          method,
          reference,
          created_at
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  },

  async findByStatus(status) {
    const { data, error } = await supabase
      .from('contributions')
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
    const updates = { status };
    if (adminNotes) updates.admin_notes = adminNotes;
    
    const { data, error } = await supabase
      .from('contributions')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  },

  async getTotalByUser(userId) {
    const { data, error } = await supabase
      .from('contributions')
      .select('amount')
      .eq('user_id', userId)
      .eq('status', 'confirmed');
    
    if (error) throw error;
    return data.reduce((sum, item) => sum + parseFloat(item.amount), 0);
  },

  async getTotalsByStatus(userId) {
    const { data, error } = await supabase
      .from('contributions')
      .select('status, amount')
      .eq('user_id', userId);
    
    if (error) throw error;
    
    const totals = {
      pending: 0,
      confirmed: 0,
      cancelled: 0,
      total: 0
    };
    
    data.forEach(item => {
      const amount = parseFloat(item.amount);
      totals[item.status] = (totals[item.status] || 0) + amount;
      if (item.status === 'confirmed') {
        totals.total += amount;
      }
    });
    
    return totals;
  },


  async getContributorsCount() {

  const { count, error } = await supabase
    .from('users')
    .select('*', { count: 'exact', head: true })
    .eq('role', 'contributor');

  if(error) throw error;

  return count || 0;
},


async getTotalAvailable() {

  const { data, error } = await supabase
    .from('contributions')
    .select('amount')
    .eq('status', 'confirmed');

  if(error) throw error;


  const totalContributions = data.reduce(
    (sum,item)=>sum + Number(item.amount),
    0
  );


  const { data: spent, error: spentError } = await supabase
    .from('transactions')
    .select('amount');


  if(spentError) throw spentError;


  const totalSpent = spent.reduce(
    (sum,item)=>sum + Number(item.amount),
    0
  );


  return totalContributions - totalSpent;
}
};