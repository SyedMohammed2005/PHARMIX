import { resetPasswordRateLimit } from "@/lib/rate-limit";
import { NextResponse } from "next/server";
import { z } from "zod";
import { resetPassword } from "@/services/password-reset.service";

const resetPasswordSchema = z.object({
  token: z.string().min(1, "Reset token is required"),
  newPassword: z.string().min(8, "Password must be at least 8 characters"),
});

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-real-ip") || "127.0.0.1";

const rateLimit = await resetPasswordRateLimit.limit(ip);

if (!rateLimit.success) {
  const retryAfter = Math.max(
    1,
    Math.ceil((rateLimit.reset - Date.now()) / 1000),
  );

  return NextResponse.json(
    {
      success: false,
      message: "Too many password reset attempts. Please try again later.",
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

    const validation = resetPasswordSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid reset request",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const { token, newPassword } = validation.data;

    await resetPassword(token, newPassword);

    return NextResponse.json({
      success: true,
      message: "Password reset successfully. Please log in with your new password.",
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "Invalid or expired password reset link"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: 400 },
      );
    }

    console.error("POST /api/auth/reset-password error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to reset password right now",
      },
      { status: 500 },
    );
  }
}
