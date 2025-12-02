"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, Sparkles, ArrowRight, RotateCcw, Zap, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import type { Person, Movie } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ConnectionResult {
  found: boolean;
  degrees: number;
  path: Array<{ person: Person; movie: Movie | null; character: string | null }>;
}

export default function DiscoverPage() {
  const [persons, setPersons] = useState<Person[]>([]);
  const [kevinBacon, setKevinBacon] = useState<Person | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [startPerson, setStartPerson] = useState<Person | null>(null);
  const [endPerson, setEndPerson] = useState<Person | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchTarget, setSearchTarget] = useState<"start" | "end">("start");
  const [isSearching, setIsSearching] = useState(false);
  const [connectionResult, setConnectionResult] = useState<ConnectionResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);

  // Fetch persons and Kevin Bacon on mount
  useEffect(() => {
    async function fetchPersons() {
      try {
        const response = await fetch('/api/persons');
        if (!response.ok) throw new Error('Failed to fetch persons');
        
        const data = await response.json();
        setPersons(data.persons || []);
        
        if (data.kevinBacon) {
          setKevinBacon(data.kevinBacon);
          setEndPerson(data.kevinBacon);
        }
      } catch (err) {
        setError('Failed to load actors. Please try again.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchPersons();
  }, []);

  const filteredPersons = persons.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      p.id !== (searchTarget === "start" ? endPerson?.id : startPerson?.id)
  );

  const handleSelectPerson = (person: Person) => {
    if (searchTarget === "start") {
      setStartPerson(person);
    } else {
      setEndPerson(person);
    }
    setIsSearching(false);
    setSearchQuery("");
    setConnectionResult(null);
    setConnectionError(null);
  };

  const handleFindConnection = async () => {
    if (!startPerson || !endPerson) return;

    setIsCalculating(true);
    setConnectionResult(null);
    setConnectionError(null);

    try {
      const response = await fetch('/api/connection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          startPersonId: startPerson.id,
          endPersonId: endPerson.id,
          maxDepth: 6,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to find connection');
      }

      const result: ConnectionResult = await response.json();
      
      if (result.found) {
        setConnectionResult(result);
      } else {
        setConnectionError('No connection found within 6 degrees.');
      }
    } catch (err) {
      setConnectionError('Failed to find connection. Please try again.');
      console.error(err);
    } finally {
      setIsCalculating(false);
    }
  };

  const handleReset = () => {
    setStartPerson(null);
    setEndPerson(kevinBacon);
    setConnectionResult(null);
    setConnectionError(null);
  };

  // Get suggested pairs from the loaded persons (exclude Kevin Bacon)
  const suggestedPairs = (() => {
    if (persons.length < 3 || !kevinBacon) return [];
    
    const nonKevinActors = persons.filter(p => p.id !== kevinBacon.id);
    const selectedActors = nonKevinActors.slice(0, 3);
    
    return selectedActors.map(actor => ({
      start: actor,
      end: kevinBacon,
    }));
  })();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading actors from FLXBL...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <p className="text-red-400">{error}</p>
          <Button className="mt-4" onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative py-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/20 via-background to-background" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-900/10 via-transparent to-transparent" />

        <div className="relative container mx-auto px-4 text-center">
          <Badge className="mb-4 bg-primary/20 text-primary border-primary/30">
            <Sparkles className="w-3 h-3 mr-1" />
            Graph-Powered Discovery
          </Badge>

          <h1 className="font-[family-name:var(--font-display)] text-4xl sm:text-5xl lg:text-6xl tracking-wide mb-4">
            <span className="text-gradient-gold">6 DEGREES</span>
            <span className="text-foreground"> OF KEVIN BACON</span>
          </h1>

          <p className="text-muted-foreground max-w-2xl mx-auto mb-8">
            Find the shortest path between any two actors through the movies
            they&apos;ve appeared in. This is the power of graph databases in
            action.
          </p>

          {/* Actor Selection */}
          <div className="max-w-4xl mx-auto">
            <div className="flex flex-col md:flex-row items-center gap-4 md:gap-8 justify-center">
              {/* Start Actor */}
              <div className="flex-1 w-full max-w-sm">
                <button
                  onClick={() => {
                    setSearchTarget("start");
                    setIsSearching(true);
                  }}
                  className={cn(
                    "w-full p-4 rounded-xl border-2 border-dashed transition-all",
                    startPerson
                      ? "border-primary/50 bg-primary/5"
                      : "border-white/20 hover:border-white/40 bg-white/5"
                  )}
                >
                  {startPerson ? (
                    <div className="flex items-center gap-4">
                      <div className="relative w-16 h-16 rounded-full overflow-hidden flex-shrink-0">
                        {startPerson.photoUrl ? (
                          <Image
                            src={startPerson.photoUrl}
                            alt={startPerson.name}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-purple-500 to-amber-500 flex items-center justify-center text-2xl">
                            👤
                          </div>
                        )}
                      </div>
                      <div className="text-left">
                        <p className="font-medium text-foreground">
                          {startPerson.name}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Click to change
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-2 text-muted-foreground py-4">
                      <Search className="w-5 h-5" />
                      <span>Select first actor</span>
                    </div>
                  )}
                </button>
              </div>

              {/* Arrow */}
              <div className="flex-shrink-0">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                  <ArrowRight className="w-5 h-5 text-primary" />
                </div>
              </div>

              {/* End Actor */}
              <div className="flex-1 w-full max-w-sm">
                <button
                  onClick={() => {
                    setSearchTarget("end");
                    setIsSearching(true);
                  }}
                  className={cn(
                    "w-full p-4 rounded-xl border-2 border-dashed transition-all",
                    endPerson
                      ? "border-primary/50 bg-primary/5"
                      : "border-white/20 hover:border-white/40 bg-white/5"
                  )}
                >
                  {endPerson ? (
                    <div className="flex items-center gap-4">
                      <div className="relative w-16 h-16 rounded-full overflow-hidden flex-shrink-0">
                        {endPerson.photoUrl ? (
                          <Image
                            src={endPerson.photoUrl}
                            alt={endPerson.name}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-purple-500 to-amber-500 flex items-center justify-center text-2xl">
                            👤
                          </div>
                        )}
                      </div>
                      <div className="text-left">
                        <p className="font-medium text-foreground">
                          {endPerson.name}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Click to change
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-2 text-muted-foreground py-4">
                      <Search className="w-5 h-5" />
                      <span>Select second actor</span>
                    </div>
                  )}
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-center gap-4 mt-8">
              <Button
                size="lg"
                onClick={handleFindConnection}
                disabled={!startPerson || !endPerson || isCalculating}
                className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2 min-w-[200px]"
              >
                {isCalculating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Searching graph...
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    Find Connection
                  </>
                )}
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={handleReset}
                className="border-white/20 gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </Button>
            </div>

            {connectionError && (
              <p className="mt-4 text-red-400 text-sm">{connectionError}</p>
            )}
          </div>
        </div>
      </section>

      {/* Search Modal */}
      {isSearching && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start justify-center pt-20">
          <div className="w-full max-w-md mx-4 glass rounded-2xl p-6 animate-fade-in-up">
            <h3 className="text-lg font-semibold mb-4">
              Select {searchTarget === "start" ? "First" : "Second"} Actor
            </h3>

            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                autoFocus
                type="search"
                placeholder="Search actors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 bg-white/5 border-white/10"
              />
            </div>

            <div className="max-h-[400px] overflow-y-auto space-y-1">
              {filteredPersons.map((person) => (
                <button
                  key={person.id}
                  onClick={() => handleSelectPerson(person)}
                  className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-white/10 transition-colors text-left"
                >
                  <div className="relative w-10 h-10 rounded-full overflow-hidden flex-shrink-0">
                    {person.photoUrl ? (
                      <Image
                        src={person.photoUrl}
                        alt={person.name}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-purple-500 to-amber-500 flex items-center justify-center">
                        👤
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{person.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {person.knownFor?.join(", ")}
                    </p>
                  </div>
                </button>
              ))}
              {filteredPersons.length === 0 && (
                <p className="text-center text-muted-foreground py-8">
                  No actors found
                </p>
              )}
            </div>

            <Button
              variant="ghost"
              className="w-full mt-4"
              onClick={() => {
                setIsSearching(false);
                setSearchQuery("");
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      {/* Results */}
      {connectionResult && connectionResult.found && (
        <section className="container mx-auto px-4 pb-16">
          <div className="max-w-4xl mx-auto">
            {/* Result Header */}
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/20 text-green-400 mb-4">
                <Sparkles className="w-4 h-4" />
                Connection Found!
              </div>
              <h2 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl tracking-wide">
                <span className="text-foreground">{startPerson?.name}</span>
                <span className="text-muted-foreground"> has a </span>
                <span className="text-gradient-gold">
                  BACON NUMBER OF {connectionResult.degrees}
                </span>
              </h2>
            </div>

            {/* Connection Path Visualization */}
            <div className="relative">
              {/* Path line */}
              <div className="absolute top-[60px] left-0 right-0 h-0.5 bg-gradient-to-r from-primary/0 via-primary to-primary/0 hidden md:block" />

              {/* Steps */}
              <div className="flex flex-col md:flex-row items-center justify-between gap-8 md:gap-4">
                {connectionResult.path.map((step, index) => (
                  <div key={index} className="flex flex-col items-center">
                    {/* Person */}
                    <Link
                      href={`/person/${step.person.id}`}
                      className="group relative z-10"
                    >
                      <div
                        className={cn(
                          "relative w-24 h-24 rounded-full overflow-hidden border-4 transition-transform group-hover:scale-110",
                          index === 0
                            ? "border-primary"
                            : index === connectionResult.path.length - 1
                            ? "border-amber-400"
                            : "border-white/20"
                        )}
                      >
                        {step.person.photoUrl ? (
                          <Image
                            src={step.person.photoUrl}
                            alt={step.person.name}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-purple-500 to-amber-500 flex items-center justify-center text-3xl">
                            👤
                          </div>
                        )}
                      </div>
                    </Link>

                    {/* Name */}
                    <p className="mt-3 font-medium text-foreground text-center">
                      {step.person.name}
                    </p>

                    {/* Movie connection (show the movie from the next step that links to this person) */}
                    {index < connectionResult.path.length - 1 && connectionResult.path[index + 1]?.movie && (
                      <div className="mt-4 flex flex-col items-center">
                        <div className="hidden md:block w-px h-4 bg-primary/50" />
                        <Link
                          href={`/movie/${connectionResult.path[index + 1].movie!.id}`}
                          className="px-3 py-2 rounded-lg bg-white/5 border border-white/10 hover:border-primary/50 transition-colors text-center"
                        >
                          <p className="text-sm font-medium text-foreground">
                            {connectionResult.path[index + 1].movie!.title}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            ({connectionResult.path[index + 1].movie!.releaseYear})
                          </p>
                        </Link>
                        <div className="md:hidden w-px h-8 bg-primary/50 my-2" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Graph Query Info */}
            <div className="mt-16 p-6 rounded-xl glass">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-primary" />
                How This Works (FLXBL Graph Query)
              </h3>
              <p className="text-muted-foreground mb-4">
                This connection was found using <strong className="text-foreground">Bi-directional BFS</strong> — searching from both actors simultaneously and meeting in the middle. This reduces complexity from O(b^d) to O(2×b^(d/2)), making deep connections much faster to find.
              </p>
              <p className="text-muted-foreground mb-4">
                We use a <strong className="text-foreground">hybrid GraphQL + REST approach</strong>: GraphQL fetches movies with relationship properties in one call, while REST parallelizes movie cast lookups.
              </p>
              <pre className="p-4 rounded-lg bg-black/50 overflow-x-auto text-sm">
                <code className="text-green-400">{`// GraphQL: Get actor's movies with character names
query { person(id: "${startPerson?.id}") {
  moviesConnection { edges { character node { id title } } }
}}

// REST: Get co-stars for each movie (parallelized)
GET /Movie/{movieId}/relationships/ACTED_IN?direction=in

// Bi-directional BFS meets at: ${connectionResult.path[Math.floor(connectionResult.path.length / 2)]?.person.name || 'middle'}
// Path: ${connectionResult.path.map(s => s.person.name).join(' → ')}`}</code>
              </pre>
            </div>
          </div>
        </section>
      )}

      {/* Suggested Pairs */}
      {!connectionResult && suggestedPairs.length > 0 && (
        <section className="container mx-auto px-4 pb-16">
          <h2 className="text-xl font-semibold text-center mb-8">
            Try These Actors
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto">
            {suggestedPairs.slice(0, 3).map((pair, index) => (
              <button
                key={index}
                onClick={() => {
                  setStartPerson(pair.start);
                  setEndPerson(pair.end);
                }}
                className="p-4 rounded-xl glass hover:bg-white/10 transition-all text-left group"
              >
                <div className="flex items-center gap-3">
                  <div className="flex -space-x-3">
                    <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-background">
                      {pair.start.photoUrl ? (
                        <Image
                          src={pair.start.photoUrl}
                          alt={pair.start.name}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-purple-500 to-amber-500" />
                      )}
                    </div>
                    <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-background">
                      {pair.end.photoUrl ? (
                        <Image
                          src={pair.end.photoUrl}
                          alt={pair.end.name}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-purple-500 to-amber-500" />
                      )}
                    </div>
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-foreground group-hover:text-primary transition-colors">
                      {pair.start.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      to {pair.end.name}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
