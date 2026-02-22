import { prisma } from "@/lib/prisma";
import crypto from "crypto";

/**
 * Register user for event
 */
export async function registerForEvent(userId: string, eventId: string) {
  // Check event exists
  const event = await prisma.event.findUnique({
    where: { id: eventId },
  });

  if (!event) {
    throw new Error("Event not found");
  }

  // Check event date is in future
  if (event.date < new Date()) {
    throw new Error("Event registration closed");
  }

  // Check user not already registered
  const existing = await prisma.registration.findFirst({
    where: { userId, eventId, status: "CONFIRMED" },
  });

  if (existing) {
    throw new Error("Already registered for this event");
  }

  // Check capacity
  const registrationCount = await prisma.registration.count({
    where: { eventId, status: "CONFIRMED" },
  });

  if (registrationCount >= event.capacity) {
    throw new Error("Event is full");
  }

  // Generate QR token
  const qrToken = crypto.randomUUID();

  // Create registration
  const registration = await prisma.registration.create({
    data: {
      userId,
      eventId,
      qrToken,
      status: "CONFIRMED",
      attendanceMarked: false,
    },
    include: {
      event: {
        select: { title: true, date: true },
      },
      user: {
        select: { firstName: true, lastName: true, email: true },
      },
    },
  });

  // Create notification
  await prisma.notification.create({
    data: {
      userId,
      eventId,
      title: "You're Registered ���",
      message: `You have successfully registered for ${event.title} on ${event.date.toDateString()}`,
    },
  });

  return registration;
}

/**
 * Get user's registrations
 */
export async function getUserRegistrations(userId: string) {
  return prisma.registration.findMany({
    where: { userId },
    include: {
      event: {
        select: {
          id: true,
          title: true,
          date: true,
          venue: true,
          bannerUrl: true,
          capacity: true,
        },
      },
    },
    orderBy: {
      event: { date: "desc" },
    },
  });
}

/**
 * Mark attendance for registration
 */
export async function markAttendance(
  eventId: string,
  qrToken: string,
  organiserId: string
) {
  // Verify organiser owns event
  const event = await prisma.event.findUnique({
    where: { id: eventId },
  });

  if (!event) {
    throw new Error("Event not found");
  }

  if (event.organiserId !== organiserId) {
    throw new Error("Unauthorized: You don't own this event");
  }

  // Find registration
  const registration = await prisma.registration.findFirst({
    where: { eventId, qrToken },
    include: {
      user: {
        select: { firstName: true, lastName: true, profileImage: true },
      },
    },
  });

  if (!registration) {
    throw new Error("Registration not found");
  }

  if (registration.attendanceMarked) {
    throw new Error("Attendance already marked");
  }

  // Mark attendance
  const updated = await prisma.registration.update({
    where: { id: registration.id },
    data: { attendanceMarked: true },
    include: {
      user: {
        select: { firstName: true, lastName: true, profileImage: true },
      },
      event: {
        select: { title: true },
      },
    },
  });

  return updated;
}

/**
 * Cancel registration
 */
export async function cancelRegistration(
  registrationId: string,
  userId: string
) {
  const registration = await prisma.registration.findUnique({
    where: { id: registrationId },
  });

  if (!registration) {
    throw new Error("Registration not found");
  }

  if (registration.userId !== userId) {
    throw new Error("Unauthorized");
  }

  return prisma.registration.update({
    where: { id: registrationId },
    data: { status: "CANCELLED" },
  });
}
