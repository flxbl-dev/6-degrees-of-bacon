/**
 * FLXBL Movie Discovery Platform - TypeScript Interfaces
 * Schema: Movie Discovery Platform v1.0.0
 * 
 * Base URL: {YOUR_FLXBL_URL}/api/v1/dynamic
 * GraphQL URL: {YOUR_FLXBL_URL}/api/v1/dynamic-gql/{tenantId}
 * 
 * Authentication:
 *   Authorization: Bearer <your-api-key>
 */

// =============================================================================
// Entity Types
// =============================================================================

/**
 * A film in the database
 */
export interface Movie {
  id: string;
  title: string;
  releaseYear: number;
  runtime?: number;
  plot?: string;
  posterUrl?: string;
  averageRating?: number;
  budget?: number;
  boxOffice?: number;
  tmdbId?: number;
  createdAt: string;
  updatedAt: string;
}

/**
 * An actor, director, or crew member
 */
export interface Person {
  id: string;
  name: string;
  bio?: string;
  birthDate?: string;
  birthPlace?: string;
  photoUrl?: string;
  knownFor?: string[];
  tmdbId?: number;
  createdAt: string;
  updatedAt: string;
}

/**
 * Platform user account
 */
export interface User {
  id: string;
  username: string;
  email: string;
  displayName?: string;
  avatarUrl?: string;
  joinedAt: string;
  favoriteGenres?: string[];
  createdAt: string;
  updatedAt: string;
}

/**
 * User review of a movie
 */
export interface Review {
  id: string;
  rating: number;
  title?: string;
  content?: string;
  spoilerWarning?: boolean;
  createdAt: string;
  likesCount?: number;
  updatedAt: string;
}

/**
 * Movie genre/category
 */
export interface Genre {
  id: string;
  name: string;
  description?: string;
  iconEmoji?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Movie collection or franchise
 */
export interface Collection {
  id: string;
  name: string;
  description?: string;
  posterUrl?: string;
  isOfficial?: boolean;
  createdAt: string;
  updatedAt: string;
}

// =============================================================================
// Relationship Property Types
// =============================================================================

/**
 * ACTED_IN relationship properties
 */
export interface ActedInProps {
  character?: string;
  billingOrder?: number;
  isLeadRole?: boolean;
}

/**
 * FOLLOWS relationship properties
 */
export interface FollowsProps {
  followedAt?: string;
}

/**
 * WATCHLIST relationship properties
 */
export interface WatchlistProps {
  addedAt?: string;
  priority?: number;
}

/**
 * WATCHED relationship properties
 */
export interface WatchedProps {
  watchedAt?: string;
  rewatchCount?: number;
}

/**
 * CONTAINS (Collection) relationship properties
 */
export interface ContainsProps {
  orderInCollection?: number;
}

// =============================================================================
// Extended Types with Relationships
// =============================================================================

export interface MovieWithCast extends Movie {
  cast: (Person & { actedIn: ActedInProps })[];
  directors: Person[];
  writers: Person[];
  genres: Genre[];
  reviews: (Review & { author?: User })[];
}

export interface PersonWithFilmography extends Person {
  actedIn: (Movie & { actedIn: ActedInProps })[];
  directed: Movie[];
  wrote: Movie[];
}

export interface UserWithActivity extends User {
  watchlist: (Movie & { watchlistProps: WatchlistProps })[];
  watched: (Movie & { watchedProps: WatchedProps })[];
  reviews: Review[];
  following: User[];
  followers: User[];
}

// =============================================================================
// Connection Path Types (for 6 Degrees feature)
// =============================================================================

export interface ConnectionStep {
  person: Person;
  movie: Movie;
  character?: string;
}

export interface ConnectionPath {
  startPerson: Person;
  endPerson: Person;
  steps: ConnectionStep[];
  degrees: number;
}

// =============================================================================
// Create/Update DTOs
// =============================================================================

export interface CreateMovieDto {
  title: string;
  releaseYear: number;
  runtime?: number;
  plot?: string;
  posterUrl?: string;
  averageRating?: number;
  budget?: number;
  boxOffice?: number;
  tmdbId?: number;
}

export interface CreatePersonDto {
  name: string;
  bio?: string;
  birthDate?: string;
  birthPlace?: string;
  photoUrl?: string;
  knownFor?: string[];
  tmdbId?: number;
}

export interface CreateUserDto {
  username: string;
  email: string;
  displayName?: string;
  avatarUrl?: string;
  joinedAt: string;
  favoriteGenres?: string[];
}

export interface CreateReviewDto {
  rating: number;
  title?: string;
  content?: string;
  spoilerWarning?: boolean;
  createdAt: string;
}

export interface CreateGenreDto {
  name: string;
  description?: string;
  iconEmoji?: string;
}

export interface CreateCollectionDto {
  name: string;
  description?: string;
  posterUrl?: string;
  isOfficial?: boolean;
}

// =============================================================================
// API Response Types
// =============================================================================

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface QueryOptions {
  where?: Record<string, unknown>;
  select?: string[];
  limit?: number;
  offset?: number;
  orderBy?: string;
  orderDirection?: 'ASC' | 'DESC';
  traverse?: TraverseOption[];
}

export interface TraverseOption {
  relationship: string;
  direction: 'in' | 'out' | 'both';
  where?: Record<string, unknown>;
  select?: string[];
}

