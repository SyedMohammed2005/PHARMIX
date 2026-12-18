import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { createAuditLog } from "@/services/audit.service";
import {
  AuditAction,
  PaymentMethod,
  PaymentStatus,
  Prisma,
  StockTransactionType,
} from "@/src/generated/prisma/client";

type GetSalesParams = {
  customerId?: string;
  search?: string;
  paymentMethod?: PaymentMethod;
  startDate?: Date;
  endDate?: Date;
  page: number;
  limit: number;
};

export async function getSales({
  customerId,
  search,
  paymentMethod,
  startDate,
  endDate,
  page,
  limit,
}: GetSalesParams) {
  const skip = (page - 1) * limit;
  const where: Prisma.SaleWhereInput = {};

  if (customerId) {
    where.customerId = customerId;
  }

  if (search) {
    where.OR = [
      {
        invoiceNumber: {
          contains: search,
          mode: "insensitive",
        },
      },
      {
        customer: {
          name: {
            contains: search,
            mode: "insensitive",
          },
        },
      },
    ];
  }

  if (paymentMethod) {
    where.payment = {
      is: {
        method: paymentMethod,
      },
    };
  }

  if (startDate || endDate) {
    where.createdAt = {};

    if (startDate) {
      where.createdAt.gte = startDate;
    }

    if (endDate) {
      where.createdAt.lte = endDate;
    }
  }

  const [sales, total] = await Promise.all([
    prisma.sale.findMany({
      where,
      include: {
        customer: true,
        items: {
          include: {
            product: true,
            batch: true,
          },
        },
        payment: true,
      },
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take: limit,
    }),

    prisma.sale.count({ where }),
  ]);

  return {
    sales,
    total,
    totalPages: Math.ceil(total / limit),
  };
}

type ValidatedSaleItem = {
  item: {
    productId: string;
    batchId: string;
    quantity: number;
  };
  batch: Prisma.BatchGetPayload<{
    include: {
      product: {
        include: {
          inventory: true;
        };
      };
    };
  }>;
};

type CreateSaleParams = {
  userId: string;
  idempotencyKey: string;
  customerId?: string;
  items: {
    productId: string;
    batchId: string;
    quantity: number;
  }[];
discountPercent: number;
  paymentMethod: PaymentMethod;
};

// Return an existing sale in the same shape as a newly created sale.
async function getExistingSale(idempotencyKey: string) {
  const existingSale = await prisma.sale.findUnique({
    where: {
      idempotencyKey,
    },
    include: {
      payment: true,
    },
  });

  if (!existingSale) {
    return null;
  }

  // A successfully completed sale must have a payment.
  if (!existingSale.payment) {
    throw new Error(
      `Existing sale ${existingSale.invoiceNumber} has no payment record.`,
    );
  }

  const { payment, ...sale } = existingSale;

  return {
    sale,
    payment,
  };
}

function isIdempotencyConflict(error: unknown): boolean {
  if (
    !(error instanceof Prisma.PrismaClientKnownRequestError) ||
    error.code !== "P2002"
  ) {
    return false;
  }

  const target = error.meta?.target;

  // Standard Prisma error format.
  if (Array.isArray(target)) {
    return target.some(
      (field) =>
        String(field).toLowerCase() === "idempotencykey",
    );
  }

  if (
    typeof target === "string" &&
    target.toLowerCase().includes("idempotencykey")
  ) {
    return true;
  }

  // Prisma 7 driver-adapter fallback.
  // The adapter may omit meta.target.
  const modelName = error.meta?.modelName;

  return (
    modelName === "Sale" &&
    /idempotencyKey/i.test(error.message)
  );
}


