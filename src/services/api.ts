// // import axios, { AxiosResponse } from 'axios';
// // import { 
// //   SignUpRequest, 
// //   LoginRequest, 
// //   LoginResponse, 
// //   User, 
// //   UpdateUserRequest,
// //   ApiResponse 
// // } from '../types';

// // const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3001/api';

// // const api = axios.create({
// //   baseURL: API_BASE_URL,
// //   headers: {
// //     'Content-Type': 'application/json',
// //   },
// // });

// // // Request interceptor to add auth token
// // api.interceptors.request.use(
// //   (config) => {
// //     const token = localStorage.getItem('token');
// //     if (token) {
// //       config.headers.Authorization = `Bearer ${token}`;
// //     }
// //     return config;
// //   },
// //   (error) => {
// //     return Promise.reject(error);
// //   }
// // );

// // // Response interceptor for error handling
// // api.interceptors.response.use(
// //   (response) => response,
// //   (error) => {
// //     if (error.response?.status === 401) {
// //       localStorage.removeItem('token');
// //       localStorage.removeItem('user');
// //       window.location.href = '/login';
// //     }
// //     return Promise.reject(error);
// //   }
// // );

// // // User API endpoints
// // export const userAPI = {
// //   // User Sign up - POST
// //   signUp: async (userData: SignUpRequest): Promise<AxiosResponse<ApiResponse<LoginResponse>>> => {
// //     return api.post('/users/signup', userData);
// //   },

// //   // User Login - POST
// //   login: async (credentials: LoginRequest): Promise<AxiosResponse<ApiResponse<LoginResponse>>> => {
// //     return api.post('/users/login', credentials);
// //   },

// //   // User By Id - GET
// //   getUserById: async (userId: number): Promise<AxiosResponse<ApiResponse<User>>> => {
// //     return api.get(`/users/${userId}`);
// //   },

// //   // Users List - GET
// //   getUsersList: async (): Promise<AxiosResponse<ApiResponse<User[]>>> => {
// //     return api.get('/users');
// //   },

// //   // Update User - PUT
// //   updateUser: async (userData: UpdateUserRequest): Promise<AxiosResponse<ApiResponse<User>>> => {
// //     return api.put('/users', userData);
// //   },

// //   // Delete User - DELETE
// //   deleteUser: async (userId: number): Promise<AxiosResponse<ApiResponse<any>>> => {
// //     return api.delete(`/users/${userId}`);
// //   },
// // };

// // // Article API endpoints (to be implemented when backend provides these)
// // export const articleAPI = {
// //   getAllArticles: async (): Promise<AxiosResponse<ApiResponse<any[]>>> => {
// //     return api.get('/articles');
// //   },

// //   getArticleById: async (articleId: number): Promise<AxiosResponse<ApiResponse<any>>> => {
// //     return api.get(`/articles/${articleId}`);
// //   },

// //   createArticle: async (articleData: any): Promise<AxiosResponse<ApiResponse<any>>> => {
// //     return api.post('/articles', articleData);
// //   },

// //   updateArticle: async (articleId: number, articleData: any): Promise<AxiosResponse<ApiResponse<any>>> => {
// //     return api.put(`/articles/${articleId}`, articleData);
// //   },

// //   deleteArticle: async (articleId: number): Promise<AxiosResponse<ApiResponse<any>>> => {
// //     return api.delete(`/articles/${articleId}`);
// //   },

// //   purchaseArticle: async (articleId: number): Promise<AxiosResponse<ApiResponse<any>>> => {
// //     return api.post(`/articles/${articleId}/purchase`);
// //   },

// //   getUserPurchases: async (): Promise<AxiosResponse<ApiResponse<any[]>>> => {
// //     return api.get('/purchases');
// //   },
// // };

// // export default api;

// // src/services/api.ts
// import {
//   SignUpRequest,
//   LoginRequest,
//   LoginResponse,
//   User,
//   UpdateUserRequest,
//   ApiResponse,
//   Article,
//   Purchase,
//   CreateArticleRequest,
//   UserLibrary  // Add this import
// } from '../types';

// // Storage keys for localStorage - Updated with all new keys
// const STORAGE_KEYS = {
//   USERS: 'articlehub_users',
//   ARTICLES: 'articlehub_articles',
//   PURCHASES: 'articlehub_purchases',
//   LIBRARY: 'articlehub_library',
//   INTERACTIONS: 'articlehub_interactions',
//   WISHLIST: 'articlehub_wishlist',
//   USER_COUNTER: 'articlehub_user_counter',
//   ARTICLE_COUNTER: 'articlehub_article_counter',
//   PURCHASE_COUNTER: 'articlehub_purchase_counter',
//   LIBRARY_COUNTER: 'articlehub_library_counter',
//   INTERACTION_COUNTER: 'articlehub_interaction_counter',
//   WISHLIST_COUNTER: 'articlehub_wishlist_counter'
// };

