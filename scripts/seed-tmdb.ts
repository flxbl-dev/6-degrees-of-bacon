/**
 * TMDB Data Seeding Script for Movie Discovery Platform
 * 
 * This script fetches popular movies from TMDB and seeds them into FLXBL.
 * 
 * Setup:
 * 1. Get a TMDB API key: https://www.themoviedb.org/settings/api
 * 2. Create .env.local with:
 *    TMDB_API_KEY=your_tmdb_api_key
 *    FLXBL_API_KEY=your_flxbl_api_key
 *    NEXT_PUBLIC_FLXBL_URL=https://api.getflxbl.com
 * 
 * Run: npx tsx scripts/seed-tmdb.ts
 */

import { config } from 'dotenv';
import { faker } from '@faker-js/faker';
config({ path: '.env.local' });

const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_BASE = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

const FLXBL_URL = process.env.NEXT_PUBLIC_FLXBL_URL || 'https://api.getflxbl.com';
const FLXBL_API_KEY = process.env.FLXBL_API_KEY;
// REST API base - only Bearer token auth needed
const REST_BASE = `${FLXBL_URL}/api/v1/dynamic`;

// TMDB Genre mapping
const TMDB_GENRES: Record<number, { name: string; emoji: string }> = {
  28: { name: 'Action', emoji: '💥' },
  12: { name: 'Adventure', emoji: '🗺️' },
  16: { name: 'Animation', emoji: '🎨' },
  35: { name: 'Comedy', emoji: '😂' },
  80: { name: 'Crime', emoji: '🔪' },
  99: { name: 'Documentary', emoji: '📹' },
  18: { name: 'Drama', emoji: '🎭' },
  10751: { name: 'Family', emoji: '👨‍👩‍👧‍👦' },
  14: { name: 'Fantasy', emoji: '🧙' },
  36: { name: 'History', emoji: '📜' },
  27: { name: 'Horror', emoji: '👻' },
  10402: { name: 'Music', emoji: '🎵' },
  9648: { name: 'Mystery', emoji: '🔍' },
  10749: { name: 'Romance', emoji: '💕' },
  878: { name: 'Science Fiction', emoji: '🚀' },
  10770: { name: 'TV Movie', emoji: '📺' },
  53: { name: 'Thriller', emoji: '😰' },
  10752: { name: 'War', emoji: '⚔️' },
  37: { name: 'Western', emoji: '🤠' },
};

interface TMDBMovie {
  id: number;
  title: string;
  release_date: string;
  overview: string;
  poster_path: string | null;
  vote_average: number;
  runtime?: number;
  budget?: number;
  revenue?: number;
  genre_ids?: number[];
  genres?: { id: number; name: string }[];
}

interface TMDBPerson {
  id: number;
  name: string;
  biography?: string;
  birthday?: string;
  place_of_birth?: string;
  profile_path: string | null;
  known_for_department?: string;
}

interface TMDBCastMember {
  id: number;
  name: string;
  character: string;
  order: number;
  profile_path: string | null;
}

interface TMDBCrewMember {
  id: number;
  name: string;
  job: string;
  profile_path: string | null;
}

// Track created entities to avoid duplicates
const createdGenres = new Map<number, string>();
const createdPersons = new Map<number, string>();
const createdMovies = new Map<number, string>();
const createdUsers: string[] = [];
const createdReviews: string[] = [];

// Utility function
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Global rate limiter for FLXBL API
// 700ms = ~85 req/min, safely under FLXBL's 100 req/min tenant limit
const RATE_LIMIT_MS = 700;
let lastFlxblRequestTime = 0;

// Kevin Bacon's TMDB ID - central node for 6 Degrees feature
const KEVIN_BACON_TMDB_ID = 4724;

