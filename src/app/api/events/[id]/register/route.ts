import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { registerForEvent } from "@/services/registration.service";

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

    if (user.role !== "USER") {
      return NextResponse.json(
        { success: false, message: "Only users can register for events" },
        { status: 403 }
      );
    }

    const registration = await registerForEvent(user.id, params.id);

    return NextResponse.json(
      {
        success: true,
        message: "Registration successful",
        data: { registration },
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Registration failed",
      },
      { status: error.message?.includes("not found") ? 404 : error.message?.includes("Already") ? 409 : 400 }
    );
  }
}