// // Helper functions for localStorage operations
// const storage = {
//   get: <T>(key: string): T[] => {
//     try {
//       const data = localStorage.getItem(key);
//       return data ? JSON.parse(data) : [];
//     } catch (error) {
//       console.error('Error reading from localStorage:', error);
//       return [];
//     }
//   },

//   set: <T>(key: string, data: T[]): void => {
//     try {
//       localStorage.setItem(key, JSON.stringify(data));
//     } catch (error) {
//       console.error('Error writing to localStorage:', error);
//     }
//   },

//   getCounter: (key: string): number => {
//     try {
//       const counter = localStorage.getItem(key);
//       return counter ? parseInt(counter, 10) : 1;
//     } catch (error) {
//       return 1;
//     }
//   },

//   incrementCounter: (key: string): number => {
//     const current = storage.getCounter(key);
//     const next = current + 1;
//     localStorage.setItem(key, next.toString());
//     return current;
//   }
// };

// // Initialize sample data if not exists
// const initializeSampleData = (): void => {
//   // Initialize users if not exists
//   const users = storage.get(STORAGE_KEYS.USERS);
//   if (users.length === 0) {
//     const sampleUsers = [
//       {
//         userId: 1,
//         firstName: 'Admin',
//         lastName: 'User',
//         userName: 'admin',
//         hashPassword: btoa('admin123'), // Base64 encoded
//         phoneNumber: '+1234567890',
//         gender: 'Male',
//         isActive: true,
//         role: 'Admin'
//       },
//       {
//         userId: 2,
//         firstName: 'John',
//         lastName: 'Publisher',
//         userName: 'johnpub',
//         hashPassword: btoa('user123'), // Base64 encoded
//         phoneNumber: '+1234567891',
//         gender: 'Male',
//         isActive: true,
//         role: 'User',
//         isPublisher: true,
//         bankDetails: {
//           accountHolderName: 'John Publisher',
//           accountNumber: '1234567890',
//           bankName: 'Sample Bank',
//           ifscCode: 'SAMP0001',
//           accountType: 'Savings'
//         }
//       },
//       {
//         userId: 3,
//         firstName: 'Jane',
//         lastName: 'Reader',
//         userName: 'janereader',
//         hashPassword: btoa('user123'), // Base64 encoded
//         phoneNumber: '+1234567892',
//         gender: 'Female',
//         isActive: true,
//         role: 'User',
//         isPublisher: false
//       }
//     ];
    
//     storage.set(STORAGE_KEYS.USERS, sampleUsers);
//     localStorage.setItem(STORAGE_KEYS.USER_COUNTER, '4');
//   }

//   // Initialize articles if not exists
//   const articles = storage.get<Article>(STORAGE_KEYS.ARTICLES);
//   if (articles.length === 0) {
//     const sampleArticles: Article[] = [
//       {
//         id: 1,
//         title: 'Introduction to React Hooks',
//         summary: 'A comprehensive guide to understanding and implementing React Hooks in your applications.',
//         content: 'React Hooks revolutionized the way we write React components...',
//         price: 9.99,
//         authorId: 2,
//         authorName: 'John Author',
//         createdAt: new Date().toISOString(),
//         updatedAt: new Date().toISOString(),
//         likes: 0,
//         dislikes: 0,
//         reports: 0
//       },
//       {
//         id: 2,
//         title: 'Advanced TypeScript Patterns',
//         summary: 'Explore advanced TypeScript patterns and techniques for building robust applications.',
//         content: 'TypeScript offers powerful features that can help you write better code...',
//         price: 14.99,
//         authorId: 2,
//         authorName: 'John Author',
//         createdAt: new Date().toISOString(),
//         updatedAt: new Date().toISOString(),
//         likes: 0,
//         dislikes: 0,
//         reports: 0
//       },
//       {
//         id: 3,
//         title: 'Modern CSS Techniques',
//         summary: 'Learn the latest CSS techniques including Grid, Flexbox, and CSS-in-JS.',
//         content: 'Modern CSS has evolved significantly with new layout systems...',
//         price: 12.99,
//         authorId: 2,
//         authorName: 'John Author',
//         createdAt: new Date().toISOString(),
//         updatedAt: new Date().toISOString(),
//         likes: 0,
//         dislikes: 0,
//         reports: 0
//       }
//     ];
//     storage.set(STORAGE_KEYS.ARTICLES, sampleArticles);
//     localStorage.setItem(STORAGE_KEYS.ARTICLE_COUNTER, '4');
//   }

