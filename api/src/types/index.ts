export interface User {
  id: string;
  email: string;
  phone?: string;
  username: string;
  avatar_url?: string;
  role: 'user' | 'designer' | 'admin';
  is_verified: boolean;
  is_designer_certified: boolean;
  certification_expires_at?: Date;
  real_name?: string;
  bio?: string;
  location?: string;
  created_at: Date;
  updated_at: Date;
  last_login_at?: Date;
  is_active: boolean;
}

export interface DesignerProfile {
  id: string;
  user_id: string;
  display_name: string;
  title?: string;
  description?: string;
  specialties: string[];
  experience_years?: number;
  education_background?: string;
  portfolio_count: number;
  completed_orders: number;
  average_rating: number;
  total_reviews: number;
  response_rate: number;
  response_time_hours?: number;
  base_price_min?: number;
  base_price_max?: number;
  availability_status: string;
  is_featured: boolean;
  wechat_contact?: string;
  qq_contact?: string;
  website_url?: string;
  social_media?: Record<string, string>;
  created_at: Date;
  updated_at: Date;
}

export interface Artwork {
  id: string;
  designer_id: string;
  title: string;
  description?: string;
  category: string;
  style_tags: string[];
  color_palette: string[];
  target_audience?: string;
  is_original: boolean;
  copyright_status: 'original' | 'authorized' | 'free_stock';
  copyright_proof_url?: string;
  source_material_info?: string;
  is_commercial_use: boolean;
  is_buyout_available: boolean;
  price_range_min?: number;
  price_range_max?: number;
  completion_days_min?: number;
  completion_days_max?: number;
  image_urls: string[];
  thumbnail_url?: string;
  watermark_url?: string;
  view_count: number;
  like_count: number;
  favorite_count: number;
  order_count: number;
  status: 'active' | 'hidden' | 'deleted';
  created_at: Date;
  updated_at: Date;
}

export interface Order {
  id: string;
  order_number: string;
  customer_id: string;
  designer_id: string;
  artwork_reference_id?: string;
  title: string;
  description: string;
  category: string;
  specifications?: Record<string, any>;
  style_preferences: string[];
  color_preferences: string[];
  reference_images: string[];
  deadline_date: Date;
  budget_min?: number;
  budget_max?: number;
  final_price?: number;
  currency: string;
  status: 'pending' | 'confirmed' | 'in_progress' | 'review' | 'completed' | 'cancelled' | 'disputed';
  progress_percentage: number;
  payment_status: 'pending' | 'paid' | 'partial' | 'refunded';
  payment_method?: string;
  commission_rate: number;
  platform_commission: number;
  designer_earning: number;
  revision_count: number;
  max_revisions: number;
  delivery_format?: string;
  delivery_method?: string;
  notes?: string;
  special_requirements?: string;
  is_urgent: boolean;
  is_commercial_use: boolean;
  is_buyout: boolean;
  contract_signed: boolean;
  created_at: Date;
  updated_at: Date;
  confirmed_at?: Date;
  started_at?: Date;
  completed_at?: Date;
  cancelled_at?: Date;
}

export interface OrderProgress {
  id: string;
  order_id: string;
  stage: 'sketch' | 'design' | 'revision' | 'final';
  description?: string;
  progress_percentage: number;
  thumbnail_url?: string;
  preview_url?: string;
  watermark_url?: string;
  is_customer_approved: boolean;
  customer_feedback?: string;
  revision_requests?: string;
  estimated_completion?: Date;
  actual_completion?: Date;
  created_at: Date;
  updated_at: Date;
}

export interface PaymentRecord {
  id: string;
  order_id: string;
  transaction_id: string;
  payer_id: string;
  payee_id: string;
  amount: number;
  currency: string;
  payment_type: 'order_payment' | 'revision_payment' | 'tip' | 'refund';
  payment_method: string;
  payment_provider?: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  platform_commission: number;
  commission_rate: number;
  net_amount: number;
  refund_reason?: string;
  refund_amount: number;
  payment_proof_url?: string;
  metadata?: Record<string, any>;
  created_at: Date;
  completed_at?: Date;
  refunded_at?: Date;
}

