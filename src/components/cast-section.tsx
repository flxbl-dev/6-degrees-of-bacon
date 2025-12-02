"use client";

import { useState } from "react";
import { ChevronRight, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CastMember } from "@/components/person-card";
import type { Person, ActedInProps } from "@/lib/types";

interface CastSectionProps {
  cast: (Person & { actedIn: ActedInProps })[];
}

export function CastSection({ cast }: CastSectionProps) {
  const [showAll, setShowAll] = useState(false);
  const displayedCast = showAll ? cast : cast.slice(0, 8);

  return (
    <>
      <div className="grid sm:grid-cols-2 gap-2">
        {displayedCast.map((actor) => (
          <CastMember
            key={actor.id}
            person={actor}
            actedIn={actor.actedIn}
          />
        ))}
      </div>
      {cast.length > 8 && (
        <Button
          variant="ghost"
          className="mt-4 text-muted-foreground hover:text-foreground"
          onClick={() => setShowAll(!showAll)}
        >
          {showAll ? (
            <>
              Show Less
              <ChevronUp className="w-4 h-4 ml-1" />
            </>
          ) : (
            <>
              View Full Cast ({cast.length} total)
              <ChevronRight className="w-4 h-4 ml-1" />
            </>
          )}
        </Button>
      )}
    </>
  );
}

