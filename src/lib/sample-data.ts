/**
 * Sample data for demonstration purposes
 * This data showcases the platform before FLXBL is connected
 */

import type { Movie, Person, Genre } from "./types";

export const sampleGenres: Genre[] = [
  { id: "1", name: "Action", iconEmoji: "💥", createdAt: "", updatedAt: "" },
  { id: "2", name: "Science Fiction", iconEmoji: "🚀", createdAt: "", updatedAt: "" },
  { id: "3", name: "Drama", iconEmoji: "🎭", createdAt: "", updatedAt: "" },
  { id: "4", name: "Comedy", iconEmoji: "😂", createdAt: "", updatedAt: "" },
  { id: "5", name: "Thriller", iconEmoji: "😰", createdAt: "", updatedAt: "" },
  { id: "6", name: "Horror", iconEmoji: "👻", createdAt: "", updatedAt: "" },
  { id: "7", name: "Romance", iconEmoji: "💕", createdAt: "", updatedAt: "" },
  { id: "8", name: "Animation", iconEmoji: "🎨", createdAt: "", updatedAt: "" },
];

export const sampleMovies: Movie[] = [
  {
    id: "1",
    title: "The Matrix",
    releaseYear: 1999,
    runtime: 136,
    plot: "When a beautiful stranger leads computer hacker Neo to a forbidding underworld, he discovers the shocking truth--the life he knows is the elaborate deception of an evil cyber-intelligence.",
    posterUrl: "https://image.tmdb.org/t/p/w500/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg",
    averageRating: 4.4,
    tmdbId: 603,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "2",
    title: "Inception",
    releaseYear: 2010,
    runtime: 148,
    plot: "A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.",
    posterUrl: "https://image.tmdb.org/t/p/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg",
    averageRating: 4.3,
    tmdbId: 27205,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "3",
    title: "The Dark Knight",
    releaseYear: 2008,
    runtime: 152,
    plot: "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.",
    posterUrl: "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
    averageRating: 4.5,
    tmdbId: 155,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "4",
    title: "Interstellar",
    releaseYear: 2014,
    runtime: 169,
    plot: "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
    posterUrl: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
    averageRating: 4.3,
    tmdbId: 157336,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "5",
    title: "Pulp Fiction",
    releaseYear: 1994,
    runtime: 154,
    plot: "The lives of two mob hitmen, a boxer, a gangster and his wife, and a pair of diner bandits intertwine in four tales of violence and redemption.",
    posterUrl: "https://image.tmdb.org/t/p/w500/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg",
    averageRating: 4.4,
    tmdbId: 680,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "6",
    title: "Fight Club",
    releaseYear: 1999,
    runtime: 139,
    plot: "An insomniac office worker and a devil-may-care soapmaker form an underground fight club that evolves into something much, much more.",
    posterUrl: "https://image.tmdb.org/t/p/w500/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg",
    averageRating: 4.4,
    tmdbId: 550,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "7",
    title: "The Shawshank Redemption",
    releaseYear: 1994,
    runtime: 142,
    plot: "Two imprisoned men bond over a number of years, finding solace and eventual redemption through acts of common decency.",
    posterUrl: "https://image.tmdb.org/t/p/w500/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg",
    averageRating: 4.7,
    tmdbId: 278,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "8",
    title: "Goodfellas",
    releaseYear: 1990,
    runtime: 146,
    plot: "The story of Henry Hill and his life in the mob, covering his relationship with his wife Karen Hill and his mob partners Jimmy Conway and Tommy DeVito.",
    posterUrl: "https://image.tmdb.org/t/p/w500/aKuFiU82s5ISJpGZp7YkIr3kCUd.jpg",
    averageRating: 4.3,
    tmdbId: 769,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "9",
    title: "Forrest Gump",
    releaseYear: 1994,
    runtime: 142,
    plot: "The presidencies of Kennedy and Johnson, the Vietnam War, the Watergate scandal and other historical events unfold from the perspective of an Alabama man with an IQ of 75.",
    posterUrl: "https://image.tmdb.org/t/p/w500/arw2vcBveWOVZr6pxd9XTd1TdQa.jpg",
    averageRating: 4.3,
    tmdbId: 13,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "10",
    title: "The Godfather",
    releaseYear: 1972,
    runtime: 175,
    plot: "The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant youngest son.",
    posterUrl: "https://image.tmdb.org/t/p/w500/3bhkrj58Vtu7enYsRolD1fZdja1.jpg",
    averageRating: 4.7,
    tmdbId: 238,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "11",
    title: "Se7en",
    releaseYear: 1995,
    runtime: 127,
    plot: "Two detectives, a rookie and a veteran, hunt a serial killer who uses the seven deadly sins as his motives.",
    posterUrl: "https://image.tmdb.org/t/p/w500/6yoghtyTpznpBik8uj0EiSb7U5P.jpg",
    averageRating: 4.3,
    tmdbId: 807,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "12",
    title: "The Silence of the Lambs",
    releaseYear: 1991,
    runtime: 118,
    plot: "A young F.B.I. cadet must receive the help of an incarcerated and manipulative cannibal killer to help catch another serial killer.",
    posterUrl: "https://image.tmdb.org/t/p/w500/uS9m8OBk1A8eM9I042bx8XXpqAq.jpg",
    averageRating: 4.3,
    tmdbId: 274,
    createdAt: "",
    updatedAt: "",
  },
];

