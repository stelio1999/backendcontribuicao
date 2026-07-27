// backend/src/utils/validators.js
export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const validatePhone = (phone) => {
  const re = /^[0-9]{9,12}$/;
  return re.test(phone);
};

export const validatePassword = (password) => {
  return password.length >= 6;
};

export const validateName = (name) => {
  return name && name.length >= 2;
};

export const validateAmount = (amount) => {
  const num = parseFloat(amount);
  return !isNaN(num) && num > 0;
};

export const validateMethod = (method) => {
  const validMethods = ['millennium_bim', 'm_pesa', 'e_mola'];
  return validMethods.includes(method);
};

export const validateStatus = (status) => {
  const validStatuses = ['pending', 'confirmed', 'cancelled'];
  return validStatuses.includes(status);
};

export const validateSupportAmount = (amount) => {
  const validAmounts = [3000, 4000, 5000];
  return validAmounts.includes(Number(amount));
};