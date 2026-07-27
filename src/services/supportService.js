// backend/src/services/supportService.js
import { SupportRequest } from '../models/SupportRequest.js';
import { Transaction } from '../models/Transaction.js';

export const calculateSupportStats = async () => {
  const pendingRequests = await SupportRequest.getAllActive();
  const attendedRequests = await SupportRequest.getAllAttended();
  
  const pendingAmount = pendingRequests.reduce(
    (sum, r) => sum + parseFloat(r.amount_requested || 0), 0
  );
  
  const attendedAmount = attendedRequests.reduce(
    (sum, r) => sum + parseFloat(r.amount_received || 0), 0
  );
  
  return {
    pending: {
      count: pendingRequests.length,
      amount: pendingAmount
    },
    attended: {
      count: attendedRequests.length,
      amount: attendedAmount
    },
    total: {
      count: pendingRequests.length + attendedRequests.length,
      amount: pendingAmount + attendedAmount
    }
  };
};

export const getSupportRequestWithTransactions = async (requestId) => {
  const request = await SupportRequest.findById(requestId);
  if (!request) return null;
  
  const transactions = await Transaction.findBySupportRequest(requestId);
  
  const transactionDetails = await Promise.all(
    transactions.map(async (t) => {
      const user = await supabase
        .from('users')
        .select('name, email')
        .eq('id', t.from_user_id)
        .single();
      
      return {
        ...t,
        from_user: user.data
      };
    })
  );
  
  return {
    ...request,
    transactions: transactionDetails
  };
};