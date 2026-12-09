
import { NextResponse } from "next/server";
import { apiRateLimit } from "@/lib/rate-limit";

export async function enforceApiRateLimit(userId: string) {
  try {
    const result = await apiRateLimit.limit(userId);

    if (!result.success) {
      const retryAfter = Math.max(
        1,
        Math.ceil((result.reset - Date.now()) / 1000),
      );

      return NextResponse.json(
        {
          success: false,
          message: "Too many API requests. Please try again later.",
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
    console.error("API rate limiter error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Service temporarily unavailable. Please try again.",
      },
      { status: 503 },
    );
  }
}
