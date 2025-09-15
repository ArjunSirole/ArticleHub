// src/types/index.ts - Updated with simplified roles

// User Types
export interface User {
  userId?: number;
  firstName: string;
  lastName: string;
  userName: string;
  phoneNumber: string;
  gender: 'Male' | 'Female';
  isActive?: boolean;
  role: 'User' | 'Admin'; // Simplified to only User and Admin
  bio?: string;
  profilePicture?: string;
  bankDetails?: BankDetails;
  isPublisher?: boolean; // New field to track if user publishes articles
}

export interface BankDetails {
  accountHolderName: string;
  accountNumber: string;
  bankName: string;
  ifscCode: string;
  accountType: 'Savings' | 'Current';
}

export interface SignUpRequest {
  firstName: string;
  lastName: string;
  userName: string;
  hashPassword: string;
  phoneNumber: string;
  gender: 'Male' | 'Female';
  role: 'User' | 'Admin'; // Simplified roles
}

export interface LoginRequest {
  userName: string;
  hashPassword: string;
}

export interface LoginResponse {
  token: string;
  user: User;
  message: string;
}

export interface UpdateUserRequest {
  userId: number;
  firstName: string;
  lastName: string;
  userName: string;
  phoneNumber: string;
  gender: 'Male' | 'Female';
  isActive: boolean;
  role: 'User' | 'Admin'; // Simplified roles
  bio?: string;
  profilePicture?: string;
  bankDetails?: BankDetails;
  isPublisher?: boolean; // New field
}

// Article Types
export interface Article {
  id: number;
  title: string;
  summary: string;
  content: string;
  price: number;
  coverImage?: string;
  authorId: number;
  authorName: string;
  createdAt: string;
  updatedAt: string;
  isPurchased?: boolean;
  category?: string;
  tags?: string[];
  likes: number;
  dislikes: number;
  reports: number;

  isFileContent?: boolean;        // true if content was uploaded as file
  originalFileName?: string;      // original file name
  fileType?: string;             // MIME type
  fileSize?: number; 
}

export interface CreateArticleRequest {
  title: string;
  summary: string;
  content: string;
  price: number;
  coverImage?: string;
  category?: string;
  tags?: string[];
}

// Purchase Types
export interface Purchase {
  id: number;
  userId: number;
  articleId: number;
  amount: number;
  purchaseDate: string;
  paymentStatus: 'completed' | 'failed' | 'pending';
}

// New Feature Types
export interface UserLibrary {
  id: number;
  userId: number;
  articleId: number;
  purchaseId: number;
  addedDate: string;
}

export interface ArticleInteraction {
  id: number;
  userId: number;
  articleId: number;
  type: 'like' | 'dislike' | 'report';
  createdAt: string;
  reportReason?: string;
}

export interface Wishlist {
  id: number;
  userId: number;
  articleId: number;
  addedDate: string;
}

export interface AuthorStats {
  totalArticles: number;
  totalSales: number;
  totalRevenue: number;
  totalLikes: number;
  totalDislikes: number;
  totalReports: number;
  monthlyRevenue: { month: string; revenue: number }[];
  popularArticles: Article[];
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
}

// Component Props Types
export interface NavbarProps {
  isAuthenticated: boolean;
  user?: User;
  onLogout?: () => void;
}

export interface ArticleCardProps {
  article: Article;
  onPurchase?: (articleId: number) => void;
  showPurchaseButton?: boolean;
  showInteractionButtons?: boolean;
  onLike?: (articleId: number) => void;
  onDislike?: (articleId: number) => void;
  onReport?: (articleId: number) => void;
  onWishlist?: (articleId: number) => void;
  onViewArticle?: (articleId: number) => void;
}


export interface ApiError {
  message: string;
  statusCode?: number;
  errors?: string[];
}

export interface BackendResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: string[];
}

// // Update LoginResponse to match backend format
// export interface LoginResponse {
//   token: string;
//   user: User;
//   message?: string;
// }

// Add Article Category types
export interface ArticleCategory {
  articleCategoryId: number;
  category: string;
  isHidden: boolean;
}

export interface CreateArticleCategoryRequest {
  category: string;
  isHidden: boolean;
}

export interface UpdateArticleCategoryRequest {
  articleCategoryId: number;
  category: string;
  isHidden: boolean;
}

// Add Notification Setting types
export interface NotificationSetting {
  id: number;
  userId: number;
  receiveEmails: boolean;
  category: string;
  user?: User;
}

export interface CreateNotificationSettingRequest {
  userId: number;
  receiveEmails: boolean;
  category: string;
}