import bcrypt from "bcryptjs";
// import { UserRole } from "@/src/generated/prisma/client";
import { randomBytes, createHash } from "crypto";
import { prisma } from "@/lib/prisma";

const RESET_TOKEN_EXPIRY_MINUTES = 15;

function hashResetToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createPasswordResetToken(userId: string) {
  // Invalidate previous unused reset tokens for this user.
  await prisma.passwordResetToken.deleteMany({
    where: {
      userId,
      usedAt: null,
    },
  });

  // Generate a cryptographically secure random token.
  const rawToken = randomBytes(32).toString("hex");

  // Store only the hash, never the original token.
  const tokenHash = hashResetToken(rawToken);

  const expiresAt = new Date(
    Date.now() + RESET_TOKEN_EXPIRY_MINUTES * 60 * 1000,
  );

  await prisma.passwordResetToken.create({
    data: {
      userId,
      tokenHash,
      expiresAt,
    },
  });

  return rawToken;
}


export async function verifyPasswordResetToken(token: string) {
  const tokenHash = hashResetToken(token);

  const resetToken = await prisma.passwordResetToken.findUnique({
    where: {
      tokenHash,
    },
  });

  if (!resetToken) {
    return null;
  }

  if (resetToken.usedAt || resetToken.expiresAt <= new Date()) {
    return null;
  }

  return {
    userId: resetToken.userId,
    resetTokenId: resetToken.id,
  };
}



export async function resetPassword(
  token: string,
  newPassword: string,
) {
  const tokenHash = hashResetToken(token);

  // Hash the password before opening the database transaction.
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  return prisma.$transaction(async (tx) => {
    const now = new Date();

    const resetToken = await tx.passwordResetToken.findUnique({
      where: {
        tokenHash,
      },
    });

    if (
      !resetToken ||
      resetToken.usedAt ||
      resetToken.expiresAt <= now
    ) {
      throw new Error("Invalid or expired password reset link");
    }

    // Atomically claim the token.
    const claimedToken = await tx.passwordResetToken.updateMany({
      where: {
        id: resetToken.id,
        usedAt: null,
        expiresAt: {
          gt: now,
        },
      },
      data: {
        usedAt: now,
      },
    });

    // Only one concurrent request can successfully claim this token.
    if (claimedToken.count !== 1) {
      throw new Error("Invalid or expired password reset link");
    }

    // Update the password only after successfully claiming the token.
  await tx.user.update({
  where: {
    id: resetToken.userId,
  },
  data: {
    password: hashedPassword,
    tokenVersion: {
      increment: 1,
    },
  },
});

    return true;
  });
}