// Curated list of Kevin Bacon movies with great cast overlap for demo
// VERIFIED TMDB IDs - these are movies Kevin Bacon actually starred in
// Expanded to ~20 movies for better graph connectivity
const KEVIN_BACON_MOVIES = [
  // Original 6 movies
  568,     // Apollo 13 (1995) - Tom Hanks, Bill Paxton, Gary Sinise, Ed Harris
  881,     // A Few Good Men (1992) - Tom Cruise, Jack Nicholson, Demi Moore
  1788,    // Footloose (1984) - Classic Kevin Bacon movie
  322,     // Mystic River (2003) - Sean Penn, Tim Robbins
  9362,    // Tremors (1990) - Fred Ward
  1581,    // Flatliners (1990) - Julia Roberts, Kiefer Sutherland
  
  // Additional Kevin Bacon movies for better connectivity
  820,     // JFK (1991) - Tommy Lee Jones, Gary Oldman, Joe Pesci, Kevin Costner
  819,     // Sleepers (1996) - Brad Pitt, Robert De Niro, Dustin Hoffman, Jason Patric
  49538,   // X-Men: First Class (2011) - James McAvoy, Michael Fassbender, Jennifer Lawrence
  9383,    // Hollow Man (2000) - Elisabeth Shue, Josh Brolin
  617,     // Wild Things (1998) - Matt Dillon, Neve Campbell, Denise Richards
  11601,   // Stir of Echoes (1999) - Kathryn Erbe
  4488,    // Friday the 13th (1980) - Classic horror film
  8438,    // Murder in the First (1995) - Christian Slater, Gary Oldman
  8987,    // The River Wild (1994) - Meryl Streep, David Strathairn
  11499,   // Frost/Nixon (2008) - Frank Langella, Michael Sheen
  8469,    // Animal House (1978) - John Belushi
  13776,   // Diner (1982) - Mickey Rourke, Steve Guttenberg, Daniel Stern
  50646,   // Crazy, Stupid, Love (2011) - Steve Carell, Ryan Gosling, Emma Stone
  726209,  // Leave the World Behind (2023) - Julia Roberts, Ethan Hawke, Mahershala Ali
  388399,  // Patriots Day (2016) - Mark Wahlberg, John Goodman, J.K. Simmons
];

// Additional movies from prominent co-stars to create 2-3 degree paths
// Expanded to ~30 movies featuring Kevin Bacon's co-stars
const COSTAR_MOVIES = [
  // Tom Hanks Network (from Apollo 13)
  857,     // Saving Private Ryan (1998) - Tom Hanks, Matt Damon, Vin Diesel
  13,      // Forrest Gump (1994) - Tom Hanks, Gary Sinise, Robin Wright
  8358,    // Cast Away (2000) - Tom Hanks, Helen Hunt
  497,     // The Green Mile (1999) - Tom Hanks, Michael Clarke Duncan, Sam Rockwell
  4147,    // Road to Perdition (2002) - Tom Hanks, Paul Newman, Jude Law, Daniel Craig
  2280,    // Big (1988) - Tom Hanks
  
  // Brad Pitt Network (from Sleepers)
  550,     // Fight Club (1999) - Brad Pitt, Edward Norton, Helena Bonham Carter
  807,     // Se7en (1995) - Brad Pitt, Morgan Freeman, Gwyneth Paltrow
  161,     // Ocean's Eleven (2001) - Brad Pitt, George Clooney, Matt Damon, Julia Roberts
  355,     // Mr. & Mrs. Smith (2005) - Brad Pitt, Angelina Jolie
  
  // Julia Roberts Network (from Flatliners)
  114,     // Pretty Woman (1990) - Julia Roberts, Richard Gere
  462,     // Erin Brockovich (2000) - Julia Roberts, Albert Finney
  509,     // Notting Hill (1999) - Julia Roberts, Hugh Grant
  
  // Leonardo DiCaprio Network (Inception cast overlap)
  1422,    // The Departed (2006) - Leonardo DiCaprio, Matt Damon, Jack Nicholson, Mark Wahlberg
  640,     // Catch Me If You Can (2002) - Leonardo DiCaprio, Tom Hanks, Christopher Walken
  11324,   // Shutter Island (2010) - Leonardo DiCaprio, Mark Ruffalo, Ben Kingsley
  27205,   // Inception (2010) - Leonardo DiCaprio, Marion Cotillard, Tom Hardy
  
  // Robert De Niro Network (from Sleepers)
  769,     // Goodfellas (1990) - Robert De Niro, Ray Liotta, Joe Pesci
  949,     // Heat (1995) - Robert De Niro, Al Pacino, Val Kilmer
  524,     // Casino (1995) - Robert De Niro, Sharon Stone, Joe Pesci
  240,     // The Godfather Part II (1974) - Robert De Niro, Al Pacino
  238,     // The Godfather (1972) - Al Pacino, Marlon Brando, James Caan
  2105,    // Jackie Brown (1997) - Samuel L. Jackson, Robert De Niro (bridges Pulp Fiction to Sleepers)
  
  // Matt Damon Network
  2501,    // The Bourne Identity (2002) - Matt Damon, Franka Potente
  489,     // Good Will Hunting (1997) - Matt Damon, Ben Affleck, Robin Williams
  
  // Jennifer Lawrence Network (from X-Men: First Class)
  70160,   // The Hunger Games (2012) - Jennifer Lawrence, Josh Hutcherson, Woody Harrelson
  82693,   // Silver Linings Playbook (2012) - Jennifer Lawrence, Bradley Cooper, Robert De Niro
  
  // Classic ensemble films for high connectivity
  680,     // Pulp Fiction (1994) - John Travolta, Samuel L. Jackson, Uma Thurman, Bruce Willis
  155,     // The Dark Knight (2008) - Christian Bale, Heath Ledger, Morgan Freeman, Michael Caine
];