export async function createSale({
  userId,
  idempotencyKey,
  customerId,
   items,
  discountPercent,
  paymentMethod,
}: CreateSaleParams) {
  // 1. Validate idempotency key.
  if (
    typeof idempotencyKey !== "string" ||
    idempotencyKey.trim().length === 0
  ) {
    throw new Error("A valid idempotency key is required");
  }

  // 2. Return the original sale if this checkout was already processed.
  const existingSale = await getExistingSale(idempotencyKey);

  if (existingSale) {
    return existingSale;
  }

  // 3. Validate customer.
  if (customerId) {
    const customer = await prisma.customer.findUnique({
      where: {
        id: customerId,
      },
    });

    if (!customer) {
      throw new Error("Customer not found");
    }
  }

  // 4. Validate sale items.
  if (items.length === 0) {
    throw new Error("Sale must contain at least one item");
  }

  for (const item of items) {
    if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
      throw new Error("Sale quantity must be a positive integer");
    }
  }

  // 5. Prevent duplicate product + batch combinations.
  const itemKeys = items.map((item) => `${item.productId}-${item.batchId}`);

  if (new Set(itemKeys).size !== itemKeys.length) {
    throw new Error("Duplicate product and batch found in sale items");
  }

  // 6. Validate batches.
  const validatedItems: ValidatedSaleItem[] = [];

  for (const item of items) {
    const batch = await prisma.batch.findUnique({
      where: {
        id: item.batchId,
      },
      include: {
        product: {
          include: {
            inventory: true,
          },
        },
      },
    });

    if (!batch) {
      throw new Error(`Batch not found: ${item.batchId}`);
    }

    if (batch.productId !== item.productId) {
      throw new Error(`Batch does not belong to product: ${item.productId}`);
    }

    if (batch.expiryDate < new Date()) {
      throw new Error(`Batch ${batch.batchNumber} is expired`);
    }

    if (batch.quantity < item.quantity) {
      throw new Error(`Insufficient batch stock for ${batch.product.name}`);
    }

    if (!batch.product.inventory) {
      throw new Error(`Inventory not found for ${batch.product.name}`);
    }

    validatedItems.push({
      item,
      batch,
    });
  }

  // 7. Calculate totals using actual product GST.
   // 7. Calculate discount and GST using actual product GST.
  const roundCurrency = (value: number) =>
    Math.round((value + Number.EPSILON) * 100) / 100;

  if (
    !Number.isFinite(discountPercent) ||
    discountPercent < 0 ||
    discountPercent > 100
  ) {
    throw new Error("Invalid discount percentage");
  }

  const subtotal = roundCurrency(
    validatedItems.reduce(
      (total, { item, batch }) =>
        total + batch.sellingPrice * item.quantity,
      0,
    ),
  );

  const discount = roundCurrency(
    subtotal * (discountPercent / 100),
  );

  const taxableSubtotal = roundCurrency(subtotal - discount);

  let tax = 0;

  for (const { item, batch } of validatedItems) {
    const itemSubtotal = batch.sellingPrice * item.quantity;

    const itemDiscount =
      subtotal > 0
        ? discount * (itemSubtotal / subtotal)
        : 0;

    const taxableItemAmount = itemSubtotal - itemDiscount;

    const itemTax = roundCurrency(
      taxableItemAmount * (batch.product.gst / 100),
    );

    tax = roundCurrency(tax + itemTax);
  }

  const cgst = roundCurrency(tax / 2);
  const sgst = roundCurrency(tax - cgst);

  const totalAmount = roundCurrency(
    taxableSubtotal + cgst + sgst,
  );

  // 8. Execute atomic sale transaction.
  const executeSaleTransaction = (invoiceNumber: string) =>
    prisma.$transaction(
      async (tx) => {
        const sale = await tx.sale.create({
          data: {
            invoiceNumber,
            idempotencyKey,
            customerId,
            subtotal,
            discount,
            discountPercent,
            tax,
            cgst,
            sgst,
            totalAmount,
          },
        });

        // 9. Create sale items and update stock.
        for (const { item, batch } of validatedItems) {
          await tx.saleItem.create({
            data: {
              saleId: sale.id,
              productId: item.productId,
              batchId: item.batchId,
              quantity: item.quantity,
              unitPrice: batch.sellingPrice,
              gst: batch.product.gst,
              subtotal: batch.sellingPrice * item.quantity,
            },
          });

          // 10. Conditionally deduct batch stock.
          const batchUpdate = await tx.batch.updateMany({
            where: {
              id: item.batchId,
              productId: item.productId,
              quantity: {
                gte: item.quantity,
              },
              expiryDate: {
                gte: new Date(),
              },
            },
            data: {
              quantity: {
                decrement: item.quantity,
              },
            },
          });

          if (batchUpdate.count !== 1) {
            throw new Error(
              `CONCURRENT_STOCK_CONFLICT: Batch stock changed for ${batch.product.name}. Please refresh and try again.`,
            );
          }

          // 11. Conditionally deduct inventory stock.
          const inventoryUpdate = await tx.inventory.updateMany({
            where: {
              id: batch.product.inventory!.id,
              productId: item.productId,
              quantity: {
                gte: item.quantity,
              },
            },
            data: {
              quantity: {
                decrement: item.quantity,
              },
            },
          });

          if (inventoryUpdate.count !== 1) {
            throw new Error(
              `Insufficient inventory stock for ${batch.product.name}. Please refresh and try again.`,
            );
          }

          // 12. Record stock transaction.
          await tx.stockTransaction.create({
            data: {
              inventoryId: batch.product.inventory!.id,
              type: StockTransactionType.SALE,
              quantity: item.quantity,
              reason: `Sale ${invoiceNumber}`,
            },
          });
        }

        // 13. Create payment.
        const payment = await tx.payment.create({
          data: {
            saleId: sale.id,
            amount: totalAmount,
            method: paymentMethod,
            status: PaymentStatus.COMPLETED,
          },
        });

        return {
          sale,
          payment,
        };
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      },
    );

  // 14. Retry serialization conflicts.
  // 14. Retry serialization and idempotency conflicts.
  let result: Awaited<ReturnType<typeof executeSaleTransaction>> | undefined;

  let isNewSale = false;

  const MAX_RETRIES = 3;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const invoiceNumber = `INV-${Date.now()}-${randomUUID()}`;

      result = await executeSaleTransaction(invoiceNumber);
      isNewSale = true;
      break;
    } catch (error) {
      // Another request may have completed this checkout.
      if (isIdempotencyConflict(error)) {
        for (let lookupAttempt = 1; lookupAttempt <= 3; lookupAttempt++) {
          const existingResult = await getExistingSale(idempotencyKey);

          if (existingResult) {
            result = existingResult;
            break;
          }

          await new Promise((resolve) =>
            setTimeout(resolve, 100 * lookupAttempt),
          );
        }

        if (result) {
          break;
        }

        throw error;
      }

      const isSerializationConflict =
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2034";

      if (!isSerializationConflict || attempt === MAX_RETRIES) {
        throw error;
      }

      // Brief backoff before retrying the transaction.
      await new Promise((resolve) => setTimeout(resolve, 100 * attempt));
    }
  }
  // 15. Ensure transaction result exists.
  if (!result) {
    throw new Error("Sale transaction could not be completed.");
  }

  // 16. Audit only newly created sales.
  if (isNewSale) {
    await createAuditLog({
      userId,
      action: AuditAction.SALE_CREATED,
      entity: "Sale",
      entityId: result.sale.id,
      description: `Sale "${result.sale.invoiceNumber}" was created`,
      afterData: result,
    });
  }

  return result;
}
