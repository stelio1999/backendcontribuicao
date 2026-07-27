// backend/src/utils/constants.js
export const USER_ROLES = {
  CONTRIBUTOR: 'contributor',
  ADMIN: 'admin'
};

export const DEPOSIT_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled'
};

export const SUPPORT_STATUS = {
  PENDING: 'pending',
  ATTENDED: 'attended',
  CANCELLED: 'cancelled'
};

export const DEPOSIT_METHODS = {
  MILLENNIUM_BIM: 'millennium_bim',
  M_PESA: 'm_pesa',
  E_MOLA: 'e_mola'
};

export const SUPPORT_AMOUNTS = [3000, 4000, 5000];

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export const ALLOWED_FILE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/jpg',
  'application/pdf'
];

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100
};