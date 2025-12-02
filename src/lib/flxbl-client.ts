/**
 * FLXBL GraphQL Client Configuration
 * Movie Discovery Platform
 */

import { GraphQLClient, gql } from 'graphql-request';

const FLXBL_URL = process.env.NEXT_PUBLIC_FLXBL_URL || 'https://api.flxbl.dev';
const FLXBL_TENANT_ID = process.env.NEXT_PUBLIC_FLXBL_TENANT_ID || '';
const FLXBL_API_KEY = process.env.FLXBL_API_KEY || '';

const GRAPHQL_ENDPOINT = `${FLXBL_URL}/api/v1/dynamic-gql/${FLXBL_TENANT_ID}`;
export const REST_BASE = `${FLXBL_URL}/api/v1/dynamic`;

export const graphqlClient = new GraphQLClient(GRAPHQL_ENDPOINT, {
  headers: { Authorization: `Bearer ${FLXBL_API_KEY}` },
});

export const restHeaders: Record<string, string> = {
  Authorization: `Bearer ${FLXBL_API_KEY}`,
  'Content-Type': 'application/json',
};

export const getHeaders: Record<string, string> = {
  Authorization: `Bearer ${FLXBL_API_KEY}`,
};

/**
 * Generic REST API fetch helper
 */
export async function fetchEntity<T>(
  entity: string,
  id?: string
): Promise<T | T[]> {
  const url = id ? `${REST_BASE}/${entity}/${id}` : `${REST_BASE}/${entity}`;
  const response = await fetch(url, { headers: getHeaders });
  if (!response.ok) {
    throw new Error(`Failed to fetch ${entity}: ${response.statusText}`);
  }
  return response.json();
}

/**
 * Query entities with filters
 */
export async function queryEntity<T>(
  entity: string,
  query: {
    where?: Record<string, unknown>;
    select?: string[];
    limit?: number;
    offset?: number;
    orderBy?: string;
    orderDirection?: 'ASC' | 'DESC';
    traverse?: Array<{
      relationship: string;
      direction: 'in' | 'out' | 'both';
      where?: Record<string, unknown>;
    }>;
  }
): Promise<T[]> {
  const response = await fetch(`${REST_BASE}/${entity}/query`, {
    method: 'POST',
    headers: restHeaders,
    body: JSON.stringify(query),
  });
  if (!response.ok) {
    throw new Error(`Query failed: ${response.statusText}`);
  }
  return response.json();
}

/**
 * Create entity
 */
