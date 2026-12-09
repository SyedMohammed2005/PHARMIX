
import { NextResponse } from "next/server";
import { copilotRateLimit } from "@/lib/rate-limit";

export async function enforceCopilotRateLimit(userId: string) {
  try {
    const result = await copilotRateLimit.limit(userId);

    if (!result.success) {
      const retryAfter = Math.max(
        1,
        Math.ceil((result.reset - Date.now()) / 1000),
      );

      return NextResponse.json(
        {
          success: false,
          message:
            "Too many Copilot requests. Please try again later.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(retryAfter),
            "X-RateLimit-Limit": String(result.limit),
            "X-RateLimit-Remaining": String(result.remaining),
          },
        },
      );
    }

    return null;
  } catch (error) {
    console.error("Copilot rate limiter error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          "Copilot is temporarily unavailable. Please try again.",
      },
      { status: 503 },
    );
  }
}
