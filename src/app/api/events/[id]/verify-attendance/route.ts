import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { verifyAttendanceSchema } from "@/lib/validations";
import { markAttendance } from "@/services/registration.service";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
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
        { success: false, message: "Only organizers can mark attendance" },
        { status: 403 }
      );
    }

    if (user.status !== "ACTIVE") {
      return NextResponse.json(
        { success: false, message: "Organizer account is not approved" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const data = verifyAttendanceSchema.parse(body);

    // Parse QR data format: registrationId:qrToken
    const [registrationId, qrToken] = data.qrData.split(":");

    if (!registrationId || !qrToken) {
      return NextResponse.json(
        { success: false, message: "Invalid QR code format" },
        { status: 400 }
      );
    }

    const result = await markAttendance(params.id, qrToken, user.id);

    return NextResponse.json(
      {
        success: true,
        message: "Attendance marked successfully",
        data: {
          userName: result.user.name,
          userImage: result.user.profileImageUrl,
          eventTitle: result.event.title,
        },
      },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Failed to verify attendance",
      },
      { status: error.message?.includes("Invalid") ? 400 : error.message?.includes("not found") ? 404 : error.message?.includes("Unauthorized") ? 403 : 500 }
    );
  }
}