//   // Initialize purchases if not exists
//   const purchases = storage.get<Purchase>(STORAGE_KEYS.PURCHASES);
//   if (purchases.length === 0) {
//     storage.set(STORAGE_KEYS.PURCHASES, []);
//     localStorage.setItem(STORAGE_KEYS.PURCHASE_COUNTER, '1');
//   }

//   // Initialize library if not exists
//   const library = storage.get<UserLibrary>(STORAGE_KEYS.LIBRARY);
//   if (library.length === 0) {
//     storage.set(STORAGE_KEYS.LIBRARY, []);
//     localStorage.setItem(STORAGE_KEYS.LIBRARY_COUNTER, '1');
//   }

//   // Initialize interactions if not exists
//   const interactions = storage.get<any>(STORAGE_KEYS.INTERACTIONS);
//   if (interactions.length === 0) {
//     storage.set(STORAGE_KEYS.INTERACTIONS, []);
//     localStorage.setItem(STORAGE_KEYS.INTERACTION_COUNTER, '1');
//   }

//   // Initialize wishlist if not exists
//   const wishlist = storage.get<any>(STORAGE_KEYS.WISHLIST);
//   if (wishlist.length === 0) {
//     storage.set(STORAGE_KEYS.WISHLIST, []);
//     localStorage.setItem(STORAGE_KEYS.WISHLIST_COUNTER, '1');
//   }
// };

// // Initialize sample data on first load
// initializeSampleData();

// // Simulate API delay
// const simulateDelay = (ms: number = 500): Promise<void> => {
//   return new Promise(resolve => setTimeout(resolve, ms));
// };

// // Mock response creators - Fixed to handle error cases properly
// const createSuccessResponse = <T>(data: T, message: string = ''): { data: ApiResponse<T> } => {
//   return {
//     data: {
//       success: true,
//       message,
//       data
//     }
//   };
// };

// const createErrorResponse = <T>(message: string): { data: ApiResponse<T> } => {
//   return {
//     data: {
//       success: false,
//       message,
//       data: undefined
//     }
//   };
// };

// // User API endpoints
// export const userAPI = {
//   // User Sign up
//   signUp: async (userData: SignUpRequest): Promise<{ data: ApiResponse<LoginResponse> }> => {
//     await simulateDelay();

//     try {
//       const users = storage.get<User & { hashPassword: string }>(STORAGE_KEYS.USERS);
      
//       // Check if username already exists
//       const existingUser = users.find(user => user.userName === userData.userName);
//       if (existingUser) {
//         return createErrorResponse<LoginResponse>('Username already exists');
//       }

//       // Create new user
//       const userId = storage.incrementCounter(STORAGE_KEYS.USER_COUNTER);
//       const newUser: User & { hashPassword: string } = {
//         userId,
//         firstName: userData.firstName,
//         lastName: userData.lastName,
//         userName: userData.userName,
//         hashPassword: userData.hashPassword,
//         phoneNumber: userData.phoneNumber,
//         gender: userData.gender,
//         isActive: true,
//         role: userData.role
//       };

//       users.push(newUser);
//       storage.set(STORAGE_KEYS.USERS, users);

//       // Create response without password
//       const { hashPassword, ...userResponse } = newUser;
//       const token = `mock_token_${userId}_${Date.now()}`;

//       return createSuccessResponse({
//         token,
//         user: userResponse,
//         message: 'Registration successful'
//       });
//     } catch (error) {
//       return createErrorResponse<LoginResponse>('Registration failed');
//     }
//   },

//   // User Login
//   login: async (credentials: LoginRequest): Promise<{ data: ApiResponse<LoginResponse> }> => {
//     await simulateDelay();

//     try {
//       const users = storage.get<User & { hashPassword: string }>(STORAGE_KEYS.USERS);
      
//       const user = users.find(u => 
//         u.userName === credentials.userName && 
//         u.hashPassword === credentials.hashPassword
//       );

//       if (!user) {
//         return createErrorResponse<LoginResponse>('Invalid username or password');
//       }

//       if (!user.isActive) {
//         return createErrorResponse<LoginResponse>('Account is deactivated');
//       }

//       // Create response without password
//       const { hashPassword, ...userResponse } = user;
//       const token = `mock_token_${user.userId}_${Date.now()}`;

//       return createSuccessResponse({
//         token,
//         user: userResponse,
//         message: 'Login successful'
//       });
//     } catch (error) {
//       return createErrorResponse<LoginResponse>('Login failed');
//     }
//   },

//   // Get User By Id
//   getUserById: async (userId: number): Promise<{ data: ApiResponse<User> }> => {
//     await simulateDelay();

