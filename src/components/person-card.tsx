"use client";

import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { Person, ActedInProps } from "@/lib/types";

interface PersonCardProps {
  person: Person;
  character?: string;
  role?: "actor" | "director" | "writer";
  size?: "sm" | "md" | "lg";
}

const sizeStyles = {
  sm: "w-20",
  md: "w-28",
  lg: "w-36",
};

const imageSize = {
  sm: "w-20 h-20",
  md: "w-28 h-28",
  lg: "w-36 h-36",
};

export function PersonCard({ person, character, role = "actor", size = "md" }: PersonCardProps) {
  return (
    <Link
      href={`/person/${person.id}`}
      className={cn(
        "group flex-shrink-0 snap-start text-center",
        sizeStyles[size]
      )}
    >
      <div className="space-y-2">
        {/* Photo */}
        <div
          className={cn(
            "relative mx-auto rounded-full overflow-hidden bg-muted ring-2 ring-transparent group-hover:ring-primary/50 transition-all duration-300",
            imageSize[size]
          )}
        >
          {person.photoUrl ? (
            <Image
              src={person.photoUrl}
              alt={person.name}
              fill
              className="object-cover"
              sizes={size === "lg" ? "144px" : size === "md" ? "112px" : "80px"}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-purple-900/50 to-amber-900/50">
              <span className="text-2xl">👤</span>
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <h4 className="font-medium text-sm text-foreground line-clamp-1 group-hover:text-primary transition-colors">
            {person.name}
          </h4>
          {character && (
            <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
              {character}
            </p>
          )}
          {role !== "actor" && (
            <p className="text-xs text-primary/70 capitalize">{role}</p>
          )}
        </div>
      </div>
    </Link>
  );
}

export function PersonCardSkeleton({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  return (
    <div className={cn("flex-shrink-0 text-center", sizeStyles[size])}>
      <div
        className={cn(
          "mx-auto rounded-full bg-muted animate-pulse",
          imageSize[size]
        )}
      />
      <div className="mt-2 space-y-1">
        <div className="h-4 bg-muted rounded animate-pulse mx-auto w-3/4" />
        <div className="h-3 bg-muted rounded animate-pulse mx-auto w-1/2" />
      </div>
    </div>
  );
}

// Compact version for cast lists
interface CastMemberProps {
  person: Person;
  actedIn: ActedInProps;
}

export function CastMember({ person, actedIn }: CastMemberProps) {
  return (
    <Link
      href={`/person/${person.id}`}
      className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors group"
    >
      <div className="relative w-12 h-12 rounded-full overflow-hidden bg-muted flex-shrink-0">
        {person.photoUrl ? (
          <Image
            src={person.photoUrl}
            alt={person.name}
            fill
            className="object-cover"
            sizes="48px"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-lg">👤</div>
        )}
      </div>
      <div className="min-w-0">
        <p className="font-medium text-sm text-foreground truncate group-hover:text-primary transition-colors">
          {person.name}
        </p>
        {actedIn.character && (
          <p className="text-xs text-muted-foreground truncate">
            as {actedIn.character}
          </p>
        )}
      </div>
      {actedIn.isLeadRole && (
        <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full bg-primary/20 text-primary">
          Lead
        </span>
      )}
    </Link>
  );
}