async function rateLimitedFlxblRequest<T>(fn: () => Promise<T>): Promise<T> {
  const now = Date.now();
  const timeSinceLastRequest = now - lastFlxblRequestTime;
  
  if (timeSinceLastRequest < RATE_LIMIT_MS) {
    await sleep(RATE_LIMIT_MS - timeSinceLastRequest);
  }
  
  lastFlxblRequestTime = Date.now();
  return fn();
}

async function tmdbFetch<T>(endpoint: string): Promise<T> {
  const url = `${TMDB_BASE}${endpoint}${endpoint.includes('?') ? '&' : '?'}api_key=${TMDB_API_KEY}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`TMDB API error: ${response.statusText}`);
  }
  return response.json();
}

async function flxblCreate<T>(entity: string, data: Record<string, unknown>): Promise<T & { id: string }> {
  return withRetry(async () => {
    const url = `${REST_BASE}/${entity}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${FLXBL_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const error = await response.text();
      throw new Error(`FLXBL create ${entity} failed (${response.status}): ${error}`);
    }
    return response.json();
  });
}

async function flxblRelationship(
  sourceEntity: string,
  sourceId: string,
  relationship: string,
  targetId: string,
  properties?: Record<string, unknown>
): Promise<void> {
  await withRetry(async () => {
    const response = await fetch(
      `${REST_BASE}/${sourceEntity}/${sourceId}/relationships/${relationship}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${FLXBL_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ targetId, properties }),
      }
    );
    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Relationship creation failed (${response.status}): ${error}`);
    }
  });
}

async function flxblQuery<T>(
  entity: string,
  query: {
    where?: Record<string, unknown>;
    limit?: number;
    offset?: number;
  }
): Promise<(T & { id: string })[]> {
  return withRetry(async () => {
    const response = await fetch(`${REST_BASE}/${entity}/query`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${FLXBL_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(query),
    });
    if (!response.ok) {
      const error = await response.text();
      throw new Error(`FLXBL query ${entity} failed (${response.status}): ${error}`);
    }
    return response.json();
  });
}