export const samplePersons: Person[] = [
  {
    id: "1",
    name: "Keanu Reeves",
    bio: "Keanu Charles Reeves is a Canadian actor. Born in Beirut and raised in Toronto, Reeves began acting in theatre productions and in television films before making his feature film debut in Youngblood (1986).",
    birthDate: "1964-09-02",
    birthPlace: "Beirut, Lebanon",
    photoUrl: "https://image.tmdb.org/t/p/w500/4D0PpNI0kmP58hgrwGC3wCjxhnm.jpg",
    knownFor: ["Acting"],
    tmdbId: 6384,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "2",
    name: "Leonardo DiCaprio",
    bio: "Leonardo Wilhelm DiCaprio is an American actor, film producer, and environmentalist. He has often played unconventional roles, particularly in biopics and period films.",
    birthDate: "1974-11-11",
    birthPlace: "Los Angeles, California, USA",
    photoUrl: "https://image.tmdb.org/t/p/w500/wo2hJpn04vbtmh0B9utCFdsQhxM.jpg",
    knownFor: ["Acting", "Producing"],
    tmdbId: 6193,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "3",
    name: "Tom Hanks",
    bio: "Thomas Jeffrey Hanks is an American actor and filmmaker. Known for both his comedic and dramatic roles, he is one of the most popular and recognizable film stars worldwide.",
    birthDate: "1956-07-09",
    birthPlace: "Concord, California, USA",
    photoUrl: "https://image.tmdb.org/t/p/w500/xndWFsBlClOJFRdhSt4NBwiPq2o.jpg",
    knownFor: ["Acting", "Producing"],
    tmdbId: 31,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "4",
    name: "Kevin Bacon",
    bio: "Kevin Norwood Bacon is an American actor. His films include musical-Loss drama Footloose, the controversial JFK, the legal thriller A Few Good Men, the thriller The Following, and the horror films Tremors, Flatliners, and Friday the 13th.",
    birthDate: "1958-07-08",
    birthPlace: "Philadelphia, Pennsylvania, USA",
    photoUrl: "https://image.tmdb.org/t/p/w500/rjX2Oz3tCZMfSwOoIAyEhdtXnTE.jpg",
    knownFor: ["Acting"],
    tmdbId: 4724,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "5",
    name: "Christopher Nolan",
    bio: "Christopher Edward Nolan is a British-American filmmaker. Known for his Hollywood blockbusters with complex storytelling, Nolan is considered a leading filmmaker of the 21st century.",
    birthDate: "1970-07-30",
    birthPlace: "London, England, UK",
    photoUrl: "https://image.tmdb.org/t/p/w500/xuAIuYSmsUzKlUMBFGVZaWsY3DZ.jpg",
    knownFor: ["Directing", "Writing", "Producing"],
    tmdbId: 525,
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "6",
    name: "Laurence Fishburne",
    bio: "Laurence John Fishburne III is an American actor, playwright, producer, screenwriter, and film director. He is known for his roles in Boyz n the Hood, Higher Learning, and The Matrix trilogy.",
    birthDate: "1961-07-30",
    birthPlace: "Augusta, Georgia, USA",
    photoUrl: "https://image.tmdb.org/t/p/w500/7A3PJQcpxgBBo26eOwzaRkljwXN.jpg",
    knownFor: ["Acting"],
    tmdbId: 2975,
    createdAt: "",
    updatedAt: "",
  },
];

// Sample connection path for 6 Degrees demo
export const sampleConnectionPath = {
  startPerson: samplePersons[0], // Keanu Reeves
  endPerson: samplePersons[2], // Tom Hanks
  steps: [
    {
      person: samplePersons[0],
      movie: sampleMovies[0], // The Matrix
      character: "Neo",
    },
    {
      person: samplePersons[5], // Laurence Fishburne
      movie: sampleMovies[0],
      character: "Morpheus",
    },
    // This is a simplified demo path
  ],
  degrees: 2,
};

// Get featured movies (highest rated)
export function getFeaturedMovies(): Movie[] {
  return [...sampleMovies]
    .sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0))
    .slice(0, 5);
}

// Get movies by decade
export function getMoviesByDecade(decade: number): Movie[] {
  return sampleMovies.filter(
    (m) => m.releaseYear >= decade && m.releaseYear < decade + 10
  );
}

// Get trending (random selection for demo)
export function getTrendingMovies(): Movie[] {
  return sampleMovies.slice(0, 8);
}

// Get new releases (90s classics for demo)
export function getNewReleases(): Movie[] {
  return getMoviesByDecade(1990);
}

// Get action movies
export function getActionMovies(): Movie[] {
  return sampleMovies.filter((m) =>
    ["The Matrix", "The Dark Knight", "Inception", "Interstellar"].includes(m.title)
  );
}

