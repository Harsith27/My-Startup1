// API Route: GET /api/events/[id]/registrations - Get event registrations (organizers)

import { NextRequest, NextResponse } from 'next/server';
import { getEventRegistrations } from '@/services/registration.service';
import { getEventById } from '@/services/event.service';

// GET /api/events/[id]/registrations - Get event registrations
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: eventId } = await params;

    // Get user ID from headers (set by middleware)
    const userId = request.headers.get('x-user-id');

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Not authenticated',
        },
        { status: 401 }
      );
    }

    // Check if user is the event creator (authorization)
    const eventResult = await getEventById(eventId);

    if (!eventResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Event not found',
        },
        { status: 404 }
      );
    }

    if (eventResult.data.organiser.id !== userId) {
      return NextResponse.json(
        {
          success: false,
          error: 'You are not authorized to view registrations for this event',
        },
        { status: 403 }
      );
    }

    // Get pagination parameters
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '50', 10);

    // Get event registrations
    const result = await getEventRegistrations(eventId, page, limit);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          error: result.error,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: result.data,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get event registrations API error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
      },
      { status: 500 }
    );
  }
}