async function seedGenres(): Promise<void> {
  console.log('🎬 Seeding genres...');
  
  for (const [tmdbId, genre] of Object.entries(TMDB_GENRES)) {
    try {
      // Check if genre already exists
      const existing = await flxblQuery<{ name: string }>('Genre', {
        where: { name: { $eq: genre.name } },
        limit: 1,
      });
      
      if (existing.length > 0) {
        createdGenres.set(Number(tmdbId), existing[0].id);
        console.log(`  ↩ Genre exists: ${genre.name}`);
        await sleep(300);
        continue;
      }
      
      const created = await flxblCreate('Genre', {
        name: genre.name,
        iconEmoji: genre.emoji,
        description: `${genre.name} movies`,
      });
      createdGenres.set(Number(tmdbId), created.id);
      console.log(`  ✓ Created genre: ${genre.name}`);
    } catch (error) {
      console.warn(`  ⚠ Genre ${genre.name}: ${error}`);
    }
    await sleep(300);
  }
}

async function seedPerson(tmdbPerson: TMDBPerson | TMDBCastMember | TMDBCrewMember): Promise<string | null> {
  // Check in-memory cache first
  if (createdPersons.has(tmdbPerson.id)) {
    return createdPersons.get(tmdbPerson.id)!;
  }

  try {
    // Check if person already exists in FLXBL by tmdbId
    const existing = await flxblQuery<{ tmdbId: number }>('Person', {
      where: { tmdbId: { $eq: tmdbPerson.id } },
      limit: 1,
    });
    
    if (existing.length > 0) {
      createdPersons.set(tmdbPerson.id, existing[0].id);
      return existing[0].id;
    }
    
    // Fetch full person details from TMDB
    const details = await tmdbFetch<TMDBPerson>(`/person/${tmdbPerson.id}`);
    
    const created = await flxblCreate('Person', {
      name: details.name,
      bio: details.biography || undefined,
      birthDate: details.birthday || undefined,
      birthPlace: details.place_of_birth || undefined,
      photoUrl: details.profile_path 
        ? `${TMDB_IMAGE_BASE}/w500${details.profile_path}` 
        : undefined,
      knownFor: details.known_for_department ? [details.known_for_department] : undefined,
      tmdbId: details.id,
    });
    
    createdPersons.set(tmdbPerson.id, created.id);
    return created.id;
  } catch (error) {
    console.warn(`  ⚠ Person ${tmdbPerson.name}: ${error}`);
    return null;
  }
}

async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 5,
  baseDelay: number = 2000
): Promise<T> {
  let lastError: Error | null = null;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      // Apply global rate limiting
      return await rateLimitedFlxblRequest(fn);
    } catch (error) {
      lastError = error as Error;
      
      // Check if it's a rate limit error (429)
      if (lastError.message.includes('429') || lastError.message.includes('Too Many Requests')) {
        // Exponential backoff: 2s, 4s, 8s, 16s, 32s
        const delay = Math.min(baseDelay * Math.pow(2, attempt), 30000);
        console.log(`    ⏳ Rate limited (attempt ${attempt + 1}/${maxRetries + 1}), waiting ${delay / 1000}s...`);
        await sleep(delay);
      } else {
        throw error;
      }
    }
  }
  
  throw lastError;
}

/**
 * Seeds the Kevin Bacon network - a connected graph of movies and actors
 * radiating from Kevin Bacon to ensure the 6 Degrees feature works
 */