export async function createEntity<T>(
  entity: string,
  data: Partial<T>
): Promise<T> {
  const response = await fetch(`${REST_BASE}/${entity}`, {
    method: 'POST',
    headers: restHeaders,
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error(`Create failed: ${response.statusText}`);
  }
  return response.json();
}

/**
 * Create relationship between entities
 */
export async function createRelationship(
  sourceEntity: string,
  sourceId: string,
  relationship: string,
  targetId: string,
  properties?: Record<string, unknown>
): Promise<void> {
  const response = await fetch(
    `${REST_BASE}/${sourceEntity}/${sourceId}/relationships/${relationship}`,
    {
      method: 'POST',
      headers: restHeaders,
      body: JSON.stringify({ targetId, properties }),
    }
  );
  if (!response.ok) {
    throw new Error(`Relationship creation failed: ${response.statusText}`);
  }
}

/**
 * Get relationships for an entity
 */
export async function getRelationships<T>(
  entity: string,
  id: string,
  relationship: string,
  direction: 'in' | 'out' | 'both' = 'out'
): Promise<{ relationship: Record<string, unknown>; target: T }[]> {
  const response = await fetch(
    `${REST_BASE}/${entity}/${id}/relationships/${relationship}?direction=${direction}`,
    { headers: getHeaders }
  );
  if (!response.ok) {
    throw new Error(`Failed to get relationships: ${response.statusText}`);
  }
  return response.json();
}

import type { Movie, Person, Genre, ActedInProps } from './types';

export async function getMovies(limit?: number): Promise<Movie[]> {
  const movies = await fetchEntity<Movie>('Movie') as Movie[];
  return limit ? movies.slice(0, limit) : movies;
}

export async function getMovieById(id: string): Promise<Movie | null> {
  try {
    return await fetchEntity<Movie>('Movie', id) as Movie;
  } catch {
    return null;
  }
}

export async function getMovieCast(movieId: string): Promise<(Person & { actedIn: ActedInProps })[]> {
  const results = await getRelationships<Person>('Movie', movieId, 'ACTED_IN', 'in');
  return results.map(r => ({
    ...r.target,
    actedIn: {
      character: r.relationship.character as string | undefined,
      billingOrder: r.relationship.billingOrder as number | undefined,
      isLeadRole: r.relationship.isLeadRole as boolean | undefined,
    }
  }));
}

export async function getMovieDirectors(movieId: string): Promise<Person[]> {
  const results = await getRelationships<Person>('Movie', movieId, 'DIRECTED', 'in');
  return results.map(r => r.target);
}

export async function getMovieGenres(movieId: string): Promise<Genre[]> {
  const results = await getRelationships<Genre>('Movie', movieId, 'HAS_GENRE', 'out');
  return results.map(r => r.target);
}

export async function getPersons(): Promise<Person[]> {
  return fetchEntity<Person>('Person') as Promise<Person[]>;
}

export async function getPersonById(id: string): Promise<Person | null> {
  try {
    return await fetchEntity<Person>('Person', id) as Person;
  } catch {
    return null;
  }
}

export async function getPersonMovies(personId: string): Promise<(Movie & { actedIn: ActedInProps })[]> {
  const results = await getRelationships<Movie>('Person', personId, 'ACTED_IN', 'out');
  return results.map(r => ({
    ...r.target,
    actedIn: {
      character: r.relationship.character as string | undefined,
      billingOrder: r.relationship.billingOrder as number | undefined,
      isLeadRole: r.relationship.isLeadRole as boolean | undefined,
    }
  }));
}

const GET_PERSON_MOVIES = gql`
  query GetPersonMovies($personId: ID!) {
    person(id: $personId) {
      id
      name
      photoUrl
      moviesConnection {
        edges {
          character
          billingOrder
          isLeadRole
          node {
            id
            title
            releaseYear
            posterUrl
          }
        }
      }
    }
  }
`;

interface PersonMoviesGraphQLResponse {
  person: {
    id: string;
    name: string;
    photoUrl?: string;
    moviesConnection: {
      edges: Array<{
        character?: string;
        billingOrder?: number;
        isLeadRole?: boolean;
        node: {
          id: string;
          title: string;
          releaseYear: number;
          posterUrl?: string;
        };
      }>;
    };
  } | null;
}

/** Fetches movies via GraphQL moviesConnection - returns movie data AND relationship properties in one call */
export async function getPersonMoviesGraphQL(personId: string): Promise<(Movie & { actedIn: ActedInProps })[]> {
  try {
    const data = await graphqlClient.request<PersonMoviesGraphQLResponse>(
      GET_PERSON_MOVIES,
      { personId }
    );

    if (!data.person || !data.person.moviesConnection) {
      return [];
    }

    return data.person.moviesConnection.edges.map(edge => ({
      id: edge.node.id,
      title: edge.node.title,
      releaseYear: edge.node.releaseYear,
      posterUrl: edge.node.posterUrl,
      createdAt: '',
      updatedAt: '',
      actedIn: {
        character: edge.character,
        billingOrder: edge.billingOrder,
        isLeadRole: edge.isLeadRole,
      },
    }));
  } catch (error) {
    console.error('getPersonMoviesGraphQL error:', error);
    return [];
  }
}

export async function getPersonDirected(personId: string): Promise<Movie[]> {
  const results = await getRelationships<Movie>('Person', personId, 'DIRECTED', 'out');
  return results.map(r => r.target);
}

export async function findKevinBacon(): Promise<Person | null> {
  const results = await queryEntity<Person>('Person', {
    where: { name: { $eq: 'Kevin Bacon' } },
    limit: 1,
  });
  return results[0] || null;
}

interface BFSNode {
  personId: string;
  person: Person;
  movie: Movie | null;      // Movie connecting to parent
  character: string | null; // Character played in that movie
}

/**
 * Bi-directional BFS to find shortest path between two actors.
 * Complexity: O(2 * b^(d/2)) vs O(b^d) for single-direction BFS.
 */
export async function findConnectionPath(
  startPersonId: string,
  endPersonId: string,
  maxDepth: number = 6
): Promise<{
  found: boolean;
  degrees: number;
  path: { person: Person; movie: Movie | null; character: string | null }[];
} | null> {
  const [startPerson, endPerson] = await Promise.all([
    getPersonById(startPersonId),
    getPersonById(endPersonId),
  ]);
  
  if (!startPerson || !endPerson) {
    return null;
  }
  
  if (startPersonId === endPersonId) {
    return {
      found: true,
      degrees: 0,
      path: [{ person: startPerson, movie: null, character: null }],
    };
  }
  
  const forwardVisited = new Map<string, BFSNode>();
  const forwardQueue: BFSNode[] = [];
  const backwardVisited = new Map<string, BFSNode>();
  const backwardQueue: BFSNode[] = [];
  
  const startNode: BFSNode = {
    personId: startPersonId,
    person: startPerson,
    movie: null,
    character: null,
  };
  const endNode: BFSNode = {
    personId: endPersonId,
    person: endPerson,
    movie: null,
    character: null,
  };
  
  forwardVisited.set(startPersonId, startNode);
  forwardQueue.push(startNode);
  
  backwardVisited.set(endPersonId, endNode);
  backwardQueue.push(endNode);
  
  const forwardParent = new Map<string, { parent: BFSNode; movie: Movie; character: string | null }>();
  const backwardParent = new Map<string, { parent: BFSNode; movie: Movie; character: string | null }>();
  
  let totalDepth = 0;
  
  while (
    (forwardQueue.length > 0 || backwardQueue.length > 0) &&
    totalDepth < maxDepth
  ) {
    const expandForward = forwardQueue.length <= backwardQueue.length;
    
    if (expandForward && forwardQueue.length > 0) {
      const result = await expandFrontier(
        forwardQueue,
        forwardVisited,
        forwardParent,
        backwardVisited
      );
      
      if (result) {
        return reconstructBidirectionalPath(
          result.meetingPersonId,
          startPersonId,
          endPersonId,
          forwardVisited,
          backwardVisited,
          forwardParent,
          backwardParent
        );
      }
    } else if (!expandForward && backwardQueue.length > 0) {
      const result = await expandFrontier(
        backwardQueue,
        backwardVisited,
        backwardParent,
        forwardVisited
      );
      
      if (result) {
        return reconstructBidirectionalPath(
          result.meetingPersonId,
          startPersonId,
          endPersonId,
          forwardVisited,
          backwardVisited,
          forwardParent,
          backwardParent
        );
      }
    } else if (forwardQueue.length > 0) {
      const result = await expandFrontier(
        forwardQueue,
        forwardVisited,
        forwardParent,
        backwardVisited
      );
      if (result) {
        return reconstructBidirectionalPath(
          result.meetingPersonId,
          startPersonId,
          endPersonId,
          forwardVisited,
          backwardVisited,
          forwardParent,
          backwardParent
        );
      }
    } else if (backwardQueue.length > 0) {
      const result = await expandFrontier(
        backwardQueue,
        backwardVisited,
        backwardParent,
        forwardVisited
      );
      if (result) {
        return reconstructBidirectionalPath(
          result.meetingPersonId,
          startPersonId,
          endPersonId,
          forwardVisited,
          backwardVisited,
          forwardParent,
          backwardParent
        );
      }
    }
    
    totalDepth++;
  }
  
  return { found: false, degrees: -1, path: [] };
}

async function expandFrontier(
  queue: BFSNode[],
  visited: Map<string, BFSNode>,
  parentMap: Map<string, { parent: BFSNode; movie: Movie; character: string | null }>,
  oppositeVisited: Map<string, BFSNode>
): Promise<{
  meetingPersonId: string;
  connection: { movie: Movie; character: string | null };
  fromNode: BFSNode; // The node that discovered the meeting point
} | null> {
  const currentLevel = [...queue];
  queue.length = 0;
  
  const costarResults = await Promise.all(
    currentLevel.map(async (node) => ({
      node,
      costars: await getCoStarsOptimized(node.personId),
    }))
  );
  
  for (const { node, costars } of costarResults) {
    for (const connection of costars) {
      if (oppositeVisited.has(connection.costar.id)) {
        if (!parentMap.has(connection.costar.id)) {
          parentMap.set(connection.costar.id, {
            parent: node,
            movie: connection.movie,
            character: connection.character,
          });
        }
        
        return {
          meetingPersonId: connection.costar.id,
          connection: {
            movie: connection.movie,
            character: connection.character,
          },
          fromNode: node,
        };
      }
      
      if (visited.has(connection.costar.id)) continue;
      
      const newNode: BFSNode = {
        personId: connection.costar.id,
        person: connection.costar,
        movie: connection.movie,
        character: connection.character,
      };
      
      visited.set(connection.costar.id, newNode);
      parentMap.set(connection.costar.id, {
        parent: node,
        movie: connection.movie,
        character: connection.character,
      });
      queue.push(newNode);
    }
  }
  
  return null;
}

function reconstructBidirectionalPath(
  meetingPersonId: string,
  startPersonId: string,
  endPersonId: string,
  forwardVisited: Map<string, BFSNode>,
  backwardVisited: Map<string, BFSNode>,
  forwardParent: Map<string, { parent: BFSNode; movie: Movie; character: string | null }>,
  backwardParent: Map<string, { parent: BFSNode; movie: Movie; character: string | null }>
): {
  found: boolean;
  degrees: number;
  path: { person: Person; movie: Movie | null; character: string | null }[];
} {
  const path: { person: Person; movie: Movie | null; character: string | null }[] = [];
  const forwardChain: { personId: string; movie: Movie; character: string | null }[] = [];
  let currentId = meetingPersonId;
  
  while (forwardParent.has(currentId)) {
    const parentInfo = forwardParent.get(currentId)!;
    forwardChain.unshift({
      personId: currentId,
      movie: parentInfo.movie,
      character: parentInfo.character,
    });
    currentId = parentInfo.parent.personId;
    
    if (currentId === startPersonId) break;
  }
  
  const startNode = forwardVisited.get(startPersonId);
  if (startNode) {
    path.push({
      person: startNode.person,
      movie: null,
      character: null,
    });
  }
  
  for (const step of forwardChain) {
    const node = forwardVisited.get(step.personId) || backwardVisited.get(step.personId);
    if (node) {
      path.push({
        person: node.person,
        movie: step.movie,
        character: step.character,
      });
    }
  }
  
  currentId = meetingPersonId;
  const meetingInPath = path.some(p => p.person.id === meetingPersonId);
  
  while (currentId !== endPersonId) {
    const parentInfo = backwardParent.get(currentId);
    if (!parentInfo) break;
    
    const nextId = parentInfo.parent.personId;
    const nextNode = backwardVisited.get(nextId);
    
    if (nextNode) {
      if (currentId === meetingPersonId && !meetingInPath) {
        const meetingNode = forwardVisited.get(meetingPersonId) || backwardVisited.get(meetingPersonId);
        if (meetingNode) {
          const fwdInfo = forwardParent.get(meetingPersonId);
          path.push({
            person: meetingNode.person,
            movie: fwdInfo?.movie || null,
            character: fwdInfo?.character || null,
          });
        }
      }
      
      path.push({
        person: nextNode.person,
        movie: parentInfo.movie,
        character: parentInfo.character,
      });
    }
    
    currentId = nextId;
  }
  
  if (path.length === 0 || path[path.length - 1].person.id !== endPersonId) {
    const endNode = backwardVisited.get(endPersonId);
    if (endNode) {
      const lastInPath = path[path.length - 1];
      const parentInfo = lastInPath ? backwardParent.get(lastInPath.person.id) : null;
      path.push({
        person: endNode.person,
        movie: parentInfo?.movie || null,
        character: parentInfo?.character || null,
      });
    }
  }
  
  const degrees = path.length - 1;
  
  return {
    found: true,
    degrees,
    path,
  };
}

export async function getCoStars(personId: string): Promise<Person[]> {
  const movies = await getPersonMovies(personId);
  const costarMap = new Map<string, Person>();
  
  for (const movie of movies) {
    const cast = await getMovieCast(movie.id);
    for (const actor of cast) {
      if (actor.id !== personId && !costarMap.has(actor.id)) {
        costarMap.set(actor.id, actor);
      }
    }
  }
  
  return Array.from(costarMap.values());
}

interface CostarWithMovie {
  costar: Person;
  movie: Movie;
  character: string | null;
}

/** Uses GraphQL for movies + parallelized REST for cast (GraphQL doesn't expose Movie.cast) */
export async function getCoStarsOptimized(personId: string): Promise<CostarWithMovie[]> {
  try {
    const movies = await getPersonMoviesGraphQL(personId);
    if (movies.length === 0) return [];

    const castResults = await Promise.all(
      movies.map(async (movie) => ({
        movie,
        cast: await getMovieCast(movie.id),
      }))
    );

    const results: CostarWithMovie[] = [];
    const seenCostars = new Set<string>();

    for (const { movie, cast } of castResults) {
      for (const castMember of cast) {
        if (castMember.id === personId) continue;
        const key = `${castMember.id}-${movie.id}`;
        if (seenCostars.has(key)) continue;
        seenCostars.add(key);

        results.push({
          costar: {
            id: castMember.id,
            name: castMember.name,
            photoUrl: castMember.photoUrl,
            createdAt: castMember.createdAt || '',
            updatedAt: castMember.updatedAt || '',
          },
          movie: {
            id: movie.id,
            title: movie.title,
            releaseYear: movie.releaseYear,
            posterUrl: movie.posterUrl,
            createdAt: movie.createdAt || '',
            updatedAt: movie.updatedAt || '',
          },
          character: castMember.actedIn?.character || null,
        });
      }
    }

    return results;
  } catch (error) {
    console.error('getCoStarsOptimized error:', error);
    return [];
  }
}

