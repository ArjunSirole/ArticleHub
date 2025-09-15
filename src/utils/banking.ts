// src/utils/banking.ts

export const BankingUtils = {
  // Mask account number - show only last 4 digits
  maskAccountNumber: (accountNumber: string): string => {
    if (!accountNumber || accountNumber.length < 4) {
      return accountNumber;
    }
    const lastFour = accountNumber.slice(-4);
    const maskedPart = '*'.repeat(Math.max(0, accountNumber.length - 4));
    return maskedPart + lastFour;
  },

  // Mask IFSC code - show only first 4 characters (bank code)
  maskIFSCCode: (ifscCode: string): string => {
    if (!ifscCode || ifscCode.length < 4) {
      return ifscCode;
    }
    const firstFour = ifscCode.slice(0, 4);
    const maskedPart = '*'.repeat(Math.max(0, ifscCode.length - 4));
    return firstFour + maskedPart;
  },

  // Account holder name and bank name should NEVER be masked
  // These are not sensitive information
  maskAccountHolderName: (name: string): string => {
    return name; // Always return the full name
  },

  maskBankName: (bankName: string): string => {
    return bankName; // Always return the full bank name
  },

  // Validate account number format
  validateAccountNumber: (accountNumber: string): boolean => {
    const cleanNumber = accountNumber.replace(/\s/g, '');
    return /^\d{9,18}$/.test(cleanNumber);
  },

  // Validate IFSC code format
  validateIFSCCode: (ifscCode: string): boolean => {
    return /^[A-Z]{4}[A-Z0-9]{7}$/.test(ifscCode.toUpperCase());
  },

  // Format account number with spaces for display
  formatAccountNumber: (accountNumber: string): string => {
    const cleanNumber = accountNumber.replace(/\s/g, '');
    return cleanNumber.replace(/(\d{4})/g, '$1 ').trim();
  }
};