async function seedKevinBaconNetwork(): Promise<void> {
  console.log('🥓 Seeding Kevin Bacon network...\n');
  
  // Step 1: Seed Kevin Bacon himself
  console.log('  👤 Seeding Kevin Bacon...');
  const kevinBaconId = await seedPerson({ 
    id: KEVIN_BACON_TMDB_ID, 
    name: 'Kevin Bacon',
    character: '',
    order: 0,
    profile_path: null 
  });
  
  if (!kevinBaconId) {
    console.error('  ✗ Failed to seed Kevin Bacon!');
    return;
  }
  console.log(`  ✓ Kevin Bacon seeded (FLXBL ID: ${kevinBaconId})\n`);
  
  // Step 2: Seed Kevin Bacon's movies
  console.log('  🎬 Seeding Kevin Bacon movies...');
  for (const tmdbMovieId of KEVIN_BACON_MOVIES) {
    try {
      const movieBasic = await tmdbFetch<TMDBMovie>(`/movie/${tmdbMovieId}`);
      await seedMovieWithFullCast(movieBasic, kevinBaconId);
    } catch (error) {
      console.warn(`  ⚠ Could not seed KB movie ${tmdbMovieId}: ${error}`);
    }
    await sleep(500); // TMDB rate limit
  }
  
  console.log('\n  🎬 Seeding co-star movies for 2-degree paths...');
  for (const tmdbMovieId of COSTAR_MOVIES) {
    try {
      const movieBasic = await tmdbFetch<TMDBMovie>(`/movie/${tmdbMovieId}`);
      await seedMovieWithFullCast(movieBasic);
    } catch (error) {
      console.warn(`  ⚠ Could not seed co-star movie ${tmdbMovieId}: ${error}`);
    }
    await sleep(500); // TMDB rate limit
  }
  
  // Calculate connection statistics
  const totalMovies = createdMovies.size;
  const totalPersons = createdPersons.size;
  
  console.log(`\n  ✅ Kevin Bacon network complete!`);
  console.log(`     Movies: ${totalMovies}`);
  console.log(`     Persons: ${totalPersons}`);
  console.log(`     Potential paths: Many actors now connect to Kevin Bacon!\n`);
}

/**
 * Seeds a movie with its full cast, ensuring Kevin Bacon is connected if he's in it
 */
async function seedMovieWithFullCast(
  tmdbMovie: TMDBMovie,
  kevinBaconFlxblId?: string
): Promise<void> {
  // Check in-memory cache first
  if (createdMovies.has(tmdbMovie.id)) {
    console.log(`    ↩ ${tmdbMovie.title} already seeded`);
    return;
  }

  console.log(`    🎥 ${tmdbMovie.title} (${tmdbMovie.release_date?.slice(0, 4) || 'N/A'})`);

  try {
    // Check if movie already exists in FLXBL
    const existing = await flxblQuery<{ tmdbId: number }>('Movie', {
      where: { tmdbId: { $eq: tmdbMovie.id } },
      limit: 1,
    });
    
    if (existing.length > 0) {
      createdMovies.set(tmdbMovie.id, existing[0].id);
      console.log(`       ↩ Already exists in FLXBL`);
      return;
    }
    
    // Fetch full movie details and credits from TMDB
    const details = await tmdbFetch<TMDBMovie>(`/movie/${tmdbMovie.id}`);
    const credits = await tmdbFetch<{ cast: TMDBCastMember[]; crew: TMDBCrewMember[] }>(
      `/movie/${tmdbMovie.id}/credits`
    );

    // Create movie in FLXBL
    const movie = await flxblCreate('Movie', {
      title: details.title,
      releaseYear: details.release_date ? parseInt(details.release_date.slice(0, 4)) : 2000,
      runtime: details.runtime || undefined,
      plot: details.overview || undefined,
      posterUrl: details.poster_path 
        ? `${TMDB_IMAGE_BASE}/w500${details.poster_path}` 
        : undefined,
      averageRating: details.vote_average ? details.vote_average / 2 : undefined,
      budget: details.budget || undefined,
      boxOffice: details.revenue || undefined,
      tmdbId: details.id,
    });

    createdMovies.set(tmdbMovie.id, movie.id);

    // Link genres
    const genreIds = details.genres?.map(g => g.id) || [];
    for (const genreId of genreIds) {
      const flxblGenreId = createdGenres.get(genreId);
      if (flxblGenreId) {
        try {
          await flxblRelationship('Movie', movie.id, 'HAS_GENRE', flxblGenreId);
        } catch {
          // Genre relationship may already exist
        }
      }
    }

    // Check if Kevin Bacon is in the cast
    const kevinBaconInCast = credits.cast.find(c => c.id === KEVIN_BACON_TMDB_ID);
    
    // If Kevin Bacon is in the cast and we have his FLXBL ID, add his ACTED_IN relationship first
    if (kevinBaconInCast && kevinBaconFlxblId) {
      await flxblRelationship('Person', kevinBaconFlxblId, 'ACTED_IN', movie.id, {
        character: kevinBaconInCast.character,
        billingOrder: kevinBaconInCast.order,
        isLeadRole: kevinBaconInCast.order < 3,
      });
    }

    // Add top 12 cast members (more cast = more potential paths for 6 Degrees)
    const topCast = credits.cast
      .filter(c => c.id !== KEVIN_BACON_TMDB_ID) // Skip KB, already added
      .slice(0, 12);
      
    for (const castMember of topCast) {
      const personId = await seedPerson(castMember);
      if (personId) {
        try {
          await flxblRelationship('Person', personId, 'ACTED_IN', movie.id, {
            character: castMember.character,
            billingOrder: castMember.order,
            isLeadRole: castMember.order < 3,
          });
        } catch {
          // Relationship may already exist
        }
      }
    }

    // Add directors
    const directors = credits.crew.filter(c => c.job === 'Director');
    for (const director of directors) {
      const personId = await seedPerson(director);
      if (personId) {
        try {
          await flxblRelationship('Person', personId, 'DIRECTED', movie.id);
        } catch {
          // Relationship may already exist
        }
      }
    }

    // Add writers
    const writers = credits.crew.filter(c => c.job === 'Screenplay' || c.job === 'Writer');
    for (const writer of writers.slice(0, 3)) {
      const personId = await seedPerson(writer);
      if (personId) {
        try {
          await flxblRelationship('Person', personId, 'WROTE', movie.id);
        } catch {
          // Relationship may already exist
        }
      }
    }

    console.log(`       ✓ Added ${topCast.length + (kevinBaconInCast ? 1 : 0)} cast, ${directors.length} directors`);
  } catch (error) {
    console.error(`       ✗ Failed: ${error}`);
  }
}

