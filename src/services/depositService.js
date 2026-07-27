// backend/src/services/depositService.js
import { Deposit } from '../models/Deposit.js';

export const validateDepositMethod = (method) => {
  const validMethods = ['millennium_bim', 'm_pesa', 'e_mola'];
  return validMethods.includes(method);
};

export const getDepositMethodDisplay = (method) => {
  const methods = {
    'millennium_bim': 'Millennium BIM',
    'm_pesa': 'M-Pesa',
    'e_mola': 'E-Mola'
  };
  return methods[method] || method;
};

export const calculateDepositTotals = async () => {
  const pending = await Deposit.getTotalByStatus('pending');
  const confirmed = await Deposit.getTotalByStatus('confirmed');
  const cancelled = await Deposit.getTotalByStatus('cancelled');
  
  return {
    pending,
    confirmed,
    cancelled,
    total: pending + confirmed + cancelled
  };
};