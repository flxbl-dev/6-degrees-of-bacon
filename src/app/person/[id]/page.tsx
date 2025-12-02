import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, MapPin, Film, Tv, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MovieCard } from "@/components/movie-card";
import { PersonCard } from "@/components/person-card";
import {
  getPersonById,
  getPersonMovies,
  getPersonDirected,
  getCoStars,
} from "@/lib/flxbl-client";

interface PersonPageProps {
  params: Promise<{ id: string }>;
}

export default async function PersonPage({ params }: PersonPageProps) {
  const { id } = await params;
  
  // Fetch person data from FLXBL
  const person = await getPersonById(id);

  if (!person) {
    notFound();
  }

  // Fetch related data in parallel
  const [actedIn, directed, collaborators] = await Promise.all([
    getPersonMovies(id),
    getPersonDirected(id),
    getCoStars(id),
  ]);

  // Calculate age
  const calculateAge = (birthDate: string) => {
    const birth = new Date(birthDate);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birth.getDate())
    ) {
      age--;
    }
    return age;
  };

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="relative overflow-hidden">
        {/* Gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/30 via-background to-amber-900/20" />

        <div className="relative container mx-auto px-4 py-12">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            {/* Photo */}
            <div className="flex-shrink-0 mx-auto md:mx-0">
              <div className="relative w-48 h-48 md:w-64 md:h-64 rounded-2xl overflow-hidden poster-shadow">
                {person.photoUrl ? (
                  <Image
                    src={person.photoUrl}
                    alt={person.name}
                    fill
                    className="object-cover"
                    priority
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-900/50 to-amber-900/50 flex items-center justify-center">
                    <span className="text-6xl">👤</span>
                  </div>
                )}
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 text-center md:text-left space-y-4">
              {/* Known for badges */}
              <div className="flex flex-wrap justify-center md:justify-start gap-2">
                {person.knownFor?.map((role) => (
                  <Badge
                    key={role}
                    variant="secondary"
                    className="bg-white/10 hover:bg-white/20"
                  >
                    {role}
                  </Badge>
                ))}
              </div>

              {/* Name */}
              <h1 className="font-[family-name:var(--font-display)] text-4xl sm:text-5xl tracking-wide">
                {person.name}
              </h1>

              {/* Meta */}
              <div className="flex flex-wrap justify-center md:justify-start items-center gap-4 text-muted-foreground">
                {person.birthDate && (
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    Born {new Date(person.birthDate).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                    {" "}
                    (age {calculateAge(person.birthDate)})
                  </span>
                )}
                {person.birthPlace && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {person.birthPlace}
                  </span>
                )}
              </div>

              {/* Stats */}
              <div className="flex justify-center md:justify-start gap-8 pt-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-foreground">
                    {actedIn.length}
                  </div>
                  <div className="text-sm text-muted-foreground">Movies</div>
                </div>
                {directed.length > 0 && (
                  <div className="text-center">
                    <div className="text-2xl font-bold text-foreground">
                      {directed.length}
                    </div>
                    <div className="text-sm text-muted-foreground">Directed</div>
                  </div>
                )}
                <div className="text-center">
                  <div className="text-2xl font-bold text-foreground">
                    {collaborators.length}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Collaborators
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-center md:justify-start gap-3 pt-2">
                <Link href={`/discover?person=${person.id}`}>
                  <Button className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90">
                    <Film className="w-4 h-4" />
                    Find Connections
                  </Button>
                </Link>
                <Button variant="outline" size="icon" className="border-white/20">
                  <Share2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-12 space-y-12">
        {/* Biography */}
        {person.bio && (
          <section>
            <h2 className="text-xl font-semibold mb-4">Biography</h2>
            <p className="text-muted-foreground leading-relaxed max-w-4xl">
              {person.bio}
            </p>
          </section>
        )}

        {/* Filmography */}
        <section>
          <Tabs defaultValue="actor" className="w-full">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">Filmography</h2>
              <TabsList className="bg-white/5">
                <TabsTrigger value="actor" className="gap-2">
                  <Film className="w-4 h-4" />
                  Actor
                </TabsTrigger>
                {directed.length > 0 && (
                  <TabsTrigger value="director" className="gap-2">
                    <Tv className="w-4 h-4" />
                    Director
                  </TabsTrigger>
                )}
              </TabsList>
            </div>

            <TabsContent value="actor">
              {/* Timeline view */}
              <div className="space-y-6">
                {actedIn
                  .sort((a, b) => b.releaseYear - a.releaseYear)
                  .map((movie) => (
                  <Link
                    key={movie.id}
                    href={`/movie/${movie.id}`}
                    className="group flex gap-4 p-4 rounded-xl hover:bg-white/5 transition-colors"
                  >
                    {/* Year marker */}
                    <div className="flex-shrink-0 w-16 text-center">
                      <div className="text-lg font-bold text-primary">
                        {movie.releaseYear}
                      </div>
                    </div>

                    {/* Poster */}
                    <div className="relative w-20 aspect-[2/3] rounded-lg overflow-hidden flex-shrink-0 bg-muted">
                      {movie.posterUrl ? (
                        <Image
                          src={movie.posterUrl}
                          alt={movie.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform"
                          sizes="80px"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                          🎬
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-foreground group-hover:text-primary transition-colors">
                        {movie.title}
                      </h3>
                      {movie.actedIn?.character && (
                        <p className="text-sm text-muted-foreground">
                          as {movie.actedIn.character}
                        </p>
                      )}
                      {movie.actedIn?.isLeadRole && (
                        <Badge
                          variant="secondary"
                          className="mt-2 bg-primary/20 text-primary text-xs"
                        >
                          Lead Role
                        </Badge>
                      )}
                    </div>

                    {/* Rating */}
                    {movie.averageRating && (
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <span className="text-primary">★</span>
                        {movie.averageRating.toFixed(1)}
                      </div>
                    )}
                  </Link>
                ))}
              </div>
            </TabsContent>

            {directed.length > 0 && (
              <TabsContent value="director">
                <div className="scroll-container -mx-4 px-4">
                  {directed.map((movie) => (
                    <MovieCard key={movie.id} movie={movie} />
                  ))}
                </div>
              </TabsContent>
            )}
          </Tabs>
        </section>

        {/* Frequent Collaborators */}
        {collaborators.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold mb-6">Frequent Collaborators</h2>
            <div className="scroll-container -mx-4 px-4">
              {collaborators.slice(0, 10).map((collaborator) => (
                <PersonCard key={collaborator.id} person={collaborator} size="md" />
              ))}
            </div>
          </section>
        )}

        {/* 6 Degrees CTA */}
        <section className="relative rounded-2xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-900/30 via-amber-900/20 to-purple-900/30" />
          <div className="relative glass p-8 text-center">
            <h3 className="font-[family-name:var(--font-display)] text-2xl tracking-wide mb-2">
              HOW FAR IS {person.name.toUpperCase()} FROM{" "}
              <span className="text-gradient-gold">KEVIN BACON</span>?
            </h3>
            <p className="text-muted-foreground mb-6">
              Discover the connection between {person.name} and any other actor
              in Hollywood.
            </p>
            <Link href={`/discover?start=${person.id}`}>
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                Find Out Now
              </Button>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
