import { NextRequest, NextResponse } from 'next/server';
import { findConnectionPath } from '@/lib/flxbl-client';

export async function POST(request: NextRequest) {
  try {
    const { startPersonId, endPersonId, maxDepth = 6 } = await request.json();

    if (!startPersonId || !endPersonId) {
      return NextResponse.json(
        { error: 'Missing startPersonId or endPersonId' },
        { status: 400 }
      );
    }

    const result = await findConnectionPath(startPersonId, endPersonId, maxDepth);

    if (!result) {
      return NextResponse.json(
        { error: 'Failed to find connection' },
        { status: 404 }
      );
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error finding connection:', error);
    return NextResponse.json(
      { error: 'Failed to find connection' },
      { status: 500 }
    );
  }
}

