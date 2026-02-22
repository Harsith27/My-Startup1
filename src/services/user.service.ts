import { prisma } from "@/lib/prisma";
import { hashPassword, comparePassword, generateToken } from "@/lib/auth";

export interface UserRegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  profileImage?: string;
  role?: "USER" | "ORGANIZER";
  collegeId?: string;
  organizationName?: string;
  description?: string;
  contactNumber?: string;
  reason?: string;
}

export interface UserLoginPayload {
  email: string;
  password: string;
}

export interface CreateOrganiserPayload {
  firstName: string;
  lastName: string;
  email: string;
  collegeId: string;
}

/**
 * Register a new user (USER role only)
 */
export async function registerUser(data: UserRegisterPayload) {
  // Check if user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (existingUser) {
    throw new Error("Email already registered");
  }

  // Hash password
  const hashedPassword = await hashPassword(data.password);

  const role = data.role ?? "USER";

  if (role === "ORGANIZER") {
    if (!data.organizationName || !data.description || !data.contactNumber || !data.reason) {
      throw new Error("Organizer details are required");
    }

    const organiserUser = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          password: hashedPassword,
          profileImage: data.profileImage || null,
          role: "ORGANIZER",
          status: "PENDING",
        },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          status: true,
          profileImage: true,
        },
      });

      await tx.organizerRequest.create({
        data: {
          userId: user.id,
          organizationName: data.organizationName,
          description: data.description,
          contactNumber: data.contactNumber,
          reason: data.reason,
        },
      });

      return user;
    });

    const token = await generateToken({
      userId: organiserUser.id,
      email: organiserUser.email,
      role: organiserUser.role,
      status: organiserUser.status,
    });

    return { user: organiserUser, token };
  }

  // Create user
  const user = await prisma.user.create({
    data: {
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      password: hashedPassword,
      profileImage: data.profileImage || null,
      role: "USER",
      status: "ACTIVE",
      collegeId: data.collegeId || null,
    },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      status: true,
      profileImage: true,
    },
  });

  // Generate token
  const token = await generateToken({
    userId: user.id,
    email: user.email,
    role: user.role,
    status: user.status,
  });

  return { user, token };
}

/**
 * Login user with email and password
 */
export async function loginUser(data: UserLoginPayload) {
  // Find user by email
  const user = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (!user) {
    throw new Error("Invalid credentials");
  }

  // Compare password
  const isValidPassword = await comparePassword(data.password, user.password);

  if (!isValidPassword) {
    throw new Error("Invalid credentials");
  }

  // Generate token
  const token = await generateToken({
    userId: user.id,
    email: user.email,
    role: user.role,
    status: user.status,
  });

  const { password, ...userWithoutPassword } = user;

  // Add name field by combining firstName and lastName
  const userWithName = {
    ...userWithoutPassword,
    name: `${user.firstName} ${user.lastName}`.trim(),
  };

  return { user: userWithName, token };
}

/**
 * Create organiser (ADMIN only)
 */
export async function createOrganiser(
  data: CreateOrganiserPayload,
  adminId: string
) {
  // Verify admin exists and has ADMIN role
  const admin = await prisma.user.findUnique({
    where: { id: adminId },
  });

  if (!admin || admin.role !== "ADMIN") {
    throw new Error("Unauthorized: Only admins can create organisers");
  }

  // Check if user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (existingUser) {
    throw new Error("Email already registered");
  }

  // TODO: Generate temporary password
  const tempPassword = Math.random().toString(36).slice(-8);
  const hashedPassword = await hashPassword(tempPassword);

  // Create organiser
  const organiser = await prisma.user.create({
    data: {
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      password: hashedPassword,
      role: "ORGANIZER",
      status: "ACTIVE",
      collegeId: data.collegeId,
    },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      status: true,
      collegeId: true,
    },
  });

  // TODO: Send email with temporary password

  return organiser;
}

/**
 * Get user by ID
 */
export async function getUserById(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      status: true,
      collegeId: true,
      createdAt: true,
    },
  });
}

/**
 * SUPERADMIN login (hardcoded credentials from .env)
 */
export async function loginSuperadmin(
  username: string,
  password: string
): Promise<{
  success: boolean;
  message?: string;
  data?: { id: string; username: string; role: string };
}> {
  try {
    const superadminUsername = process.env.SUPERADMIN_USERNAME;
    const superadminPassword = process.env.SUPERADMIN_PASSWORD;

    if (!superadminUsername || !superadminPassword) {
      throw new Error("SUPERADMIN credentials not configured");
    }

    // Direct credential check (not from DB)
    if (username !== superadminUsername || password !== superadminPassword) {
      throw new Error("Invalid SUPERADMIN credentials");
    }

    // Generate JWT token for SUPERADMIN
    const token = await generateToken({
      userId: "SUPERADMIN",
      email: process.env.SUPERADMIN_EMAIL || "superadmin@eventura.com",
      role: "SUPERADMIN",
      status: "ACTIVE",
    });

    return {
      success: true,
      data: {
        id: "SUPERADMIN",
        username: superadminUsername,
        role: "SUPERADMIN",
      },
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message || "SUPERADMIN login failed",
    };
  }
}
