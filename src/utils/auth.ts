import { User } from '../types';

export const AuthUtils = {
  // Store user data and token
  setAuthData: (token: string, user: User): void => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  },

  // Get stored token
  getToken: (): string | null => {
    return localStorage.getItem('token');
  },

  // Get stored user
  getUser: (): User | null => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  // Check if user is authenticated
  isAuthenticated: (): boolean => {
    const token = AuthUtils.getToken();
    const user = AuthUtils.getUser();
    return !!(token && user);
  },

  // Check user role
  hasRole: (role: 'User' | 'Admin'): boolean => {
    const user = AuthUtils.getUser();
    return user?.role === role;
  },

  // Check if user is admin
  isAdmin: (): boolean => {
    return AuthUtils.hasRole('Admin');
  },

  // Check if user is regular user
  isUser: (): boolean => {
    return AuthUtils.hasRole('User');
  },

  // Check if user is a publisher
  isPublisher: (): boolean => {
    const user = AuthUtils.getUser();
    return user?.isPublisher === true;
  },

  // Clear auth data (logout)
  clearAuthData: (): void => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  // Hash password (you might want to use a proper hashing library)
  hashPassword: (password: string): string => {
    // Note: In a real application, password hashing should be done on the backend
    // This is just a placeholder. Consider using bcrypt.js for client-side hashing
    return btoa(password); // Base64 encoding as placeholder
  },

  // Validate password strength
  validatePassword: (password: string): { isValid: boolean; message: string } => {
    if (password.length < 8) {
      return { isValid: false, message: 'Password must be at least 8 characters long' };
    }

    if (!/(?=.*[a-z])/.test(password)) {
      return { isValid: false, message: 'Password must contain at least one lowercase letter' };
    }

    if (!/(?=.*[A-Z])/.test(password)) {
      return { isValid: false, message: 'Password must contain at least one uppercase letter' };
    }

    if (!/(?=.*\d)/.test(password)) {
      return { isValid: false, message: 'Password must contain at least one number' };
    }

    return { isValid: true, message: 'Password is valid' };
  },

  // Validate email format
  validateEmail: (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  // Validate phone number
  validatePhoneNumber: (phone: string): boolean => {
    const phoneRegex = /^\+?[\d\s-()]+$/;
    return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
  },
};
