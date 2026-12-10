import { forgotPasswordRateLimit } from "@/lib/rate-limit";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sendPasswordResetEmail } from "@/lib/email";
import { createPasswordResetToken } from "@/services/password-reset.service";

const forgotPasswordSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-real-ip") || "127.0.0.1";

const rateLimit = await forgotPasswordRateLimit.limit(ip);

if (!rateLimit.success) {
  const retryAfter = Math.max(
    1,
    Math.ceil((rateLimit.reset - Date.now()) / 1000),
  );

  return NextResponse.json(
    {
      success: false,
      message: "Too many password reset requests. Please try again later.",
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfter),
      },
    },
  );
}
    const body = await request.json();

    const validation = forgotPasswordSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide a valid email address",
        },
        { status: 400 },
      );
    }

    const email = validation.data.email.trim().toLowerCase();

    const user = await prisma.user.findUnique({
      where: { email },
    });

    // Always return the same response to avoid revealing registered emails.
    const successResponse = NextResponse.json({
      success: true,
      message:
        "If an account exists with this email, a password reset link will be sent.",
    });

    if (!user) {
      return successResponse;
    }

    const token = await createPasswordResetToken(user.id);

    const appUrl = process.env.NEXT_PUBLIC_APP_URL;

    if (!appUrl) {
      throw new Error("NEXT_PUBLIC_APP_URL is not configured");
    }

    const resetUrl =
      `${appUrl}/reset-password?token=${encodeURIComponent(token)}`;

    await sendPasswordResetEmail(user.email, resetUrl);

    return successResponse;
  } catch (error) {
    console.error("POST /api/auth/forgot-password error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to process your request right now",
      },
      { status: 500 },
    );
  }
}
