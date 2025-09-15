// src/config/api.config.ts
export const API_CONFIG = {
  BASE_URL: process.env.REACT_APP_API_BASE_URL || 'https://localhost:7105/api',
  TIMEOUT: 10000,
  RETRY_ATTEMPTS: 3,
};
