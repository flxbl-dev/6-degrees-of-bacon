import { NextResponse } from 'next/server';
import { getPersons, findKevinBacon } from '@/lib/flxbl-client';

export async function GET() {
  try {
    const [persons, kevinBacon] = await Promise.all([
      getPersons(),
      findKevinBacon(),
    ]);

    return NextResponse.json({
      persons,
      kevinBacon,
    });
  } catch (error) {
    console.error('Error fetching persons:', error);
    return NextResponse.json(
      { error: 'Failed to fetch persons' },
      { status: 500 }
    );
  }
}

