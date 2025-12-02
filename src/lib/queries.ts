import { gql } from 'graphql-request';

export const GET_MOVIES = gql`
  query GetMovies($limit: Int, $offset: Int, $orderBy: String, $orderDirection: String) {
    movies(limit: $limit, offset: $offset, orderBy: $orderBy, orderDirection: $orderDirection) {
      id
      title
      releaseYear
      runtime
      posterUrl
      averageRating
      plot
    }
  }
`;

export const GET_MOVIE_BY_ID = gql`
  query GetMovieById($id: ID!) {
    movie(id: $id) {
      id
      title
      releaseYear
      runtime
      plot
      posterUrl
      averageRating
      budget
      boxOffice
      tmdbId
      cast {
        person {
          id
          name
          photoUrl
        }
        character
        billingOrder
        isLeadRole
      }
      directors {
        id
        name
        photoUrl
      }
      writers {
        id
        name
        photoUrl
      }
      genres {
        id
        name
        iconEmoji
      }
      reviews {
        id
        rating
        title
        content
        spoilerWarning
        createdAt
        author {
          id
          username
          displayName
          avatarUrl
        }
      }
    }
  }
`;

export const GET_TRENDING_MOVIES = gql`
  query GetTrendingMovies($limit: Int) {
    movies(limit: $limit, orderBy: "averageRating", orderDirection: "DESC") {
      id
      title
      releaseYear
      posterUrl
      averageRating
    }
  }
`;

export const GET_MOVIES_BY_GENRE = gql`
  query GetMoviesByGenre($genreId: ID!, $limit: Int) {
    genre(id: $genreId) {
      id
      name
      movies(limit: $limit) {
        id
        title
        releaseYear
        posterUrl
        averageRating
      }
    }
  }
`;

export const GET_PERSON_BY_ID = gql`
  query GetPersonById($id: ID!) {
    person(id: $id) {
      id
      name
      bio
      birthDate
      birthPlace
      photoUrl
      knownFor
      actedIn {
        movie {
          id
          title
          releaseYear
          posterUrl
          averageRating
        }
        character
        isLeadRole
      }
      directed {
        id
        title
        releaseYear
        posterUrl
        averageRating
      }
      wrote {
        id
        title
        releaseYear
        posterUrl
        averageRating
      }
    }
  }
`;

export const SEARCH_PERSONS = gql`
  query SearchPersons($name: String!, $limit: Int) {
    persons(where: { name: { contains: $name } }, limit: $limit) {
      id
      name
      photoUrl
      knownFor
    }
  }
`;

/** Path-finding uses bi-directional BFS in flxbl-client.ts - see findConnectionPath() */
export const GET_COSTARS = gql`
  query GetCostars($personId: ID!, $limit: Int) {
    person(id: $personId) {
      id
      name
      actedIn {
        movie {
          id
          title
          cast {
            person {
              id
              name
              photoUrl
            }
          }
        }
      }
    }
  }
`;

export const GET_DIRECTOR_ACTOR_NETWORK = gql`
  query GetDirectorActorNetwork($directorName: String!) {
    persons(where: { name: { eq: $directorName } }) {
      id
      name
      directed {
        id
        title
        cast {
          person {
            id
            name
            actedIn {
              movie {
                id
                title
                releaseYear
              }
            }
          }
        }
      }
    }
  }
`;

export const GET_USER_PROFILE = gql`
  query GetUserProfile($userId: ID!) {
    user(id: $userId) {
      id
      username
      displayName
      avatarUrl
      joinedAt
      favoriteGenres
      watchlist {
        movie {
          id
          title
          posterUrl
          averageRating
        }
        addedAt
        priority
      }
      watched {
        movie {
          id
          title
          posterUrl
          averageRating
        }
        watchedAt
        rewatchCount
      }
      reviews {
        id
        rating
        title
        movie {
          id
          title
          posterUrl
        }
      }
      following {
        id
        username
        displayName
        avatarUrl
      }
      followers {
        id
        username
        displayName
        avatarUrl
      }
    }
  }
`;

export const GET_SOCIAL_FEED = gql`
  query GetSocialFeed($userId: ID!, $since: String, $limit: Int) {
    user(id: $userId) {
      following {
        id
        username
        displayName
        avatarUrl
        watched(where: { watchedAt: { gte: $since } }, limit: $limit) {
          movie {
            id
            title
            posterUrl
            averageRating
          }
          watchedAt
        }
        reviews(where: { createdAt: { gte: $since } }, limit: $limit) {
          id
          rating
          title
          content
          movie {
            id
            title
            posterUrl
          }
        }
      }
    }
  }
`;

export const GET_ALL_GENRES = gql`
  query GetAllGenres {
    genres {
      id
      name
      description
      iconEmoji
    }
  }
`;

export const GET_COLLECTION_BY_ID = gql`
  query GetCollectionById($id: ID!) {
    collection(id: $id) {
      id
      name
      description
      posterUrl
      isOfficial
      movies {
        movie {
          id
          title
          releaseYear
          posterUrl
          averageRating
        }
        orderInCollection
      }
      curator {
        id
        username
        displayName
        avatarUrl
      }
    }
  }
`;

export const GLOBAL_SEARCH = gql`
  query GlobalSearch($query: String!, $limit: Int) {
    movies(where: { title: { contains: $query } }, limit: $limit) {
      id
      title
      releaseYear
      posterUrl
    }
    persons(where: { name: { contains: $query } }, limit: $limit) {
      id
      name
      photoUrl
    }
  }
`;

