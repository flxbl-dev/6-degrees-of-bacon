"use client";

import Image from "next/image";
import Link from "next/link";
import { Star, Plus, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Movie } from "@/lib/types";

interface MovieCardProps {
  movie: Movie;
  priority?: boolean;
  size?: "sm" | "md" | "lg";
}

const sizeStyles = {
  sm: "w-32 sm:w-36",
  md: "w-40 sm:w-48",
  lg: "w-48 sm:w-56",
};

const posterHeights = {
  sm: "aspect-[2/3]",
  md: "aspect-[2/3]",
  lg: "aspect-[2/3]",
};

export function MovieCard({ movie, priority = false, size = "md" }: MovieCardProps) {
  const hasWatchlist = false; // TODO: Connect to user state

  return (
    <Link
      href={`/movie/${movie.id}`}
      className={cn(
        "group flex-shrink-0 snap-start",
        sizeStyles[size]
      )}
    >
      <div className="movie-card relative">
        {/* Poster */}
        <div
          className={cn(
            "relative overflow-hidden rounded-lg poster-shadow bg-muted",
            posterHeights[size]
          )}
        >
          {movie.posterUrl ? (
            <Image
              src={movie.posterUrl}
              alt={movie.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes={size === "lg" ? "224px" : size === "md" ? "192px" : "144px"}
              priority={priority}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
              <span className="text-4xl">🎬</span>
            </div>
          )}

          {/* Hover overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="absolute bottom-0 left-0 right-0 p-3">
              {/* Watchlist button */}
              <button
                className={cn(
                  "w-full flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-colors",
                  hasWatchlist
                    ? "bg-primary/20 text-primary"
                    : "bg-white/10 hover:bg-white/20 text-white"
                )}
                onClick={(e) => {
                  e.preventDefault();
                  // TODO: Toggle watchlist
                }}
              >
                {hasWatchlist ? (
                  <>
                    <Check className="w-4 h-4" />
                    In Watchlist
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    Watchlist
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Rating badge */}
          {movie.averageRating && (
            <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 rounded-md bg-black/60 backdrop-blur-sm">
              <Star className="w-3 h-3 fill-primary text-primary" />
              <span className="text-xs font-semibold text-white">
                {movie.averageRating.toFixed(1)}
              </span>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="mt-3 space-y-1">
          <h3 className="font-medium text-sm text-foreground line-clamp-2 group-hover:text-primary transition-colors">
            {movie.title}
          </h3>
          <p className="text-xs text-muted-foreground">{movie.releaseYear}</p>
        </div>
      </div>
    </Link>
  );
}

export function MovieCardSkeleton({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  return (
    <div className={cn("flex-shrink-0", sizeStyles[size])}>
      <div className={cn("rounded-lg bg-muted animate-pulse", posterHeights[size])} />
      <div className="mt-3 space-y-2">
        <div className="h-4 bg-muted rounded animate-pulse" />
        <div className="h-3 w-12 bg-muted rounded animate-pulse" />
      </div>
    </div>
  );
}