//     try {
//       const users = storage.get<User>(STORAGE_KEYS.USERS);
//       const user = users.find(u => u.userId === userId);

//       if (!user) {
//         return createErrorResponse<User>('User not found');
//       }

//       return createSuccessResponse(user);
//     } catch (error) {
//       return createErrorResponse<User>('Failed to fetch user');
//     }
//   },

//   // Get Users List
//   getUsersList: async (): Promise<{ data: ApiResponse<User[]> }> => {
//     await simulateDelay();

//     try {
//       const users = storage.get<User>(STORAGE_KEYS.USERS);
//       return createSuccessResponse(users);
//     } catch (error) {
//       return createErrorResponse<User[]>('Failed to fetch users');
//     }
//   },

//   // Update User
//   updateUser: async (userData: UpdateUserRequest): Promise<{ data: ApiResponse<User> }> => {
//     await simulateDelay();

//     try {
//       const users = storage.get<User>(STORAGE_KEYS.USERS);
//       const userIndex = users.findIndex(u => u.userId === userData.userId);

//       if (userIndex === -1) {
//         return createErrorResponse<User>('User not found');
//       }

//       users[userIndex] = { ...users[userIndex], ...userData };
//       storage.set(STORAGE_KEYS.USERS, users);

//       return createSuccessResponse(users[userIndex]);
//     } catch (error) {
//       return createErrorResponse<User>('Failed to update user');
//     }
//   },

//   // Delete User
//   deleteUser: async (userId: number): Promise<{ data: ApiResponse<{ userId: number }> }> => {
//     await simulateDelay();

//     try {
//       const users = storage.get<User>(STORAGE_KEYS.USERS);
//       const userIndex = users.findIndex(u => u.userId === userId);

//       if (userIndex === -1) {
//         return createErrorResponse<{ userId: number }>('User not found');
//       }

//       users.splice(userIndex, 1);
//       storage.set(STORAGE_KEYS.USERS, users);

//       return createSuccessResponse({ userId });
//     } catch (error) {
//       return createErrorResponse<{ userId: number }>('Failed to delete user');
//     }
//   }
// };

// // Article API endpoints
// export const articleAPI = {
//   // Get All Articles
//   getAllArticles: async (): Promise<{ data: ApiResponse<Article[]> }> => {
//     await simulateDelay();

//     try {
//       const articles = storage.get<Article>(STORAGE_KEYS.ARTICLES);
//       return createSuccessResponse(articles);
//     } catch (error) {
//       return createErrorResponse<Article[]>('Failed to fetch articles');
//     }
//   },

//   // Get Article By Id
//   getArticleById: async (articleId: number): Promise<{ data: ApiResponse<Article> }> => {
//     await simulateDelay();

//     try {
//       const articles = storage.get<Article>(STORAGE_KEYS.ARTICLES);
//       const article = articles.find(a => a.id === articleId);

//       if (!article) {
//         return createErrorResponse<Article>('Article not found');
//       }

//       return createSuccessResponse(article);
//     } catch (error) {
//       return createErrorResponse<Article>('Failed to fetch article');
//     }
//   },

//   // Create Article
//   createArticle: async (articleData: CreateArticleRequest & { authorId: number; authorName: string }): Promise<{ data: ApiResponse<Article> }> => {
//     await simulateDelay();

//     try {
//       const articles = storage.get<Article>(STORAGE_KEYS.ARTICLES);
//       const articleId = storage.incrementCounter(STORAGE_KEYS.ARTICLE_COUNTER);

//       const newArticle: Article = {
//         id: articleId,
//         title: articleData.title,
//         summary: articleData.summary,
//         content: articleData.content,
//         price: articleData.price,
//         coverImage: articleData.coverImage,
//         authorId: articleData.authorId,
//         authorName: articleData.authorName,
//         createdAt: new Date().toISOString(),
//         updatedAt: new Date().toISOString(),
//         likes: 0,
//         dislikes: 0,
//         reports: 0
//       };

//       articles.push(newArticle);
//       storage.set(STORAGE_KEYS.ARTICLES, articles);

//       return createSuccessResponse(newArticle);
//     } catch (error) {
//       return createErrorResponse<Article>('Failed to create article');
//     }
//   },

//   // Update Article
//   updateArticle: async (articleId: number, articleData: Partial<CreateArticleRequest>): Promise<{ data: ApiResponse<Article> }> => {
//     await simulateDelay();

//     try {
//       const articles = storage.get<Article>(STORAGE_KEYS.ARTICLES);
//       const articleIndex = articles.findIndex(a => a.id === articleId);

//       if (articleIndex === -1) {
//         return createErrorResponse<Article>('Article not found');
//       }

//       articles[articleIndex] = {
//         ...articles[articleIndex],
//         ...articleData,
//         updatedAt: new Date().toISOString()
//       };