export interface Review {
  id: string;
  order_id: string;
  reviewer_id: string;
  reviewee_id: string;
  reviewer_type: 'customer' | 'designer';
  rating: number;
  quality_rating?: number;
  communication_rating?: number;
  timeliness_rating?: number;
  professionalism_rating?: number;
  title?: string;
  content?: string;
  pros: string[];
  cons: string[];
  would_recommend?: boolean;
  is_anonymous: boolean;
  is_featured: boolean;
  response?: string;
  response_at?: Date;
  status: 'published' | 'hidden' | 'reported';
  created_at: Date;
  updated_at: Date;
}

export interface Notification {
  id: string;
  user_id: string;
  type: 'order_update' | 'payment' | 'review' | 'system';
  title: string;
  content: string;
  related_id?: string;
  related_type?: string;
  action_url?: string;
  is_read: boolean;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  expires_at?: Date;
  created_at: Date;
}

export interface Report {
  id: string;
  reporter_id: string;
  reported_id: string;
  report_type: 'copyright_infringement' | 'plagiarism' | 'harassment' | 'fraud';
  target_type: 'artwork' | 'order' | 'user' | 'review';
  target_id: string;
  description: string;
  evidence_urls: string[];
  contact_info?: string;
  status: 'pending' | 'investigating' | 'resolved' | 'dismissed';
  resolution?: string;
  action_taken?: string;
  handled_by?: string;
  created_at: Date;
  updated_at: Date;
  resolved_at?: Date;
}

export interface SystemConfig {
  id: string;
  config_key: string;
  config_value: string;
  value_type: 'string' | 'number' | 'boolean' | 'json';
  description?: string;
  category: 'general' | 'payment' | 'commission' | 'security';
  is_public: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface SearchFilters {
  category?: string;
  style?: string[];
  color?: string[];
  priceMin?: number;
  priceMax?: number;
  rating?: number;
  availability?: boolean;
  location?: string;
  experience?: number;
  keywords?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  username: string;
  password: string;
  phone?: string;
  role?: 'user' | 'designer';
}

export interface AuthResponse {
  user: User;
  token: string;
  refresh_token: string;
}

export interface CreateOrderRequest {
  designer_id: string;
  title: string;
  description: string;
  category: string;
  specifications?: Record<string, any>;
  style_preferences?: string[];
  color_preferences?: string[];
  reference_images?: string[];
  deadline_date: Date;
  budget_min?: number;
  budget_max?: number;
  is_urgent?: boolean;
  is_commercial_use?: boolean;
  is_buyout?: boolean;
  special_requirements?: string;
}

export interface UpdateOrderRequest {
  title?: string;
  description?: string;
  specifications?: Record<string, any>;
  deadline_date?: Date;
  budget_min?: number;
  budget_max?: number;
  special_requirements?: string;
}

export interface CreateArtworkRequest {
  title: string;
  description?: string;
  category: string;
  style_tags?: string[];
  color_palette?: string[];
  target_audience?: string;
  is_original?: boolean;
  copyright_status?: 'original' | 'authorized' | 'free_stock';
  copyright_proof_url?: string;
  source_material_info?: string;
  is_commercial_use?: boolean;
  is_buyout_available?: boolean;
  price_range_min?: number;
  price_range_max?: number;
  completion_days_min?: number;
  completion_days_max?: number;
  image_urls?: string[];
}

export interface UpdateDesignerProfileRequest {
  display_name?: string;
  title?: string;
  description?: string;
  specialties?: string[];
  experience_years?: number;
  education_background?: string;
  base_price_min?: number;
  base_price_max?: number;
  response_time_hours?: number;
  wechat_contact?: string;
  qq_contact?: string;
  website_url?: string;
  social_media?: Record<string, string>;
}