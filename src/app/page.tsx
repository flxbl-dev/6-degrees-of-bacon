import Link from "next/link";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MovieCarousel, FeaturedMovieCard } from "@/components/movie-carousel";
import { getMovies, getPersons } from "@/lib/flxbl-client";

export default async function HomePage() {
  // Fetch movies and persons from FLXBL
  const [movies, persons] = await Promise.all([
    getMovies(20),
    getPersons(),
  ]);

  // Create different movie lists from the fetched data
  const featuredMovies = movies.slice(0, 4);
  const heroMovie = featuredMovies[0];
  
  // Sort by rating for "top rated"
  const topRatedMovies = [...movies]
    .sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0))
    .slice(0, 10);
  
  // Sort by release year (most recent) for "trending"
  const trendingMovies = [...movies]
    .sort((a, b) => b.releaseYear - a.releaseYear)
    .slice(0, 10);
  
  // Classic films (before 2000)
  const classicMovies = movies.filter((m) => m.releaseYear < 2000);
  
  // More recent films
  const recentMovies = movies.filter((m) => m.releaseYear >= 2000);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[80vh] min-h-[600px] overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0">
          {heroMovie?.posterUrl && (
            <img
              src={heroMovie.posterUrl}
              alt=""
              className="w-full h-full object-cover object-top scale-105 blur-sm opacity-30"
            />
          )}
          <div className="absolute inset-0 hero-gradient" />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />
        </div>

        <div className="relative container mx-auto px-4 h-full flex items-center">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Hero Content */}
            <div className="space-y-6 max-w-xl">
              <div className="flex items-center gap-2 text-primary">
                <Sparkles className="w-5 h-5" />
                <span className="text-sm font-medium tracking-wide uppercase">
                  Discover Connections
                </span>
              </div>

              <h1 className="font-[family-name:var(--font-display)] text-5xl sm:text-6xl lg:text-7xl tracking-wide leading-none">
                <span className="text-gradient-gold">6 DEGREES</span>
                <br />
                <span className="text-foreground">OF KEVIN BACON</span>
              </h1>

              <p className="text-lg text-muted-foreground leading-relaxed">
                Explore the hidden connections between your favorite actors.
                Discover how any two Hollywood stars are linked through the
                movies they&apos;ve made together.
              </p>

              <div className="flex flex-wrap gap-4">
                <Link href="/discover">
                  <Button
                    size="lg"
                    className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    Find Connections
                  </Button>
                </Link>
              </div>

              {/* Stats - using real data */}
              <div className="flex gap-8 pt-4">
                <div>
                  <div className="text-2xl font-bold text-foreground">{movies.length}</div>
                  <div className="text-sm text-muted-foreground">Movies</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-foreground">{persons.length}</div>
                  <div className="text-sm text-muted-foreground">Actors</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-foreground">∞</div>
                  <div className="text-sm text-muted-foreground">
                    Connections
                  </div>
                </div>
              </div>
            </div>

            {/* Featured Movie Posters */}
            <div className="hidden lg:flex items-center justify-center gap-4 perspective-1000">
              {featuredMovies.map((movie, index) => (
                <div
                  key={movie.id}
                  className="w-36"
                  style={{
                    transform: `translateY(${index % 2 === 0 ? 0 : 20}px)`,
                  }}
                >
                  <FeaturedMovieCard movie={movie} index={index} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Movie Sections */}
      <div className="container mx-auto px-4 space-y-12 py-12">
        {/* Trending Now */}
        {trendingMovies.length > 0 && (
          <MovieCarousel
            title="Trending Now"
            movies={trendingMovies}
          />
        )}

        {/* Top Rated */}
        {topRatedMovies.length > 0 && (
          <MovieCarousel
            title="Top Rated"
            movies={topRatedMovies}
          />
        )}

        {/* Recent Films */}
        {recentMovies.length > 0 && (
          <MovieCarousel
            title="Recent Films"
            movies={recentMovies}
          />
        )}

        {/* Classic Films */}
        {classicMovies.length > 0 && (
          <MovieCarousel
            title="Classic Films"
            movies={classicMovies}
          />
        )}

        {/* CTA Section */}
        <section className="relative rounded-2xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-amber-900/30 via-purple-900/30 to-amber-900/30 bg-gradient-animate" />
          <div className="relative glass p-8 sm:p-12 text-center">
            <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl tracking-wide mb-4">
              <span className="text-gradient-gold">FIND THE CONNECTION</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto mb-6">
              Can you connect any two actors in 6 steps or less? Try our
              signature feature and discover the hidden links in Hollywood.
            </p>
            <Link href="/discover">
              <Button
                size="lg"
                className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
              >
                <Sparkles className="w-4 h-4" />
                Play 6 Degrees
              </Button>
            </Link>
          </div>
        </section>

      </div>
    </div>
  );
}