//       storage.set(STORAGE_KEYS.ARTICLES, articles);

//       return createSuccessResponse(articles[articleIndex]);
//     } catch (error) {
//       return createErrorResponse<Article>('Failed to update article');
//     }
//   },

//   // Delete Article
//   deleteArticle: async (articleId: number): Promise<{ data: ApiResponse<{ articleId: number }> }> => {
//     await simulateDelay();

//     try {
//       const articles = storage.get<Article>(STORAGE_KEYS.ARTICLES);
//       const articleIndex = articles.findIndex(a => a.id === articleId);

//       if (articleIndex === -1) {
//         return createErrorResponse<{ articleId: number }>('Article not found');
//       }

//       articles.splice(articleIndex, 1);
//       storage.set(STORAGE_KEYS.ARTICLES, articles);

//       return createSuccessResponse({ articleId });
//     } catch (error) {
//       return createErrorResponse<{ articleId: number }>('Failed to delete article');
//     }
//   },

//   // Purchase Article
//   purchaseArticle: async (articleId: number): Promise<{ data: ApiResponse<Purchase> }> => {
//     await simulateDelay();

//     try {
//       const articles = storage.get<Article>(STORAGE_KEYS.ARTICLES);
//       const purchases = storage.get<Purchase>(STORAGE_KEYS.PURCHASES);
      
//       const article = articles.find(a => a.id === articleId);
//       if (!article) {
//         return createErrorResponse<Purchase>('Article not found');
//       }

//       // Get current user from token (mock implementation)
//       const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
//       if (!currentUser.userId) {
//         return createErrorResponse<Purchase>('User not authenticated');
//       }

//       // Check if already purchased
//       const existingPurchase = purchases.find(p => 
//         p.userId === currentUser.userId && p.articleId === articleId
//       );

//       if (existingPurchase) {
//         return createErrorResponse<Purchase>('Article already purchased');
//       }

//       const purchaseId = storage.incrementCounter(STORAGE_KEYS.PURCHASE_COUNTER);
//       const newPurchase: Purchase = {
//         id: purchaseId,
//         userId: currentUser.userId,
//         articleId,
//         amount: article.price,
//         purchaseDate: new Date().toISOString(),
//         paymentStatus: 'completed'
//       };

//       purchases.push(newPurchase);
//       storage.set(STORAGE_KEYS.PURCHASES, purchases);

//       return createSuccessResponse(newPurchase);
//     } catch (error) {
//       return createErrorResponse<Purchase>('Failed to purchase article');
//     }
//   },

//   // Get User Purchases
//   getUserPurchases: async (): Promise<{ data: ApiResponse<Purchase[]> }> => {
//     await simulateDelay();

//     try {
//       const purchases = storage.get<Purchase>(STORAGE_KEYS.PURCHASES);
      
//       // Get current user from token (mock implementation)
//       const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
//       if (!currentUser.userId) {
//         return createErrorResponse<Purchase[]>('User not authenticated');
//       }

//       const userPurchases = purchases.filter(p => p.userId === currentUser.userId);
//       return createSuccessResponse(userPurchases);
//     } catch (error) {
//       return createErrorResponse<Purchase[]>('Failed to fetch purchases');
//     }
//   }
// };

// // Library API endpoints
// export const libraryAPI = {
//   // Get User Library
//   getUserLibrary: async (): Promise<{ data: ApiResponse<Article[]> }> => {
//     await simulateDelay();

//     try {
//       const purchases = storage.get<Purchase>(STORAGE_KEYS.PURCHASES);
//       const articles = storage.get<Article>(STORAGE_KEYS.ARTICLES);
      
//       // Get current user
//       const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
//       if (!currentUser.userId) {
//         return createErrorResponse<Article[]>('User not authenticated');
//       }

//       // Get user's purchases
//       const userPurchases = purchases.filter(p => 
//         p.userId === currentUser.userId && p.paymentStatus === 'completed'
//       );

//       // Get purchased articles
//       const libraryArticles = articles.filter(article => 
//         userPurchases.some(purchase => purchase.articleId === article.id)
//       );

//       return createSuccessResponse(libraryArticles);
//     } catch (error) {
//       return createErrorResponse<Article[]>('Failed to fetch library');
//     }
//   },

//   // Add Article to Library (called after purchase)
//   addToLibrary: async (purchaseId: number): Promise<{ data: ApiResponse<UserLibrary> }> => {
//     await simulateDelay();

//     try {
//       const purchases = storage.get<Purchase>(STORAGE_KEYS.PURCHASES);
//       const library = storage.get<UserLibrary>(STORAGE_KEYS.LIBRARY);
      
