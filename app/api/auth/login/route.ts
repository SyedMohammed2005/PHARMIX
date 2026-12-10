// import { NextResponse } from "next/server";
// import { prisma } from "@/lib/prisma";
// import { comparePassword } from "@/lib/auth";
// import { createToken } from "@/lib/jwt";

// import { createAuditLog } from "@/services/audit.service";
// import { AuditAction } from "@/src/generated/prisma/client";

// export async function POST(request: Request) {
//   try {
//     const body = await request.json();

//     const { email, password } = body;

//     if (!email || !password) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Email and password are required",
//         },
//         { status: 400 }
//       );
//     }

//     const user = await prisma.user.findUnique({
//       where: {
//         email,
//       },
//     });

//     if (!user) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Invalid email or password",
//         },
//         { status: 401 }
//       );
//     }

//     const passwordMatch = await comparePassword(
//       password,
//       user.password
//     );

//     if (!passwordMatch) {
//       return NextResponse.json(
//         {
//           success: false,
//           message: "Invalid email or password",
//         },
//         { status: 401 }
//       );
//     }

//    const token = await createToken({
//   userId: user.id,
//   role: user.role,
// });

// await createAuditLog({
//   userId: user.id,
//   action: AuditAction.LOGIN,
//   entity: "User",
//   entityId: user.id,
//   description: `User "${user.email}" logged in successfully`,
//   afterData: {
//     userId: user.id,
//     email: user.email,
//     role: user.role,
//   },
// });

// const { password: _, ...safeUser } = user;

// const response = NextResponse.json({
//   success: true,
//   message: "Login successful",
//   user: safeUser,
// });

// response.cookies.set("auth_token", token, {
//   httpOnly: true,
//   secure: process.env.NODE_ENV === "production",
//   sameSite: "lax",
//   maxAge: 60 * 60 * 24 * 7,
//   path: "/",
// });

// return response;
//   } catch (error) {
//     console.error("POST /api/auth/login error:", error);

//     return NextResponse.json(
//       {
//         success: false,
//         message: "Failed to login",
//       },
//       { status: 500 }
//     );
//   }
// }


import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { comparePassword } from "@/lib/auth";
import { createToken } from "@/lib/jwt";
import { loginRateLimit } from "@/lib/rate-limit";

import { createAuditLog } from "@/services/audit.service";
import { AuditAction } from "@/src/generated/prisma/client";

export async function POST(request: Request) {
  // 1. Identify the client using Vercel's trusted IP header.
  const clientIp =
    request.headers.get("x-real-ip") ||
    (process.env.NODE_ENV === "development"
      ? "127.0.0.1"
      : null);

  if (!clientIp) {
    return NextResponse.json(
      {
        success: false,
        message: "Unable to identify client",
      },
      { status: 503 },
    );
  }

  // 2. Apply rate limiting before password checks.
  try {
    const rateLimit = await loginRateLimit.limit(clientIp);

    if (!rateLimit.success) {
      const retryAfter = Math.max(
        1,
        Math.ceil((rateLimit.reset - Date.now()) / 1000),
      );

      return NextResponse.json(
        {
          success: false,
          message: "Too many login attempts. Please try again later.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(retryAfter),
            "X-RateLimit-Limit": String(rateLimit.limit),
            "X-RateLimit-Remaining": String(rateLimit.remaining),
          },
        },
      );
    }
  } catch (error) {
    console.error("Login rate limiter error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Login is temporarily unavailable. Please try again.",
      },
      { status: 503 },
    );
  }

  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        {
          success: false,
          message: "Email and password are required",
        },
        { status: 400 },
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email or password",
        },
        { status: 401 },
      );
    }

    const passwordMatch = await comparePassword(
      password,
      user.password,
    );

    if (!passwordMatch) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid email or password",
        },
        { status: 401 },
      );
    }

   const token = await createToken({
  userId: user.id,
  role: user.role,
  tokenVersion: user.tokenVersion,
});

    await createAuditLog({
      userId: user.id,
      action: AuditAction.LOGIN,
      entity: "User",
      entityId: user.id,
      description: `User "${user.email}" logged in successfully`,
      afterData: {
        userId: user.id,
        email: user.email,
        role: user.role,
      },
    });

    const { password: _, ...safeUser } = user;

    const response = NextResponse.json({
      success: true,
      message: "Login successful",
      user: safeUser,
    });

    response.cookies.set("auth_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("POST /api/auth/login error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to login",
      },
      { status: 500 },
    );
  }
}
