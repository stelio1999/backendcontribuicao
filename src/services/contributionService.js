// backend/src/services/contributionService.js
import { Contribution } from '../models/Contribution.js';
import { User } from '../models/User.js';
import supabase from '../config/supabase.js';

export const calculateUserBalance = async (userId) => {

  const totalContributed = Number(
    await Contribution.getTotalByUser(userId)
  ) || 0;


  const { data: transactions = [], error } = await supabase
    .from('transactions')
    .select('*')
    .eq('from_user_id', userId);


  console.log("USER ID:", userId);
  console.log("TRANSACTIONS:", transactions);
  console.log("TOTAL CONTRIBUIDO:", totalContributed);


  if(error){
    console.log("ERRO TRANSACTIONS:", error);
    throw error;
  }


  const totalSpent = transactions.reduce(
    (sum,item)=>sum + Number(item.amount || 0),
    0
  );


  console.log("TOTAL GASTO:", totalSpent);


  return {
    totalContributed,
    totalSpent,
    availableBalance:
      totalContributed - totalSpent
  };
};

export const getAllContributorsBalances = async () => {
  const contributors = await User.findAll({ role: 'contributor' });
  
  const balances = await Promise.all(
    contributors.map(async (contributor) => {
      const balance = await calculateUserBalance(contributor.id);
      return {
        ...contributor,
        balance
      };
    })
  );
  
  return balances.sort((a, b) => b.balance - a.balance);
};