//       const purchase = purchases.find(p => p.id === purchaseId);
//       if (!purchase) {
//         return createErrorResponse<UserLibrary>('Purchase not found');
//       }

//       // Check if already in library
//       const existingEntry = library.find(l => 
//         l.userId === purchase.userId && l.articleId === purchase.articleId
//       );

//       if (existingEntry) {
//         return createSuccessResponse(existingEntry);
//       }

//       const libraryId = storage.incrementCounter(STORAGE_KEYS.LIBRARY_COUNTER);
//       const newLibraryEntry: UserLibrary = {
//         id: libraryId,
//         userId: purchase.userId,
//         articleId: purchase.articleId,
//         purchaseId: purchase.id,
//         addedDate: new Date().toISOString()
//       };

//       library.push(newLibraryEntry);
//       storage.set(STORAGE_KEYS.LIBRARY, library);

//       return createSuccessResponse(newLibraryEntry);
//     } catch (error) {
//       return createErrorResponse<UserLibrary>('Failed to add to library');
//     }
//   }
// };

// // Export storage utility for debugging (optional)
// export const mockStorage = {
//   clear: () => {
//     Object.values(STORAGE_KEYS).forEach(key => {
//       localStorage.removeItem(key);
//     });
//     initializeSampleData();
//   },
  
//   reset: () => {
//     mockStorage.clear();
//   },

//   getData: () => ({
//     users: storage.get<User & { hashPassword: string }>(STORAGE_KEYS.USERS),
//     articles: storage.get<Article>(STORAGE_KEYS.ARTICLES),
//     purchases: storage.get<Purchase>(STORAGE_KEYS.PURCHASES),
//     library: storage.get<UserLibrary>(STORAGE_KEYS.LIBRARY)
//   })
// };

// export default { userAPI, articleAPI, libraryAPI, mockStorage };
// src/services/api.ts
import axios, { AxiosResponse } from 'axios';
import {
  User,
  SignUpRequest,
  LoginRequest,
  LoginResponse,
  UpdateUserRequest,
  Article,
  CreateArticleRequest,
  Purchase,
  UserLibrary,
  ApiResponse
} from '../types';

// Base URL configuration
const BASE_URL = 'https://localhost:7105/api';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Add request interceptor to include auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear auth data on unauthorized
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Helper function to create success response
const createSuccessResponse = <T>(data: T, message: string = ''): { data: ApiResponse<T> } => {
  return {
    data: {
      success: true,
      message,
      data
    }
  };
};

// Helper function to create error response
const createErrorResponse = <T>(message: string): { data: ApiResponse<T> } => {
  return {
    data: {
      success: false,
      message,
      data: undefined
    }
  };
};

