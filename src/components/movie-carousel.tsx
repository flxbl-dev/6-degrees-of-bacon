"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { MovieCard, MovieCardSkeleton } from "@/components/movie-card";
import type { Movie } from "@/lib/types";
import { cn } from "@/lib/utils";

interface MovieCarouselProps {
  title: string;
  movies: Movie[];
  isLoading?: boolean;
  showAll?: string;
}

export function MovieCarousel({
  title,
  movies,
  isLoading = false,
  showAll,
}: MovieCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const scrollAmount = scrollRef.current.clientWidth * 0.8;
      scrollRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  return (
    <section className="relative">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl sm:text-2xl font-semibold text-foreground">
          {title}
        </h2>
        <div className="flex items-center gap-2">
          {showAll && (
            <Button variant="link" className="text-muted-foreground hover:text-primary">
              See all
            </Button>
          )}
          <div className="hidden sm:flex gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-full bg-white/5 hover:bg-white/10"
              onClick={() => scroll("left")}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-full bg-white/5 hover:bg-white/10"
              onClick={() => scroll("right")}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Carousel */}
      <div
        ref={scrollRef}
        className="scroll-container -mx-4 px-4"
      >
        {isLoading
          ? Array.from({ length: 6 }).map((_, i) => (
              <MovieCardSkeleton key={i} />
            ))
          : movies.map((movie, index) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                priority={index < 4}
              />
            ))}
      </div>
    </section>
  );
}

// Featured movie card for hero section
interface FeaturedMovieProps {
  movie: Movie;
  index: number;
}

export function FeaturedMovieCard({ movie, index }: FeaturedMovieProps) {
  return (
    <div
      className={cn(
        "relative aspect-[2/3] rounded-xl overflow-hidden poster-shadow opacity-0 animate-fade-in-up",
        `stagger-${index + 1}`
      )}
      style={{ animationFillMode: "forwards" }}
    >
      {movie.posterUrl ? (
        <img
          src={movie.posterUrl}
          alt={movie.title}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-purple-900/50 to-amber-900/50 flex items-center justify-center">
          <span className="text-6xl">🎬</span>
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
    </div>
  );
}

