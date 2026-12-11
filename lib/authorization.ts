import { prisma } from "@/lib/prisma";
import { UserRole } from "@/src/generated/prisma/client";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/jwt";

export function hasRole(
  userRole: UserRole,
  allowedRoles: UserRole[]
) {
  return allowedRoles.includes(userRole);
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;

  if (!token) {
    return null;
  }

  try {
    const payload = await verifyToken(token);

    if (
      typeof payload.userId !== "string" ||
      typeof payload.tokenVersion !== "number"
    ) {
      return null;
    }

    const user = await prisma.user.findUnique({
      where: {
        id: payload.userId,
      },
      select: {
        id: true,
        role: true,
        tokenVersion: true,
        isActive: true,
      },
    });

    if (
      !user ||
      !user.isActive ||
      user.tokenVersion !== payload.tokenVersion
    ) {
      return null;
    }

    return {
      userId: user.id,
      role: user.role,
    };
  } catch {
    return null;
  }
}