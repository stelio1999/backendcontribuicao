// backend/src/controllers/userController.js
import { User } from '../models/User.js';
import { Contribution } from '../models/Contribution.js';

export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    res.json(user);
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, avatar_url } = req.body;
    
    const user = await User.update(req.user.id, {
      name,
      phone,
      avatar_url
    });

    res.json({ message: 'Perfil atualizado com sucesso', user });
  } catch (error) {
    next(error);
  }
};

export const getUserDashboard = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    // Obter totais de contribuições
    const totals = await Contribution.getTotalsByStatus(userId);
    
    // Obter últimos necessitados
    const { data: recentNeeds } = await supabase
      .from('support_requests')
      .select(`
        *,
        users!user_id(
          name,
          avatar_url
        )
      `)
      .eq('is_active', true)
      .eq('status', 'pending')
      .order('created_at', { ascending: false })
      .limit(5);

    // Obter total de todos os contribuintes
    const { data: allContributions } = await supabase
      .from('contributions')
      .select('amount')
      .eq('status', 'confirmed');
    
    const totalAllContributions = allContributions.reduce(
      (sum, item) => sum + parseFloat(item.amount), 0
    );

    // Obter total gasto
    const { data: allTransactions } = await supabase
      .from('transactions')
      .select('amount');
    
    const totalSpent = allTransactions.reduce(
      (sum, item) => sum + parseFloat(item.amount), 0
    );

    res.json({
      user: req.user,
      stats: {
        ...totals,
        totalAllContributions,
        totalSpent,
        availableBalance: totalAllContributions - totalSpent
      },
      recentNeeds
    });
  } catch (error) {
    next(error);
  }
};

export const getAllUsers = async (req, res, next) => {
  try {
    const { role } = req.query;
    const users = await User.findAll({ role });
    res.json(users);
  } catch (error) {
    next(error);
  }
};

export const getUserWithBalances = async (req, res, next) => {
  try {
    const users = await User.getContributorsWithBalances();
    
    // Calcular saldo para cada usuário
    const usersWithBalance = users.map(user => {
      const contributions = user.contributions || [];
      const transactions = user.transactions_from || [];
      
      const totalContributed = contributions
        .filter(c => c.status === 'confirmed')
        .reduce((sum, c) => sum + parseFloat(c.amount), 0);
      
      const totalSpent = transactions
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);
      
      return {
        ...user,
        balance: totalContributed - totalSpent,
        totalContributed,
        totalSpent
      };
    });

    res.json(usersWithBalance);
  } catch (error) {
    next(error);
  }
};