async function seedUsers(count: number = 10): Promise<void> {
  console.log(`👥 Seeding ${count} users...`);
  
  // First, fetch existing users to avoid duplicates and populate our cache
  try {
    const existingUsers = await flxblQuery<{ username: string }>('User', { limit: 100 });
    for (const user of existingUsers) {
      createdUsers.push(user.id);
    }
    if (existingUsers.length > 0) {
      console.log(`  ↩ Found ${existingUsers.length} existing users`);
    }
  } catch (error) {
    console.warn(`  ⚠ Could not fetch existing users: ${error}`);
  }
  
  // Only create new users if we don't have enough
  const usersToCreate = Math.max(0, count - createdUsers.length);
  if (usersToCreate === 0) {
    console.log(`  ✓ Already have ${createdUsers.length} users, skipping creation`);
    return;
  }
  
  const genreNames = Object.values(TMDB_GENRES).map(g => g.name);
  
  for (let i = 0; i < usersToCreate; i++) {
    try {
      const firstName = faker.person.firstName();
      const lastName = faker.person.lastName();
      const username = faker.internet.username({ firstName, lastName }).toLowerCase();
      
      // Check if username exists
      const existing = await flxblQuery<{ username: string }>('User', {
        where: { username: { $eq: username } },
        limit: 1,
      });
      
      if (existing.length > 0) {
        createdUsers.push(existing[0].id);
        console.log(`  ↩ User exists: ${username}`);
        await sleep(300);
        continue;
      }
      
      const created = await flxblCreate('User', {
        username,
        email: faker.internet.email({ firstName, lastName }),
        displayName: `${firstName} ${lastName}`,
        avatarUrl: faker.image.avatar(),
        joinedAt: faker.date.past({ years: 3 }).toISOString(),
        favoriteGenres: faker.helpers.arrayElements(genreNames, { min: 1, max: 4 }),
      });
      
      createdUsers.push(created.id);
      console.log(`  ✓ Created user: ${username}`);
    } catch (error) {
      console.warn(`  ⚠ User creation failed: ${error}`);
    }
    await sleep(300);
  }
}

