
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, hasRole } from "@/lib/authorization";
import { UserRole } from "@/src/generated/prisma/client";
import { hashPassword } from "@/lib/auth";
import { AuditAction } from "@/src/generated/prisma/client";
import { createAuditLog } from "@/services/audit.service";
import { z } from "zod";


const createUserSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.nativeEnum(UserRole).default(UserRole.PHARMACIST),
});

const updateUserSchema = z.object({
  userId: z.string().min(1),
  name: z.string().trim().min(2).optional(),
  email: z.string().trim().email().optional(),
  role: z.nativeEnum(UserRole).optional(),
  isActive: z.boolean().optional(),
}).refine(
  (data) =>
    data.name !== undefined ||
    data.email !== undefined ||
    data.role !== undefined ||
    data.isActive !== undefined,
  { message: "At least one field must be provided" },
);

export async function GET(request: NextRequest) {
  try {
    // 1. Authenticate the requester.
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        { success: false, message: "Not authenticated" },
        { status: 401 },
      );
    }

    // 2. Only ADMIN can manage users.
    if (!hasRole(currentUser.role, [UserRole.ADMIN])) {
      return NextResponse.json(
        { success: false, message: "Admin access required" },
        { status: 403 },
      );
    }

    // 3. Read pagination parameters.
    const { searchParams } = new URL(request.url);

    const pageParam = Number(searchParams.get("page") || "1");
    const limitParam = Number(searchParams.get("limit") || "20");

    const page =
      Number.isInteger(pageParam) && pageParam > 0
        ? pageParam
        : 1;

    const limit =
      Number.isInteger(limitParam) &&
      limitParam > 0 &&
      limitParam <= 100
        ? limitParam
        : 20;

    // 4. Fetch users without password hashes.
    const [users, totalUsers] = await Promise.all([
      prisma.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: {
          createdAt: "desc",
        },
        skip: (page - 1) * limit,
        take: limit,
      }),

      prisma.user.count(),
    ]);

    // 5. Return paginated results.
    return NextResponse.json({
      success: true,
      data: {
        users,
        pagination: {
          page,
          limit,
          totalUsers,
          totalPages: Math.ceil(totalUsers / limit),
        },
      },
    });
  } catch (error) {
    console.error("GET /api/admin/users error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch users",
      },
      { status: 500 },
    );
  }
}


export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate requester.
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        { success: false, message: "Not authenticated" },
        { status: 401 },
      );
    }

    // 2. ADMIN only.
    if (!hasRole(currentUser.role, [UserRole.ADMIN])) {
      return NextResponse.json(
        { success: false, message: "Admin access required" },
        { status: 403 },
      );
    }

    // 3. Validate request body.
    const body = await request.json();
    const validation = createUserSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const { name, email, password, role } = validation.data;
    const normalizedEmail = email.toLowerCase();

    // 4. Check duplicate email.
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      return NextResponse.json(
        { success: false, message: "Email already exists" },
        { status: 409 },
      );
    }

    // 5. Hash password.
    const hashedPassword = await hashPassword(password);

    // 6. Create user.
    const user = await prisma.user.create({
      data: {
        name,
        email: normalizedEmail,
        password: hashedPassword,
        role,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    // 7. Record admin action.
    try {
      await createAuditLog({
        userId: currentUser.userId,
        action: AuditAction.CREATE,
        entity: "User",
        entityId: user.id,
        description: `Admin created user "${user.email}" with role ${user.role}`,
        afterData: {
          name: user.name,
          email: user.email,
          role: user.role,
          isActive: user.isActive,
        },
        ipAddress: request.headers.get("x-real-ip") ?? undefined,
        userAgent: request.headers.get("user-agent") ?? undefined,
      });
    } catch (auditError) {
      console.error("User creation audit failed:", auditError);
    }

    return NextResponse.json(
      {
        success: true,
        message: "User created successfully",
        data: user,
      },
      { status: 201 },
    );
  } catch (error) {
    // Handle duplicate email race condition.
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { success: false, message: "Email already exists" },
        { status: 409 },
      );
    }

    console.error("POST /api/admin/users error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to create user" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    // 1. Authenticate requester.
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        { success: false, message: "Not authenticated" },
        { status: 401 },
      );
    }

    // 2. ADMIN only.
    if (!hasRole(currentUser.role, [UserRole.ADMIN])) {
      return NextResponse.json(
        { success: false, message: "Admin access required" },
        { status: 403 },
      );
    }

    // 3. Validate input.
    const body = await request.json();
    const validation = updateUserSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const { userId, name, email, role, isActive } = validation.data;
    
