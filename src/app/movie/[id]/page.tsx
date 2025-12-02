import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Clock,
  Calendar,
  Star,
  Plus,
  Play,
  Share2,
  Heart,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RatingDisplay, RatingStars } from "@/components/rating-stars";
import { PersonCard } from "@/components/person-card";
import { CastSection } from "@/components/cast-section";
import { MovieCard } from "@/components/movie-card";
import {
  getMovieById,
  getMovieCast,
  getMovieDirectors,
  getMovieGenres,
  getMovies,
} from "@/lib/flxbl-client";

interface MoviePageProps {
  params: Promise<{ id: string }>;
}

export default async function MoviePage({ params }: MoviePageProps) {
  const { id } = await params;
  
  // Fetch movie data from FLXBL
  const movie = await getMovieById(id);

  if (!movie) {
    notFound();
  }

  // Fetch related data in parallel
  const [cast, directors, genres, allMovies] = await Promise.all([
    getMovieCast(id),
    getMovieDirectors(id),
    getMovieGenres(id),
    getMovies(20),
  ]);

  // Get similar movies (exclude current movie)
  const similarMovies = allMovies.filter((m) => m.id !== movie.id).slice(0, 6);

  // Sample reviews (would come from FLXBL in production)
  const reviews = [
    {
      id: "1",
      rating: 5,
      title: "A masterpiece of cinema",
      content:
        "This movie redefined what was possible in filmmaking. The visuals, the story, everything comes together perfectly.",
      author: { name: "CinemaFan42", avatar: null },
      createdAt: "2024-01-15",
      likesCount: 234,
    },
    {
      id: "2",
      rating: 4.5,
      title: "Mind-bending brilliance",
      content:
        "Every time I watch this, I notice something new. The attention to detail is incredible.",
      author: { name: "MovieBuff", avatar: null },
      createdAt: "2024-02-20",
      likesCount: 156,
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Background */}
      <div className="relative h-[60vh] min-h-[400px]">
        <div className="absolute inset-0">
          {movie.posterUrl && (
            <Image
              src={movie.posterUrl}
              alt=""
              fill
              className="object-cover object-top blur-md opacity-30 scale-105"
              priority
            />
          )}
          <div className="absolute inset-0 hero-gradient" />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/90 to-background/60" />
        </div>

        <div className="relative container mx-auto px-4 h-full flex items-end pb-12">
          <div className="flex gap-8 items-end">
            {/* Poster */}
            <div className="hidden sm:block w-64 flex-shrink-0">
              <div className="relative aspect-[2/3] rounded-xl overflow-hidden poster-shadow">
                {movie.posterUrl ? (
                  <Image
                    src={movie.posterUrl}
                    alt={movie.title}
                    fill
                    className="object-cover"
                    priority
                  />
                ) : (
                  <div className="absolute inset-0 bg-muted flex items-center justify-center">
                    <span className="text-6xl">🎬</span>
                  </div>
                )}
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 space-y-4">
              {/* Genres */}
              <div className="flex flex-wrap gap-2">
                {genres.map((genre) => (
                  <Badge
                    key={genre.id}
                    variant="secondary"
                    className="bg-white/10 hover:bg-white/20"
                  >
                    {genre.iconEmoji} {genre.name}
                  </Badge>
                ))}
              </div>

              {/* Title */}
              <h1 className="font-[family-name:var(--font-display)] text-4xl sm:text-5xl lg:text-6xl tracking-wide">
                {movie.title}
              </h1>

              {/* Meta info */}
              <div className="flex flex-wrap items-center gap-4 text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {movie.releaseYear}
                </span>
                {movie.runtime && (
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {Math.floor(movie.runtime / 60)}h {movie.runtime % 60}m
                  </span>
                )}
                {movie.averageRating && (
                  <span className="flex items-center gap-1 text-primary">
                    <Star className="w-4 h-4 fill-primary" />
                    {movie.averageRating.toFixed(1)}
                  </span>
                )}
              </div>

              {/* Actions */}
              <div className="flex flex-wrap gap-3 pt-2">
                <Button className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
                  <Play className="w-4 h-4" />
                  Watch Trailer
                </Button>
                <Button variant="outline" className="gap-2 border-white/20">
                  <Plus className="w-4 h-4" />
                  Add to Watchlist
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="hover:bg-white/10"
                >
                  <Heart className="w-5 h-5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="hover:bg-white/10"
                >
                  <Share2 className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-12">
            {/* Plot */}
            <section>
              <h2 className="text-xl font-semibold mb-4">Synopsis</h2>
              <p className="text-muted-foreground leading-relaxed">
                {movie.plot || "No synopsis available."}
              </p>
            </section>

            {/* Cast & Crew Tabs */}
            <section>
              <Tabs defaultValue="cast" className="w-full">
                <TabsList className="bg-white/5">
                  <TabsTrigger value="cast">Cast</TabsTrigger>
                  <TabsTrigger value="crew">Crew</TabsTrigger>
                </TabsList>

                <TabsContent value="cast" className="mt-6">
                  <CastSection cast={cast} />
                </TabsContent>

                <TabsContent value="crew" className="mt-6">
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-sm font-medium text-muted-foreground mb-2">
                        Director
                      </h3>
                      <div className="flex flex-wrap gap-4">
                        {directors.length > 0 ? (
                          directors.map((director) => (
                            <PersonCard
                              key={director.id}
                              person={director}
                              role="director"
                              size="sm"
                            />
                          ))
                        ) : (
                          <p className="text-muted-foreground">Not available</p>
                        )}
                      </div>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </section>

            {/* Reviews */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold">Reviews</h2>
                <Button variant="outline" size="sm" className="border-white/20">
                  Write a Review
                </Button>
              </div>

              <div className="space-y-4">
                {reviews.map((review) => (
                  <div
                    key={review.id}
                    className="p-4 rounded-xl bg-white/5 border border-white/10"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-amber-500 flex items-center justify-center text-sm font-bold">
                          {review.author.name[0]}
                        </div>
                        <div>
                          <p className="font-medium">{review.author.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {review.createdAt}
                          </p>
                        </div>
                      </div>
                      <RatingStars rating={review.rating} size="sm" />
                    </div>
                    <h4 className="font-medium mb-2">{review.title}</h4>
                    <p className="text-muted-foreground text-sm">
                      {review.content}
                    </p>
                    <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
                      <button className="flex items-center gap-1 hover:text-primary transition-colors">
                        <Heart className="w-4 h-4" />
                        {review.likesCount}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Rating Card */}
            <div className="p-6 rounded-xl glass">
              <h3 className="text-lg font-semibold mb-4">Rating</h3>
              {movie.averageRating && (
                <RatingDisplay rating={movie.averageRating} reviewCount={reviews.length} />
              )}
              <div className="mt-6 pt-6 border-t border-white/10">
                <p className="text-sm text-muted-foreground mb-3">
                  Rate this movie
                </p>
                <RatingStars rating={0} size="lg" interactive />
              </div>
            </div>

            {/* Movie Info */}
            <div className="p-6 rounded-xl glass">
              <h3 className="text-lg font-semibold mb-4">Details</h3>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Release Year</dt>
                  <dd>{movie.releaseYear}</dd>
                </div>
                {movie.runtime && (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Runtime</dt>
                    <dd>{movie.runtime} min</dd>
                  </div>
                )}
                {movie.budget && (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Budget</dt>
                    <dd>${(movie.budget / 1000000).toFixed(0)}M</dd>
                  </div>
                )}
                {movie.boxOffice && (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Box Office</dt>
                    <dd>${(movie.boxOffice / 1000000).toFixed(0)}M</dd>
                  </div>
                )}
              </dl>
            </div>
          </div>
        </div>

        {/* Similar Movies */}
        {similarMovies.length > 0 && (
          <section className="mt-16">
            <h2 className="text-xl font-semibold mb-6">You May Also Like</h2>
            <div className="scroll-container -mx-4 px-4">
              {similarMovies.map((m) => (
                <MovieCard key={m.id} movie={m} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