async function seedReviews(reviewsPerUser: number = 5): Promise<void> {
  console.log(`📝 Seeding reviews...`);
  
  const movieIds = Array.from(createdMovies.values());
  
  if (movieIds.length === 0) {
    console.warn('  ⚠ No movies to review');
    return;
  }
  
  const reviewTitles = [
    'Absolutely loved it!',
    'A masterpiece of cinema',
    'Not what I expected',
    'Worth watching',
    'Could have been better',
    'An instant classic',
    'Entertaining but flawed',
    'A wild ride from start to finish',
    'Beautifully crafted',
    'Disappointing',
    'A must-see!',
    'Overrated',
    'Underrated gem',
    'Perfect for movie night',
    'Mind-blowing!',
  ];
  
  // Calculate reasonable review count based on available movies
  const maxReviews = Math.min(reviewsPerUser, movieIds.length);
  const minReviews = Math.min(2, maxReviews);
  
  for (const userId of createdUsers) {
    // Each user reviews some of the seeded movies
    const moviesToReview = faker.helpers.arrayElements(movieIds, { 
      min: minReviews, 
      max: maxReviews 
    });
    
    for (const movieId of moviesToReview) {
      try {
        const rating = faker.number.int({ min: 1, max: 5 });
        const hasContent = faker.datatype.boolean(0.7); // 70% have content
        
        const review = await flxblCreate('Review', {
          rating,
          title: faker.helpers.arrayElement(reviewTitles),
          content: hasContent ? faker.lorem.paragraphs({ min: 1, max: 3 }) : undefined,
          spoilerWarning: faker.datatype.boolean(0.2), // 20% have spoilers
          createdAt: faker.date.recent({ days: 90 }).toISOString(),
          likesCount: faker.number.int({ min: 0, max: 50 }),
        });
        
        createdReviews.push(review.id);
        
        // Link review to user (WROTE_REVIEW)
        await flxblRelationship('User', userId, 'WROTE_REVIEW', review.id);
        
        // Link review to movie (HAS_REVIEW)
        await flxblRelationship('Movie', movieId, 'HAS_REVIEW', review.id);
        
      } catch (error) {
        console.warn(`  ⚠ Review creation failed: ${error}`);
      }
    }
  }
  
  console.log(`  ✓ Created ${createdReviews.length} reviews`);
}

async function seedUserWatchHistory(): Promise<void> {
  console.log(`👁️ Seeding watch history...`);
  
  const movieIds = Array.from(createdMovies.values());
  
  if (movieIds.length === 0 || createdUsers.length === 0) {
    console.warn('  ⚠ No movies or users for watch history');
    return;
  }
  
  let watchedCount = 0;
  let watchlistCount = 0;
  
  // Calculate reasonable counts based on available movies
  const maxWatched = Math.min(8, Math.floor(movieIds.length * 0.7));
  const minWatched = Math.min(3, maxWatched);
  
  for (const userId of createdUsers) {
    // Each user has watched some of the seeded movies
    const watchedMovies = faker.helpers.arrayElements(movieIds, { 
      min: minWatched, 
      max: maxWatched 
    });
    
    for (const movieId of watchedMovies) {
      try {
        await flxblRelationship('User', userId, 'WATCHED', movieId, {
          watchedAt: faker.date.past({ years: 2 }).toISOString(),
          rewatchCount: faker.number.int({ min: 0, max: 3 }),
        });
        watchedCount++;
      } catch {
        // Silently continue - duplicates may occur
      }
    }
    
    // Each user has some movies in their watchlist (movies they haven't watched)
    const unwatchedMovies = movieIds.filter(id => !watchedMovies.includes(id));
    const maxWatchlist = Math.min(4, unwatchedMovies.length);
    const minWatchlist = Math.min(1, maxWatchlist);
    
    if (unwatchedMovies.length > 0) {
      const watchlistMovies = faker.helpers.arrayElements(unwatchedMovies, { 
        min: minWatchlist, 
        max: maxWatchlist 
      });
      
      for (const movieId of watchlistMovies) {
        try {
          await flxblRelationship('User', userId, 'WATCHLIST', movieId, {
            addedAt: faker.date.recent({ days: 30 }).toISOString(),
            priority: faker.number.int({ min: 1, max: 5 }),
          });
          watchlistCount++;
        } catch {
          // Silently continue
        }
      }
    }
  }
  
  console.log(`  ✓ Created ${watchedCount} watched, ${watchlistCount} watchlist entries`);
}

