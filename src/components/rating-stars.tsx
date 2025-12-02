"use client";

import { Star, StarHalf } from "lucide-react";
import { cn } from "@/lib/utils";

interface RatingStarsProps {
  rating: number; // 0-5 scale
  maxRating?: number;
  size?: "sm" | "md" | "lg";
  showValue?: boolean;
  interactive?: boolean;
  onRatingChange?: (rating: number) => void;
}

const sizeStyles = {
  sm: "w-3 h-3",
  md: "w-4 h-4",
  lg: "w-5 h-5",
};

const gapStyles = {
  sm: "gap-0.5",
  md: "gap-1",
  lg: "gap-1.5",
};

export function RatingStars({
  rating,
  maxRating = 5,
  size = "md",
  showValue = false,
  interactive = false,
  onRatingChange,
}: RatingStarsProps) {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = maxRating - fullStars - (hasHalfStar ? 1 : 0);

  const handleClick = (starIndex: number) => {
    if (interactive && onRatingChange) {
      onRatingChange(starIndex + 1);
    }
  };

  return (
    <div className={cn("flex items-center", gapStyles[size])}>
      <div className={cn("flex", gapStyles[size])}>
        {/* Full stars */}
        {Array.from({ length: fullStars }).map((_, i) => (
          <button
            key={`full-${i}`}
            type="button"
            disabled={!interactive}
            onClick={() => handleClick(i)}
            className={cn(
              "transition-transform",
              interactive && "hover:scale-110 cursor-pointer"
            )}
          >
            <Star
              className={cn(
                sizeStyles[size],
                "fill-primary text-primary star-glow"
              )}
            />
          </button>
        ))}

        {/* Half star */}
        {hasHalfStar && (
          <button
            type="button"
            disabled={!interactive}
            onClick={() => handleClick(fullStars)}
            className={cn(
              "relative transition-transform",
              interactive && "hover:scale-110 cursor-pointer"
            )}
          >
            <Star className={cn(sizeStyles[size], "text-muted-foreground/30")} />
            <div className="absolute inset-0 overflow-hidden w-1/2">
              <Star
                className={cn(
                  sizeStyles[size],
                  "fill-primary text-primary star-glow"
                )}
              />
            </div>
          </button>
        )}

        {/* Empty stars */}
        {Array.from({ length: emptyStars }).map((_, i) => (
          <button
            key={`empty-${i}`}
            type="button"
            disabled={!interactive}
            onClick={() => handleClick(fullStars + (hasHalfStar ? 1 : 0) + i)}
            className={cn(
              "transition-transform",
              interactive && "hover:scale-110 cursor-pointer"
            )}
          >
            <Star
              className={cn(sizeStyles[size], "text-muted-foreground/30")}
            />
          </button>
        ))}
      </div>

      {showValue && (
        <span
          className={cn(
            "text-muted-foreground font-medium",
            size === "sm" && "text-xs",
            size === "md" && "text-sm",
            size === "lg" && "text-base"
          )}
        >
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
}

// Large rating display for movie details
export function RatingDisplay({
  rating,
  reviewCount,
}: {
  rating: number;
  reviewCount?: number;
}) {
  return (
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-2">
        <Star className="w-8 h-8 fill-primary text-primary star-glow" />
        <div>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold text-foreground">
              {rating.toFixed(1)}
            </span>
            <span className="text-muted-foreground text-lg">/5</span>
          </div>
          {reviewCount !== undefined && (
            <p className="text-sm text-muted-foreground">
              {reviewCount.toLocaleString()} reviews
            </p>
          )}
        </div>
      </div>
      <div className="hidden sm:block">
        <RatingStars rating={rating} size="lg" />
      </div>
    </div>
  );
}