console.log("PATCH DEBUG:", {
  userId,
  receivedIsActive: body.isActive,
  validatedIsActive: isActive,
});
    // 4. Find target user.
    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!existingUser) {
      return NextResponse.json(
        { success: false, message: "User not found" },
        { status: 404 },
      );
    }

    const roleChanged =
      role !== undefined && role !== existingUser.role;

    const activeStatusChanged =
      isActive !== undefined && isActive !== existingUser.isActive;

    // 5. Prevent changing your own role.
    if (roleChanged && userId === currentUser.userId) {
      return NextResponse.json(
        {
          success: false,
          message: "You cannot change your own role",
        },
        { status: 400 },
      );
    }

    // 6. Prevent deactivating your own account.
    if (
      activeStatusChanged &&
      isActive === false &&
      userId === currentUser.userId
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "You cannot deactivate your own account",
        },
        { status: 400 },
      );
    }

    // 7. Prevent removal of the last active ADMIN.
    const removingAdminRole =
      roleChanged &&
      existingUser.role === UserRole.ADMIN &&
      role !== UserRole.ADMIN;

    const deactivatingAdmin =
      activeStatusChanged &&
      isActive === false &&
      existingUser.role === UserRole.ADMIN;

    if (
      existingUser.isActive &&
      existingUser.role === UserRole.ADMIN &&
      (removingAdminRole || deactivatingAdmin)
    ) {
      const activeAdminCount = await prisma.user.count({
        where: {
          role: UserRole.ADMIN,
          isActive: true,
        },
      });

      if (activeAdminCount <= 1) {
        return NextResponse.json(
          {
            success: false,
            message: "Cannot remove or deactivate the last active administrator",
          },
          { status: 409 },
        );
      }
    }

    // 8. Normalize and check email.
    const normalizedEmail = email?.toLowerCase();

    if (
      normalizedEmail &&
      normalizedEmail !== existingUser.email
    ) {
      const duplicateEmail = await prisma.user.findUnique({
        where: { email: normalizedEmail },
      });

      if (duplicateEmail) {
        return NextResponse.json(
          { success: false, message: "Email already exists" },
          { status: 409 },
        );
      }
    }

    // 9. Invalidate existing sessions after role/status changes.
    const invalidateSessions =
      roleChanged || activeStatusChanged;

    // 10. Update user.
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(name !== undefined ? { name } : {}),
        ...(normalizedEmail !== undefined
          ? { email: normalizedEmail }
          : {}),
        ...(roleChanged ? { role } : {}),
        ...(activeStatusChanged ? { isActive } : {}),
        ...(invalidateSessions
          ? { tokenVersion: { increment: 1 } }
          : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // 11. Record audit activity.
    try {
      const description = activeStatusChanged
        ? `Admin ${isActive ? "activated" : "deactivated"} user "${updatedUser.email}"`
        : roleChanged
          ? `Admin changed role of "${updatedUser.email}" from ${existingUser.role} to ${updatedUser.role}`
          : `Admin updated user "${updatedUser.email}"`;

      await createAuditLog({
        userId: currentUser.userId,
        action: roleChanged
          ? AuditAction.ROLE_CHANGED
          : AuditAction.UPDATE,
        entity: "User",
        entityId: updatedUser.id,
        description,
        beforeData: {
          name: existingUser.name,
          email: existingUser.email,
          role: existingUser.role,
          isActive: existingUser.isActive,
        },
        afterData: {
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role,
          isActive: updatedUser.isActive,
        },
        ipAddress: request.headers.get("x-real-ip") ?? undefined,
        userAgent: request.headers.get("user-agent") ?? undefined,
      });
    } catch (auditError) {
      console.error("User update audit failed:", auditError);
    }

    return NextResponse.json({
      success: true,
      message: activeStatusChanged
        ? `User ${isActive ? "activated" : "deactivated"} successfully`
        : "User updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { success: false, message: "Email already exists" },
        { status: 409 },
      );
    }

    console.error("PATCH /api/admin/users error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update user" },
      { status: 500 },
    );
  }
}