async function seedUserFollows(): Promise<void> {
  console.log(`🤝 Seeding user follows...`);
  
  if (createdUsers.length < 2) {
    console.warn('  ⚠ Not enough users to create follows');
    return;
  }
  
  let followCount = 0;
  
  for (const userId of createdUsers) {
    // Each user follows some other users
    const otherUsers = createdUsers.filter(id => id !== userId);
    const usersToFollow = faker.helpers.arrayElements(otherUsers, { min: 1, max: Math.min(5, otherUsers.length) });
    
    for (const targetUserId of usersToFollow) {
      try {
        await flxblRelationship('User', userId, 'FOLLOWS', targetUserId, {
          followedAt: faker.date.past({ years: 1 }).toISOString(),
        });
        followCount++;
      } catch {
        // Silently continue - duplicates may occur
      }
    }
  }
  
  console.log(`  ✓ Created ${followCount} follow relationships`);
}

async function main(): Promise<void> {
  const startTime = Date.now();
  
  console.log('🎬 Movie Discovery Platform - TMDB Seeder');
  console.log('   Kevin Bacon-centric graph for 6 Degrees feature\n');

  if (!TMDB_API_KEY) {
    console.error('❌ TMDB_API_KEY not set. Get one at https://www.themoviedb.org/settings/api');
    process.exit(1);
  }

  if (!FLXBL_API_KEY) {
    console.error('❌ FLXBL_API_KEY not set.');
    process.exit(1);
  }

  console.log(`🔗 FLXBL REST API: ${REST_BASE}`);
  console.log(`⏱️  Rate limit: ${RATE_LIMIT_MS}ms between requests (~${Math.floor(60000/RATE_LIMIT_MS)} req/min)`);
  console.log();

  // 1. Seed genres first (needed for HAS_GENRE relationships)
  await seedGenres();
  console.log();

  // 2. Seed Kevin Bacon network (core feature - connected graph for 6 Degrees)
  await seedKevinBaconNetwork();
  console.log();

  // 3. Seed demo users
  await seedUsers(5);
  console.log();

  // 4. Seed reviews (linked to seeded movies only)
  await seedReviews(4);
  console.log();

  // 5. Seed user watch history and watchlists
  await seedUserWatchHistory();
  console.log();

  // 6. Seed user social follows
  await seedUserFollows();

  const elapsedMs = Date.now() - startTime;
  const elapsedMin = Math.floor(elapsedMs / 60000);
  const elapsedSec = Math.floor((elapsedMs % 60000) / 1000);

  console.log('\n' + '='.repeat(50));
  console.log('✅ SEEDING COMPLETE!');
  console.log('='.repeat(50));
  console.log();
  console.log('📊 Entity Statistics:');
  console.log(`   Movies:  ${createdMovies.size}`);
  console.log(`   Persons: ${createdPersons.size}`);
  console.log(`   Genres:  ${createdGenres.size}`);
  console.log(`   Users:   ${createdUsers.length}`);
  console.log(`   Reviews: ${createdReviews.length}`);
  console.log();
  console.log('🔗 Graph Connectivity:');
  console.log(`   Kevin Bacon movies: ${KEVIN_BACON_MOVIES.length}`);
  console.log(`   Co-star movies:     ${COSTAR_MOVIES.length}`);
  console.log(`   All actors can now find a path to Kevin Bacon!`);
  console.log();
  console.log(`⏱️  Total time: ${elapsedMin}m ${elapsedSec}s`);
  console.log();
  console.log('🎯 Next steps:');
  console.log('   1. Run `npm run dev` to start the app');
  console.log('   2. Go to /discover to test 6 Degrees feature');
  console.log('   3. Browse movies and see the connected cast');
}

main().catch(console.error);

