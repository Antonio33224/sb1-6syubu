import type {
  AdminMetrics,
  EventFilter,
  EventItem,
  EventReviewWithMeta,
  EventWithVenue,
  Favorite,
  NewsletterEntry,
  PlatformSettings,
  Profile,
  RankingQuery,
  RankingRow,
  ReportWithMeta,
  ReviewInput,
  ReviewQuery,
  ReviewRevision,
  ReviewWithMeta,
  UserRole,
  UserStats,
  Venue,
  VenueFilter,
  VenueReview,
  VenueStats,
  ReviewStatus,
} from '@/types';
import type { ImportResult, ReviewImportRow } from '@/lib/review-import';

export class ServiceError extends Error {}

export type ImageBucket = 'avatars' | 'review-photos' | 'venue-images' | 'event-images';

/**
 * Contrato consumido pela interface. Implementação: SupabaseService
 * (Postgres + Auth + Storage com RLS).
 */
export interface DataService {
  // ---- auth
  getCurrentUser(): Promise<Profile | null>;
  onAuthChange(cb: (p: Profile | null) => void): () => void;
  signUp(input: { email: string; password: string; username: string; full_name: string }): Promise<{ needsConfirmation: boolean }>;
  signIn(email: string, password: string): Promise<Profile>;
  signOut(): Promise<void>;
  /** OAuth Google (Supabase Auth). Redireciona o navegador. */
  signInWithGoogle(next?: string): Promise<void>;
  /** Envia o código SMS (OTP) para o celular em formato E.164 (+55...). */
  sendPhoneOtp(phone: string): Promise<void>;
  verifyPhoneOtp(phone: string, code: string): Promise<Profile>;
  requestPasswordReset(email: string): Promise<void>;
  updatePassword(password: string): Promise<void>;

  // ---- venues
  listVenues(filter?: VenueFilter): Promise<Venue[]>;
  getVenue(slug: string): Promise<Venue | null>;
  getVenueStats(venueId: string): Promise<VenueStats | null>;
  getAllStats(): Promise<Record<string, VenueStats>>;
  listCities(): Promise<{ city: string; state: string }[]>;

  // ---- rankings
  getRankings(q: RankingQuery): Promise<RankingRow[]>;

  // ---- reviews
  listReviews(q: ReviewQuery): Promise<ReviewWithMeta[]>;
  getMyReview(venueId: string): Promise<VenueReview | null>;
  upsertReview(input: ReviewInput): Promise<VenueReview>;
  deleteMyReview(reviewId: string): Promise<void>;
  listRevisions(reviewId: string): Promise<ReviewRevision[]>;
  toggleLike(reviewId: string): Promise<boolean>;
  reportReview(reviewId: string, reason: string): Promise<void>;

  // ---- events
  /** Somente festas públicas; campos ocultos chegam mascarados pelo servidor. */
  listEvents(filter?: EventFilter): Promise<EventWithVenue[]>;
  /** Busca pela slug pública (ou id, quando o nome está oculto). */
  getEvent(slug: string): Promise<EventWithVenue | null>;
  listEventReviews(eventId: string): Promise<EventReviewWithMeta[]>;
  upsertEventReview(eventId: string, rating: number, comment: string): Promise<void>;

  // ---- favorites
  listFavorites(userId: string): Promise<Favorite[]>;
  toggleFavorite(target: { venueId?: string; eventId?: string }): Promise<boolean>;

  // ---- profiles
  getProfileByUsername(username: string): Promise<Profile | null>;
  updateProfile(patch: Partial<Pick<Profile, 'full_name' | 'username' | 'city' | 'bio' | 'avatar_url'>>): Promise<Profile>;
  getUserStats(userId: string): Promise<UserStats>;
  uploadImage(file: File, bucket: ImageBucket): Promise<string>;

  // ---- prova social
  /** Compradores distintos com pedido pago (somente o número agregado). null = indisponível. */
  getBuyersCount(): Promise<number | null>;

  // ---- newsletter
  subscribeNewsletter(email: string): Promise<'created' | 'exists'>;

  // ---- admin
  getSettings(): Promise<PlatformSettings>;
  admin: {
    metrics(): Promise<AdminMetrics>;
    upsertVenue(v: Partial<Venue> & { name: string }): Promise<Venue>;
    deleteVenue(id: string): Promise<void>;
    /** Todas as festas (super admin), com os valores reais. */
    listEvents(): Promise<EventWithVenue[]>;
    upsertEvent(e: Partial<EventItem> & { name: string; venue_id: string }): Promise<EventItem>;
    deleteEvent(id: string): Promise<void>;
    listProfiles(): Promise<(Profile & { review_count: number })[]>;
    setRole(userId: string, role: UserRole): Promise<void>;
    listReports(): Promise<ReportWithMeta[]>;
    resolveReport(reportId: string, action: 'dismiss' | 'hide_review'): Promise<void>;
    setReviewStatus(reviewId: string, status: ReviewStatus): Promise<void>;
    /** Importa avaliações reais do pré-lançamento (tudo ou nada). Linhas já validadas por parseReviewImport. */
    importReviews(rows: ReviewImportRow[]): Promise<ImportResult>;
    listNewsletter(): Promise<NewsletterEntry[]>;
    deleteNewsletter(id: string): Promise<void>;
    updateSettings(s: PlatformSettings): Promise<void>;
    /** Apaga registros is_demo que tenham sido carregados no banco por seeds antigos. */
    removeDemoData(): Promise<void>;
  };
}