// User API endpoints
export const userAPI = {
  // User Sign up
  signUp: async (userData: SignUpRequest): Promise<{ data: ApiResponse<LoginResponse> }> => {
    try {
      const response: AxiosResponse = await apiClient.post('/user/signup', userData);
      
      if (response.data) {
        return createSuccessResponse(response.data, 'Registration successful');
      } else {
        return createErrorResponse('Registration failed');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Registration failed';
      return createErrorResponse(errorMessage);
    }
  },

  // User Login
  login: async (credentials: LoginRequest): Promise<{ data: ApiResponse<LoginResponse> }> => {
    try {
      const response: AxiosResponse = await apiClient.post('/user/login', credentials);
      
      if (response.data) {
        return createSuccessResponse(response.data, 'Login successful');
      } else {
        return createErrorResponse('Invalid username or password');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Login failed';
      return createErrorResponse(errorMessage);
    }
  },

  // Get User By Id
  getUserById: async (userId: number): Promise<{ data: ApiResponse<User> }> => {
    try {
      const response: AxiosResponse = await apiClient.get(`/user/${userId}?include=Article`);
      
      if (response.data) {
        return createSuccessResponse(response.data);
      } else {
        return createErrorResponse('User not found');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch user';
      return createErrorResponse(errorMessage);
    }
  },

  // Get Users List
  getUsersList: async (): Promise<{ data: ApiResponse<User[]> }> => {
    try {
      const response: AxiosResponse = await apiClient.get('/user?include=Article&filter=isActiveeqTRUE');
      
      if (response.data) {
        return createSuccessResponse(response.data);
      } else {
        return createErrorResponse('Failed to fetch users');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch users';
      return createErrorResponse(errorMessage);
    }
  },

  // Update User
  updateUser: async (userData: UpdateUserRequest): Promise<{ data: ApiResponse<User> }> => {
    try {
      const response: AxiosResponse = await apiClient.put(`/user/${userData.userId}`, userData);
      
      if (response.data) {
        return createSuccessResponse(response.data, 'User updated successfully');
      } else {
        return createErrorResponse('Failed to update user');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to update user';
      return createErrorResponse(errorMessage);
    }
  },

  // Delete User
  deleteUser: async (userId: number): Promise<{ data: ApiResponse<{ userId: number }> }> => {
    try {
      await apiClient.delete(`/user/${userId}`);
      return createSuccessResponse({ userId }, 'User deleted successfully');
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to delete user';
      return createErrorResponse(errorMessage);
    }
  }
};

// Article API endpoints
export const articleAPI = {
  // Get All Articles
  getAllArticles: async (): Promise<{ data: ApiResponse<Article[]> }> => {
    try {
      const response: AxiosResponse = await apiClient.get('/article?include=User&filter=isHidden%20eq%20FALSE');
      
      if (response.data) {
        return createSuccessResponse(response.data);
      } else {
        return createErrorResponse('Failed to fetch articles');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch articles';
      return createErrorResponse(errorMessage);
    }
  },

  // Get Article By Id
  getArticleById: async (articleId: number): Promise<{ data: ApiResponse<Article> }> => {
    try {
      const response: AxiosResponse = await apiClient.get(`/article/${articleId}?include=User`);
      
      if (response.data) {
        return createSuccessResponse(response.data);
      } else {
        return createErrorResponse('Article not found');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch article';
      return createErrorResponse(errorMessage);
    }
  },

  // Create Article
  createArticle: async (articleData: CreateArticleRequest & { authorId: number; authorName: string }): Promise<{ data: ApiResponse<Article> }> => {
    try {
      const response: AxiosResponse = await apiClient.post('/article', articleData);
      
      if (response.data) {
        return createSuccessResponse(response.data, 'Article created successfully');
      } else {
        return createErrorResponse('Failed to create article');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to create article';
      return createErrorResponse(errorMessage);
    }
  },

  // Update Article (assuming this endpoint exists)
  updateArticle: async (articleId: number, articleData: Partial<Article>): Promise<{ data: ApiResponse<Article> }> => {
    try {
      const response: AxiosResponse = await apiClient.put(`/article/${articleId}`, articleData);
      
      if (response.data) {
        return createSuccessResponse(response.data, 'Article updated successfully');
      } else {
        return createErrorResponse('Failed to update article');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to update article';
      return createErrorResponse(errorMessage);
    }
  },

  // Delete Article (assuming this endpoint exists)
  deleteArticle: async (articleId: number): Promise<{ data: ApiResponse<{ articleId: number }> }> => {
    try {
      await apiClient.delete(`/article/${articleId}`);
      return createSuccessResponse({ articleId }, 'Article deleted successfully');
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to delete article';
      return createErrorResponse(errorMessage);
    }
  },

  // Download Article
  downloadArticle: async (articleId: number): Promise<{ data: ApiResponse<Blob> }> => {
    try {
      const response: AxiosResponse = await apiClient.post(`/article/export?articleId=${articleId}`, {}, {
        responseType: 'blob'
      });
      
      if (response.data) {
        return createSuccessResponse(response.data, 'Article downloaded successfully');
      } else {
        return createErrorResponse('Failed to download article');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to download article';
      return createErrorResponse(errorMessage);
    }
  },

  // Purchase Article (assuming this endpoint exists or needs to be implemented)
  purchaseArticle: async (articleId: number): Promise<{ data: ApiResponse<Purchase> }> => {
    try {
      // This endpoint might need to be implemented on your backend
      const response: AxiosResponse = await apiClient.post(`/article/${articleId}/purchase`);
      
      if (response.data) {
        return createSuccessResponse(response.data, 'Article purchased successfully');
      } else {
        return createErrorResponse('Failed to purchase article');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to purchase article';
      return createErrorResponse(errorMessage);
    }
  },

  // Get User Purchases (assuming this endpoint exists or needs to be implemented)
  getUserPurchases: async (): Promise<{ data: ApiResponse<Purchase[]> }> => {
    try {
      // This endpoint might need to be implemented on your backend
      const response: AxiosResponse = await apiClient.get('/user/purchases');
      
      if (response.data) {
        return createSuccessResponse(response.data);
      } else {
        return createErrorResponse('Failed to fetch purchases');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch purchases';
      return createErrorResponse(errorMessage);
    }
  }
};

// Article Category API endpoints
export const articleCategoryAPI = {
  // Add Article Category
  addCategory: async (categoryData: { category: string; isHidden: boolean }): Promise<{ data: ApiResponse<any> }> => {
    try {
      const response: AxiosResponse = await apiClient.post('/articlecategory', categoryData);
      
      if (response.data) {
        return createSuccessResponse(response.data, 'Category created successfully');
      } else {
        return createErrorResponse('Failed to create category');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to create category';
      return createErrorResponse(errorMessage);
    }
  },

  // Get Categories
  getCategories: async (): Promise<{ data: ApiResponse<any[]> }> => {
    try {
      const response: AxiosResponse = await apiClient.get('/articlecategory?filter=isHidden%20eq%20FALSE');
      
      if (response.data) {
        return createSuccessResponse(response.data);
      } else {
        return createErrorResponse('Failed to fetch categories');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch categories';
      return createErrorResponse(errorMessage);
    }
  },

  // Get Category By Id
  getCategoryById: async (categoryId: number): Promise<{ data: ApiResponse<any> }> => {
    try {
      const response: AxiosResponse = await apiClient.get(`/articlecategory/${categoryId}`);
      
      if (response.data) {
        return createSuccessResponse(response.data);
      } else {
        return createErrorResponse('Category not found');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch category';
      return createErrorResponse(errorMessage);
    }
  },

  // Update Category
  updateCategory: async (categoryId: number, categoryData: any): Promise<{ data: ApiResponse<any> }> => {
    try {
      const response: AxiosResponse = await apiClient.put(`/articlecategory/${categoryId}`, categoryData);
      
      if (response.data) {
        return createSuccessResponse(response.data, 'Category updated successfully');
      } else {
        return createErrorResponse('Failed to update category');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to update category';
      return createErrorResponse(errorMessage);
    }
  }
};

// Notification Settings API endpoints
export const notificationSettingsAPI = {
  // Add Notification Setting
  addNotificationSetting: async (settingData: { userId: number; receiveEmails: boolean; category: string }): Promise<{ data: ApiResponse<any> }> => {
    try {
      const response: AxiosResponse = await apiClient.post('/notificationsetting', settingData);
      
      if (response.data) {
        return createSuccessResponse(response.data, 'Notification setting created successfully');
      } else {
        return createErrorResponse('Failed to create notification setting');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to create notification setting';
      return createErrorResponse(errorMessage);
    }
  },

  // Get Notification Settings
  getNotificationSettings: async (): Promise<{ data: ApiResponse<any[]> }> => {
    try {
      const response: AxiosResponse = await apiClient.get('/notificationsetting?include=User&filter=receiveEmails%20eq%20TRUE');
      
      if (response.data) {
        return createSuccessResponse(response.data);
      } else {
        return createErrorResponse('Failed to fetch notification settings');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch notification settings';
      return createErrorResponse(errorMessage);
    }
  },

  // Get Notification Setting By Id
  getNotificationSettingById: async (settingId: number): Promise<{ data: ApiResponse<any> }> => {
    try {
      const response: AxiosResponse = await apiClient.get(`/notificationsetting/${settingId}?include=User`);
      
      if (response.data) {
        return createSuccessResponse(response.data);
      } else {
        return createErrorResponse('Notification setting not found');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch notification setting';
      return createErrorResponse(errorMessage);
    }
  },

  // Update Notification Setting
  updateNotificationSetting: async (settingId: number, settingData: any): Promise<{ data: ApiResponse<any> }> => {
    try {
      const response: AxiosResponse = await apiClient.put(`/notificationsetting/${settingId}?include=User`, settingData);
      
      if (response.data) {
        return createSuccessResponse(response.data, 'Notification setting updated successfully');
      } else {
        return createErrorResponse('Failed to update notification setting');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to update notification setting';
      return createErrorResponse(errorMessage);
    }
  }
};

// Library API endpoints (these might need to be implemented on your backend)
export const libraryAPI = {
  // Get User Library
  getUserLibrary: async (): Promise<{ data: ApiResponse<Article[]> }> => {
    try {
      // This endpoint might need to be implemented on your backend
      const response: AxiosResponse = await apiClient.get('/user/library');
      
      if (response.data) {
        return createSuccessResponse(response.data);
      } else {
        return createErrorResponse('Failed to fetch library');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch library';
      return createErrorResponse(errorMessage);
    }
  },

  // Add Article to Library
  addToLibrary: async (purchaseId: number): Promise<{ data: ApiResponse<UserLibrary> }> => {
    try {
      // This endpoint might need to be implemented on your backend
      const response: AxiosResponse = await apiClient.post(`/library/add/${purchaseId}`);
      
      if (response.data) {
        return createSuccessResponse(response.data, 'Added to library successfully');
      } else {
        return createErrorResponse('Failed to add to library');
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to add to library';
      return createErrorResponse(errorMessage);
    }
  }
};

// Export all APIs
export default {
  userAPI,
  articleAPI,
  articleCategoryAPI,
  notificationSettingsAPI,
  libraryAPI
};
