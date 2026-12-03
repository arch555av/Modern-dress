export type Role = 'user' | 'admin';

export interface StylePreferences {
  styles: string[];
  occasions: string[];
  preferredColors: string[];
  avoidedColors?: string[];
  budgetMin?: number;
  budgetMax?: number;
  fitPreference?: 'tight' | 'fitted' | 'relaxed' | 'oversized';
  fashionGoals?: string[];
}

export interface BodyProfile {
  heightCm?: number;
  chestCm?: number;
  waistCm?: number;
  hipsCm?: number;
  inseamCm?: number;
  shoulderWidthCm?: number;
  bodyType?: 'hourglass' | 'rectangle' | 'inverted_triangle' | 'pear' | 'athletic';
  skinToneHex?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  bio?: string;
  preferences?: StylePreferences;
  bodyProfile?: BodyProfile;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  profile?: UserProfile;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginResponse {
  accessToken: string;
  tokenType: string;
  user: User;
}

export type GarmentCategory =
  | 'tops'
  | 'shirts'
  | 'outerwear'
  | 'jackets'
  | 'coats'
  | 'knitwear'
  | 'bottoms'
  | 'trousers'
  | 'denim'
  | 'skirts'
  | 'dresses'
  | 'footwear'
  | 'accessories';

export interface GarmentVariant {
  id: string;
  garmentId: string;
  sku: string;
  colorName: string;
  colorHex: string;
  size: string;
  stockQuantity: number;
  imageUrl?: string;
}

export interface Garment {
  id: string;
  name: string;
  brand: string;
  category: GarmentCategory;
  description: string;
  material: string;
  careInstructions?: string;
  price: number;
  currency: string;
  primaryImageUrl: string;
  galleryImages: string[];
  threeDModelUrl?: string;
  variants: GarmentVariant[];
  tags: string[];
  styleCategories: string[];
  seasons: string[];
  inStock: boolean;
  createdAt: string;
}

export interface GarmentFilter {
  category?: string;
  color?: string;
  style?: string;
  occasion?: string;
  season?: string;
  search?: string;
  priceMin?: number;
  priceMax?: number;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'popular' | 'recommended';
  page?: number;
  limit?: number;
}

export interface MediaAsset {
  id: string;
  url: string;
  thumbnailUrl?: string;
  mimeType: string;
  fileSizeBytes: number;
  width?: number;
  height?: number;
  createdAt: string;
}

export interface MediaUploadResponse {
  assetId: string;
  url: string;
  thumbnailUrl?: string;
  format: string;
  size: number;
}

export interface PoseLandmark {
  x: number;
  y: number;
  z?: number;
  visibility?: number;
}

export interface PoseLandmarks {
  landmarks: Record<string, PoseLandmark>;
  confidence: number;
}

export interface BodyAnalysis {
  id: string;
  mediaAssetId: string;
  estimatedMeasurements: BodyProfile;
  poseDetected: boolean;
  landmarks?: PoseLandmarks;
  confidenceScore: number;
  createdAt: string;
}

export type TryOnMode = 'PHOTO' | 'THREE_D' | 'LIVE_CAMERA';

export type JobStatus = 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';

export interface TryOnJob {
  id: string;
  userId: string;
  mode: TryOnMode;
  status: JobStatus;
  progressPercent: number;
  userImageId?: string;
  userImageUrl?: string;
  garmentId: string;
  garment?: Garment;
  layerSlot?: OutfitLayer;
  resultImageUrl?: string;
  highResResultUrl?: string;
  maskImageUrl?: string;
  error?: string;
  processingTimeMs?: number;
  createdAt: string;
  completedAt?: string;
}

export interface TryOnResult {
  jobId: string;
  status: JobStatus;
  originalImageUrl: string;
  resultImageUrl: string;
  garment: Garment;
  mode: TryOnMode;
  confidenceScore: number;
  createdAt: string;
}

export type OutfitLayer =
  | 'base'
  | 'top'
  | 'mid_layer'
  | 'outerwear'
  | 'bottom'
  | 'shoes'
  | 'accessory';

export interface OutfitItem {
  layer: OutfitLayer;
  garmentId: string;
  garment: Garment;
  variantId?: string;
}

export interface Outfit {
  id: string;
  userId: string;
  name: string;
  description?: string;
  items: OutfitItem[];
  occasionTag?: string;
  seasonTag?: string;
  previewImageUrl?: string;
  compatibilityScore?: number;
  isFavorite?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StyleSuggestion {
  id: string;
  title: string;
  rationale: string;
  pairingGarments: Garment[];
  occasion: string;
}

export interface Recommendation {
  id: string;
  type: 'garment' | 'outfit' | 'pairing';
  score: number;
  headline: string;
  narrative: string;
  garment?: Garment;
  outfit?: Outfit;
  relatedCategory?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasMore: boolean;
}

export interface ApiError {
  message: string;
  code?: string;
  status?: number;
  details?: Record<string, unknown>;
  requestId?: string;
}
