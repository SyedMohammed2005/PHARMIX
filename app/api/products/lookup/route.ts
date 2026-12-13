import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/authorization";
import { enforceApiRateLimit } from "@/lib/api-rate-limit";
import { getProductByCode } from "@/services/product.service";

export async function GET(request: Request) {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        {
          success: false,
          message: "Not authenticated",
        },
        { status: 401 },
      );
    }

    const rateLimitResponse = await enforceApiRateLimit(
      currentUser.userId,
    );

    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code")?.trim();

    if (!code || code.length < 2 || code.length > 128) {
      return NextResponse.json(
        {
          success: false,
          message: "A valid barcode or SKU is required",
        },
        { status: 400 },
      );
    }

    const product = await getProductByCode(code);

    if (!product) {
      return NextResponse.json(
        {
          success: false,
          message: "No product found for this barcode or SKU",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      product,
    });
  } catch (error) {
    console.error("GET /api/products/lookup error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to look up product",
      },
      { status: 500 },
    );
  }
}