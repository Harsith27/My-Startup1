import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createEventSchema, exploreEventsSchema } from "@/lib/validations";
import { createEvent, getEvents } from "@/services/event.service";

// GET /api/events - Browse all events
export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    
    const queryParams = {
      page: searchParams.get("page") || "1",
      limit: searchParams.get("limit") || "20",
      search: searchParams.get("search") || undefined,
      filter: searchParams.get("filter") as "upcoming" | "past" | undefined,
      college: searchParams.get("college") || undefined,
    };

    const data = exploreEventsSchema.parse(queryParams);
    
    const result = await getEvents({
      search: data.search,
      filter: data.filter,
      collegeId: data.college,
    }, data.page, data.limit);

    return NextResponse.json(
      {
        success: true,
        data: result,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Get events error:", error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Failed to fetch events",
      },
      { status: 500 }
    );
  }
}

// POST /api/events - Create new event (ORGANIZER only)
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Not authenticated" },
        { status: 401 }
      );
    }

    if (user.role !== "ORGANIZER") {
      return NextResponse.json(
        { success: false, message: "Only organizers can create events" },
        { status: 403 }
      );
    }

    if (user.status !== "ACTIVE") {
      return NextResponse.json(
        { success: false, message: "Organizer account is not approved" },
        { status: 403 }
      );
    }

    if (!user.collegeId) {
      return NextResponse.json(
        { success: false, message: "User must belong to a college" },
        { status: 400 }
      );
    }

    const body = await req.json();
    const data = createEventSchema.parse(body);

    const event = await createEvent(data, user.id, user.collegeId);

    return NextResponse.json(
      {
        success: true,
        message: "Event created successfully",
        data: { event },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Create event error:", error);
    
    if (error.name === "ZodError") {
      return NextResponse.json(
        {
          success: false,
          message: "Validation error",
          errors: error.errors,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: error.message || "Failed to create event",
      },
      { status: 500 }
    );
  }
}
