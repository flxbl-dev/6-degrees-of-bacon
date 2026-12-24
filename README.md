# 6 Degrees of Kevin Bacon - Movie Discovery Platform

A stunning movie discovery platform that demonstrates the power of graph-native backends. Built with **FLXBL** (Graph BaaS), **Next.js 16**, and **Tailwind CSS**.

> **Legacy demo (December 2025).** This app was built for the first FLXBL launch and is kept as a reference. FLXBL is now an invite-only managed beta — request access at [getflxbl.com](https://getflxbl.com). Run it locally against your own FLXBL workspace; the old `flxbl.dev` hosts are offline.

## The Graph-Native Advantage

Traditional SQL databases struggle with relationship-heavy queries. Finding connections between actors through movies requires recursive CTEs, multiple JOINs, and complex logic. With FLXBL's graph-native backend, relationships are first-class citizens:

- **GraphQL with Connection Fields** — Fetch related entities and relationship properties in a single query
- **REST Relationship Endpoints** — Traverse edges directly: `GET /Person/{id}/relationships/ACTED_IN`
- **No N+1 Problems** — Graph traversal is optimized at the database level

```graphql
# Get an actor's movies with their character names in one call
query {
  person(id: "kevin-bacon") {
    moviesConnection {
      edges {
        character        # Relationship property
        node { title }   # Related entity
      }
    }
  }
}
```

## Features

- **6 Degrees Finder** - Find the shortest path between any two actors
- **Movie Discovery** - Browse trending, top-rated, and classic films
- **Actor Profiles** - Explore filmographies and frequent collaborators
- **Rich Movie Details** - Cast, crew, reviews, and recommendations
- **Stunning Dark Theme** - Cinematic design with smooth animations

## Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | [FLXBL](https://getflxbl.com) - Graph-Native BaaS |
| Frontend | Next.js 16 (App Router) |
| Styling | Tailwind CSS + shadcn/ui |
| Data Fetching | GraphQL + REST (hybrid) |
| State | TanStack Query |

## Getting Started

### Prerequisites

- Node.js 20.9+ (tested with Node 24.24.0)
- A FLXBL workspace — FLXBL is an invite-only managed beta; request access at [getflxbl.com](https://getflxbl.com)
- TMDB API key ([get one](https://www.themoviedb.org/settings/api))

### Installation

1. Clone the repository:
```bash
git clone https://github.com/flxbl-dev/6-degrees-of-bacon.git
cd 6-degrees-of-bacon
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

Edit `.env.local` with your credentials:
```env
# FLXBL Configuration
NEXT_PUBLIC_FLXBL_URL=https://api.getflxbl.com
NEXT_PUBLIC_FLXBL_TENANT_ID=your_tenant_id
FLXBL_API_KEY=your_api_key

# TMDB API (for seeding)
TMDB_API_KEY=your_tmdb_api_key
```

4. Seed the database with movie data:
```bash
npm run seed
```

5. Start the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

> **Build note:** Next.js prerenders the pages at build time. `npm run build` needs the
> env vars above set, the FLXBL API reachable and the tenant seeded — otherwise the
> build fails on the data fetch. `npm run dev` shows the same error state when the
> tenant is unreachable.

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Home - featured movies
│   ├── movie/[id]/page.tsx   # Movie detail + cast + reviews
│   ├── person/[id]/page.tsx  # Person filmography
│   ├── discover/page.tsx     # 6 Degrees finder (showstopper)
│   └── layout.tsx
├── components/
│   ├── movie-card.tsx
│   ├── person-card.tsx
│   ├── movie-carousel.tsx
│   ├── rating-stars.tsx
│   └── ui/                   # shadcn/ui components
├── lib/
│   ├── flxbl-client.ts       # FLXBL client + bi-directional BFS
│   ├── queries.ts            # GraphQL queries
│   ├── types.ts              # TypeScript interfaces
│   └── sample-data.ts        # Demo data
└── scripts/
    └── seed-tmdb.ts          # Data seeding script
```

## FLXBL Schema

To run this project, you need to create a schema in FLXBL with **6 entities** and **11 relationships**. Below is the complete specification.
No machine-readable schema file is checked in — create the schema in the FLXBL admin
UI at [app.getflxbl.com](https://app.getflxbl.com) using this specification.

### Entities

#### Movie
A film in the database.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| title | STRING | Yes | Movie title |
| releaseYear | NUMBER | Yes | Year of release |
| runtime | NUMBER | No | Runtime in minutes |
| plot | TEXT | No | Movie plot summary |
| posterUrl | STRING | No | URL to movie poster |
| averageRating | FLOAT | No | Average user rating (1-10) |
| budget | NUMBER | No | Production budget |
| boxOffice | NUMBER | No | Box office earnings |
| tmdbId | NUMBER | No | TMDB external ID |

#### Person
An actor, director, or crew member.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | STRING | Yes | Full name |
| bio | TEXT | No | Biography |
| birthDate | DATETIME | No | Date of birth |
| birthPlace | STRING | No | Place of birth |
| photoUrl | STRING | No | Profile photo URL |
| knownFor | STRING_ARRAY | No | Known for roles/work |
| tmdbId | NUMBER | No | TMDB external ID |

#### User
Platform user account.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| username | STRING | Yes | Unique username |
| email | STRING | Yes | Email address |
| displayName | STRING | No | Display name |
| avatarUrl | STRING | No | Avatar image URL |
| joinedAt | DATETIME | Yes | Account creation date |
| favoriteGenres | STRING_ARRAY | No | Favorite genre names |

#### Review
User review of a movie.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| rating | FLOAT | Yes | Rating 1-5 |
| title | STRING | No | Review title |
| content | TEXT | No | Review text |
| spoilerWarning | BOOLEAN | No | Contains spoilers |
| createdAt | DATETIME | Yes | Review creation date |
| likesCount | NUMBER | No | Number of likes |

#### Genre
Movie genre/category.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | STRING | Yes | Genre name |
| description | TEXT | No | Genre description |
| iconEmoji | STRING | No | Emoji icon |

#### Collection
Movie collection or franchise.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | STRING | Yes | Collection name |
| description | TEXT | No | Collection description |
| posterUrl | STRING | No | Collection poster |
| isOfficial | BOOLEAN | No | Official franchise vs user-created |

### Relationships

| Relationship | From | To | Cardinality | Properties |
|--------------|------|-----|-------------|------------|
| **ACTED_IN** | Person | Movie | Many-to-Many | `character` (STRING), `billingOrder` (NUMBER), `isLeadRole` (BOOLEAN) |
| DIRECTED | Person | Movie | Many-to-Many | - |
| WROTE | Person | Movie | Many-to-Many | - |
| HAS_GENRE | Movie | Genre | Many-to-Many | - |
| WROTE_REVIEW | User | Review | One-to-Many | - |
| HAS_REVIEW | Movie | Review | One-to-Many | - |
| FOLLOWS | User | User | Many-to-Many | `followedAt` (DATETIME) |
| WATCHLIST | User | Movie | Many-to-Many | `addedAt` (DATETIME), `priority` (NUMBER) |
| WATCHED | User | Movie | Many-to-Many | `watchedAt` (DATETIME), `rewatchCount` (NUMBER) |
| CONTAINS | Collection | Movie | One-to-Many | `orderInCollection` (NUMBER) |
| CURATED | User | Collection | One-to-Many | - |

> **Note:** The `ACTED_IN` relationship is the key relationship for the 6 Degrees feature. Its `character` property stores which role the person played in each movie.

## The "6 Degrees" Algorithm

The signature feature uses **Bi-directional BFS** to find the shortest path between actors efficiently.

### How It Works

Instead of searching from Actor A all the way to Actor B (which explodes exponentially), we search from **both ends simultaneously** and meet in the middle:

```
Actor A ──────────────> <────────────── Actor B
       Forward BFS        Backward BFS
                    ↓
              Meeting Point!
```

This reduces complexity from **O(b^d)** to **O(2 × b^(d/2))** where:
- `b` = branching factor (~50 co-stars per person)
- `d` = degrees of separation

### FLXBL Hybrid Approach

We use both GraphQL and REST APIs for optimal performance:

**1. GraphQL for Movie Fetching** (single call with relationship properties):
```graphql
query GetPersonMovies($personId: ID!) {
  person(id: $personId) {
    moviesConnection {
      edges {
        character
        node { id title releaseYear }
      }
    }
  }
}
```

**2. REST for Movie Cast** (parallelized with Promise.all):
```
GET /Person/{id}/relationships/ACTED_IN?direction=out  # Get movies
GET /Movie/{id}/relationships/ACTED_IN?direction=in    # Get co-stars
```

### Performance Results

| Degrees | Traditional BFS | Bi-directional |
|---------|-----------------|----------------|
| 1       | ~0.8s           | ~0.6s          |
| 2       | ~4.2s           | ~1.9s          |
| 3       | ~30s+           | ~3s            |

### Why Graph-Native?

In SQL, this would require recursive CTEs, multiple self-joins, path tracking to avoid cycles, and complex optimization. With FLXBL's graph-native backend, relationships are first-class citizens—traversing `ACTED_IN` edges is native and fast.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run seed` | Seed database with TMDB data |
| `npm run lint` | Run ESLint |

## Getting a TMDB API Key

1. Go to [TMDB](https://www.themoviedb.org/signup) and create an account
2. Navigate to Settings → API
3. Click "Create" under API Key
4. Copy the API Key (v3 auth)
5. Add to your `.env.local` file

## License

MIT

## Credits

- Movie data provided by [TMDB](https://www.themoviedb.org/)
- Built with [FLXBL](https://getflxbl.com) - Graph-Native Backend as a Service
- UI components from [shadcn/ui](https://ui.shadcn.com/)
