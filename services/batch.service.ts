// import { prisma } from "@/lib/prisma";
// import { createAuditLog } from "@/services/audit.service";
// import { createNotification } from "@/services/notification.service";

// import {
//   AuditAction,
//   NotificationSeverity,
//   NotificationType,
// } from "../src/generated/prisma/client";

// export async function getBatches() {
//   return prisma.batch.findMany({
//     orderBy: {
//       expiryDate: "asc",
//     },
//     include: {
//       product: true,
//     },
//   });
// }

// export async function getBatchById(id: string) {
//   return prisma.batch.findUnique({
//     where: {
//       id,
//     },
//     include: {
//       product: true,
//     },
//   });
// }

// export async function createBatch(
//   data: {
//     batchNumber: string;
//     productId: string;
//     manufactureDate: Date;
//     expiryDate: Date;
//     quantity: number;
//     purchasePrice: number;
//     sellingPrice: number;
//   },
//   userId: string,
// ) {
//   const product = await prisma.product.findUnique({
//     where: {
//       id: data.productId,
//     },
//   });

//   if (!product) {
//     const error = new Error("Product not found");
//     error.name = "PRODUCT_NOT_FOUND";
//     throw error;
//   }

//   const existingBatch = await prisma.batch.findUnique({
//     where: {
//       batchNumber: data.batchNumber,
//     },
//   });

//   if (existingBatch) {
//     const error = new Error(
//       "Batch with this batch number already exists",
//     );
//     error.name = "DUPLICATE_BATCH";
//     throw error;
//   }

//   const batch = await prisma.batch.create({
//     data,
//     include: {
//       product: true,
//     },
//   });

//   await createAuditLog({
//     userId,
//     action: AuditAction.BATCH_CREATED,
//     entity: "Batch",
//     entityId: batch.id,
//     description: `Batch "${batch.batchNumber}" was created for product "${batch.product.name}"`,
//     afterData: batch,
//   });

//   return batch;
// }

// export async function updateBatch(
//   id: string,
//   data: {
//     batchNumber?: string;
//     manufactureDate?: Date;
//     expiryDate?: Date;
//     quantity?: number;
//     purchasePrice?: number;
//     sellingPrice?: number;
//   },
//   userId: string,
// ) {
//   const existingBatch = await prisma.batch.findUnique({
//     where: {
//       id,
//     },
//     include: {
//       product: true,
//     },
//   });

//   if (!existingBatch) {
//     return null;
//   }

//   if (
//     data.batchNumber &&
//     data.batchNumber !== existingBatch.batchNumber
//   ) {
//     const duplicateBatch =
//       await prisma.batch.findUnique({
//         where: {
//           batchNumber: data.batchNumber,
//         },
//       });

//     if (
//       duplicateBatch &&
//       duplicateBatch.id !== id
//     ) {
//       const error = new Error(
//         "Batch with this batch number already exists",
//       );
//       error.name = "DUPLICATE_BATCH";
//       throw error;
//     }
//   }

//   const updatedBatch = await prisma.batch.update({
//     where: {
//       id,
//     },
//     data,
//     include: {
//       product: true,
//     },
//   });

//   await createAuditLog({
//     userId,
//     action: AuditAction.BATCH_UPDATED,
//     entity: "Batch",
//     entityId: updatedBatch.id,
//     description: `Batch "${updatedBatch.batchNumber}" was updated for product "${updatedBatch.product.name}"`,
//     beforeData: existingBatch,
//     afterData: updatedBatch,
//   });

//   return updatedBatch;
// }

// export async function deleteBatch(
//   id: string,
//   userId: string,
// ) {
//   const existingBatch = await prisma.batch.findUnique({
//     where: {
//       id,
//     },
//     include: {
//       product: true,
//     },
//   });

//   if (!existingBatch) {
//     return null;
//   }

//   await prisma.batch.delete({
//     where: {
//       id,
//     },
//   });

//   await createAuditLog({
//     userId,
//     action: AuditAction.DELETE,
//     entity: "Batch",
//     entityId: existingBatch.id,
//     description: `Batch "${existingBatch.batchNumber}" was deleted from product "${existingBatch.product.name}"`,
//     beforeData: existingBatch,
//   });

//   return true;
// }

// export async function getExpiringBatches(
//   days = 30,
// ) {
//   const today = new Date();
//   const futureDate = new Date(today);

//   futureDate.setDate(
//     futureDate.getDate() + days,
//   );

//   return prisma.batch.findMany({
//     where: {
//       expiryDate: {
//         gte: today,
//         lte: futureDate,
//       },
//       quantity: {
//         gt: 0,
//       },
//     },
//     include: {
//       product: true,
//     },
//     orderBy: {
//       expiryDate: "asc",
//     },
//   });
// }

// export async function getExpiredBatches() {
//   const today = new Date();

//   return prisma.batch.findMany({
//     where: {
//       expiryDate: {
//         lt: today,
//       },
//       quantity: {
//         gt: 0,
//       },
//     },
//     include: {
//       product: true,
//     },
//     orderBy: {
//       expiryDate: "asc",
//     },
//   });
// }

// export async function createExpiryRiskNotification(
//   batchId: string,
//   userId: string,
//   days = 30,
// ) {
//   const batch = await prisma.batch.findUnique({
//     where: {
//       id: batchId,
//     },
//     include: {
//       product: true,
//     },
//   });

//   if (!batch) {
//     return null;
//   }

//   if (batch.quantity <= 0) {
//     return null;
//   }

//   const today = new Date();

//   const expiryTime =
//     batch.expiryDate.getTime();

//   const todayTime =
//     today.getTime();

//   const millisecondsPerDay =
//     1000 * 60 * 60 * 24;

//   const daysUntilExpiry = Math.ceil(
//     (expiryTime - todayTime) /
//       millisecondsPerDay,
//   );

//   if (
//     daysUntilExpiry < 0 ||
//     daysUntilExpiry > days
//   ) {
//     return null;
//   }

//   const existingNotification =
//     await prisma.notification.findFirst({
//       where: {
//         userId,
//         type: NotificationType.EXPIRY_RISK,
//         entity: "Batch",
//         entityId: batch.id,
//         isRead: false,
//       },
//     });
// if (existingNotification) {
//   return null;
// }
//   const severity =
//     daysUntilExpiry <= 7
//       ? NotificationSeverity.CRITICAL
//       : NotificationSeverity.WARNING;

//   return createNotification({
//     userId,
//     type: NotificationType.EXPIRY_RISK,
//     severity,
//     title: "Batch expiry risk",
//     message:
//       daysUntilExpiry === 0
//         ? `${batch.product.name} batch "${batch.batchNumber}" expires today. Remaining quantity: ${batch.quantity}.`
//         : `${batch.product.name} batch "${batch.batchNumber}" expires in ${daysUntilExpiry} day${daysUntilExpiry === 1 ? "" : "s"}. Remaining quantity: ${batch.quantity}.`,
//     entity: "Batch",
//     entityId: batch.id,
//   });
// }

// export async function generateExpiryRiskNotifications(
//   userId: string,
//   days = 30,
// ) {
//   const expiringBatches =
//     await getExpiringBatches(days);

//   const notifications = [];

//   for (const batch of expiringBatches) {
//     const notification =
//       await createExpiryRiskNotification(
//         batch.id,
//         userId,
//         days,
//       );

//     if (notification) {
//       notifications.push(notification);
//     }
//   }

//   return {
//     checkedBatches: expiringBatches.length,
//     notificationsCreated: notifications.length,
//     notifications,
//   };
// }



import { prisma } from "@/lib/prisma";
import { createAuditLog } from "@/services/audit.service";
import { createNotification } from "@/services/notification.service";

import {
  AuditAction,
  NotificationSeverity,
  NotificationType,
  StockTransactionType,
  Prisma,
} from "../src/generated/prisma/client";

export async function getBatches() {
  return prisma.batch.findMany({
    orderBy: {
      expiryDate: "asc",
    },
    include: {
      product: true,
    },
  });
}

export async function getBatchById(id: string) {
  return prisma.batch.findUnique({
    where: {
      id,
    },
    include: {
      product: true,
    },
  });
}

export async function createBatch(
  data: {
    batchNumber: string;
    productId: string;
    manufactureDate: Date;
    expiryDate: Date;
    quantity: number;
    purchasePrice: number;
    sellingPrice: number;
  },
  userId: string,
) {
  const batch = await prisma.$transaction(
    async (tx) => {
      const product = await tx.product.findUnique({
        where: {
          id: data.productId,
        },
      });

      if (!product) {
        const error = new Error("Product not found");
        error.name = "PRODUCT_NOT_FOUND";
        throw error;
      }

      const existingBatch = await tx.batch.findUnique({
        where: {
          batchNumber: data.batchNumber,
        },
      });

      if (existingBatch) {
        const error = new Error(
          "Batch with this batch number already exists",
        );
        error.name = "DUPLICATE_BATCH";
        throw error;
      }

      let inventory = null;

      if (data.quantity > 0) {
        inventory = await tx.inventory.findUnique({
          where: {
            productId: data.productId,
          },
        });

        if (!inventory) {
          throw new Error(
            "Inventory record not found for this product. Create inventory before adding batch stock.",
          );
        }

        if (
          inventory.maximumStock !== null &&
          inventory.quantity + data.quantity >
            inventory.maximumStock
        ) {
          throw new Error(
            "Adding this batch would exceed the maximum inventory stock limit.",
          );
        }
      }

      const createdBatch = await tx.batch.create({
        data,
        include: {
          product: true,
        },
      });

      if (data.quantity > 0 && inventory) {
        const inventoryUpdate =
          await tx.inventory.updateMany({
            where: {
              id: inventory.id,
              quantity: inventory.quantity,
            },
            data: {
              quantity: {
                increment: data.quantity,
              },
            },
          });

        if (inventoryUpdate.count !== 1) {
          throw new Error(
            "CONCURRENT_STOCK_CONFLICT: Inventory changed while creating the batch. Please refresh and try again.",
          );
        }

        await tx.stockTransaction.create({
          data: {
            inventoryId: inventory.id,
            type: StockTransactionType.ADJUSTMENT,
            quantity: data.quantity,
            reason: `New batch ${createdBatch.batchNumber} created`,
          },
        });
      }

      return createdBatch;
    },
    {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
    },
  );

  await createAuditLog({
    userId,
    action: AuditAction.BATCH_CREATED,
    entity: "Batch",
    entityId: batch.id,
    description: `Batch "${batch.batchNumber}" was created for product "${batch.product.name}"`,
    afterData: batch,
  });

  return batch;
}

export async function updateBatch(
  id: string,
  data: {
    batchNumber?: string;
    manufactureDate?: Date;
    expiryDate?: Date;
    quantity?: number;
    purchasePrice?: number;
    sellingPrice?: number;
  },
  userId: string,
) {
  const result = await prisma.$transaction(
    async (tx) => {
      const existingBatch = await tx.batch.findUnique({
        where: {
          id,
        },
        include: {
          product: true,
        },
      });

      if (!existingBatch) {
        return null;
      }

      if (
        data.batchNumber &&
        data.batchNumber !== existingBatch.batchNumber
      ) {
        const duplicateBatch = await tx.batch.findUnique({
          where: {
            batchNumber: data.batchNumber,
          },
        });

        if (duplicateBatch && duplicateBatch.id !== id) {
          const error = new Error(
            "Batch with this batch number already exists",
          );
          error.name = "DUPLICATE_BATCH";
          throw error;
        }
      }

      const quantityDelta =
        data.quantity !== undefined
          ? data.quantity - existingBatch.quantity
          : 0;

      if (quantityDelta !== 0) {
        const inventory = await tx.inventory.findUnique({
          where: {
            productId: existingBatch.productId,
          },
        });

        if (!inventory) {
          throw new Error(
            "Inventory record not found for this product.",
          );
        }

        const newInventoryQuantity =
          inventory.quantity + quantityDelta;

        if (newInventoryQuantity < 0) {
          throw new Error(
            "Insufficient inventory stock to reduce this batch quantity.",
          );
        }

        if (
          inventory.maximumStock !== null &&
          newInventoryQuantity > inventory.maximumStock
        ) {
          throw new Error(
            "This batch update would exceed the maximum inventory stock limit.",
          );
        }

        const inventoryUpdate =
          await tx.inventory.updateMany({
            where: {
              id: inventory.id,
              quantity: inventory.quantity,
            },
            data: {
              quantity: {
                increment: quantityDelta,
              },
            },
          });

        if (inventoryUpdate.count !== 1) {
          throw new Error(
            "CONCURRENT_STOCK_CONFLICT: Inventory changed while updating the batch. Please refresh and try again.",
          );
        }

        await tx.stockTransaction.create({
          data: {
            inventoryId: inventory.id,
            type: StockTransactionType.ADJUSTMENT,
            quantity: quantityDelta,
            reason: `Batch ${existingBatch.batchNumber} quantity adjusted`,
          },
        });
      }

      const batchUpdate = await tx.batch.updateMany({
        where: {
          id,
          quantity: existingBatch.quantity,
        },
        data,
      });

      if (batchUpdate.count !== 1) {
        throw new Error(
          "CONCURRENT_STOCK_CONFLICT: Batch changed while updating. Please refresh and try again.",
        );
      }

      const updatedBatch = await tx.batch.findUnique({
        where: {
          id,
        },
        include: {
          product: true,
        },
      });

      if (!updatedBatch) {
        throw new Error("Updated batch could not be found.");
      }

      return {
        before: existingBatch,
        after: updatedBatch,
      };
    },
    {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
    },
  );

  if (!result) {
    return null;
  }

  await createAuditLog({
    userId,
    action: AuditAction.BATCH_UPDATED,
    entity: "Batch",
    entityId: result.after.id,
    description: `Batch "${result.after.batchNumber}" was updated for product "${result.after.product.name}"`,
    beforeData: result.before,
    afterData: result.after,
  });

  return result.after;
}

export async function deleteBatch(
  id: string,
  userId: string,
) {
  const existingBatch = await prisma.$transaction(
    async (tx) => {
      const batch = await tx.batch.findUnique({
        where: {
          id,
        },
        include: {
          product: true,
        },
      });

      if (!batch) {
        return null;
      }

      if (batch.quantity > 0) {
        throw new Error(
          "Cannot delete a batch with remaining stock. Reduce or dispose of its stock first.",
        );
      }

      const [purchaseItemCount, saleItemCount] =
        await Promise.all([
          tx.purchaseItem.count({
            where: {
              batchId: id,
            },
          }),
          tx.saleItem.count({
            where: {
              batchId: id,
            },
          }),
        ]);

      if (purchaseItemCount > 0 || saleItemCount > 0) {
        throw new Error(
          "Cannot delete a batch linked to purchase or sale history.",
        );
      }

      await tx.batch.delete({
        where: {
          id,
        },
      });

      return batch;
    },
    {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
    },
  );

  if (!existingBatch) {
    return null;
  }

  await createAuditLog({
    userId,
    action: AuditAction.DELETE,
    entity: "Batch",
    entityId: existingBatch.id,
    description: `Batch "${existingBatch.batchNumber}" was deleted from product "${existingBatch.product.name}"`,
    beforeData: existingBatch,
  });

  return true;
}

export async function getExpiringBatches(days = 30) {
  const today = new Date();
  const futureDate = new Date(today);

  futureDate.setDate(futureDate.getDate() + days);

  return prisma.batch.findMany({
    where: {
      expiryDate: {
        gte: today,
        lte: futureDate,
      },
      quantity: {
        gt: 0,
      },
    },
    include: {
      product: true,
    },
    orderBy: {
      expiryDate: "asc",
    },
  });
}

export async function getExpiredBatches() {
  const today = new Date();

  return prisma.batch.findMany({
    where: {
      expiryDate: {
        lt: today,
      },
      quantity: {
        gt: 0,
      },
    },
    include: {
      product: true,
    },
    orderBy: {
      expiryDate: "asc",
    },
  });
}

export async function createExpiryRiskNotification(
  batchId: string,
  userId: string,
  days = 30,
) {
  const batch = await prisma.batch.findUnique({
    where: {
      id: batchId,
    },
    include: {
      product: true,
    },
  });

  if (!batch || batch.quantity <= 0) {
    return null;
  }

  const today = new Date();

  const expiryTime = batch.expiryDate.getTime();
  const todayTime = today.getTime();

  const millisecondsPerDay = 1000 * 60 * 60 * 24;

  const daysUntilExpiry = Math.ceil(
    (expiryTime - todayTime) / millisecondsPerDay,
  );

  if (daysUntilExpiry < 0 || daysUntilExpiry > days) {
    return null;
  }

  const existingNotification =
    await prisma.notification.findFirst({
      where: {
        userId,
        type: NotificationType.EXPIRY_RISK,
        entity: "Batch",
        entityId: batch.id,
        isRead: false,
      },
    });

  if (existingNotification) {
    return null;
  }

  const severity =
    daysUntilExpiry <= 7
      ? NotificationSeverity.CRITICAL
      : NotificationSeverity.WARNING;

  return createNotification({
    userId,
    type: NotificationType.EXPIRY_RISK,
    severity,
    title: "Batch expiry risk",
    message:
      daysUntilExpiry === 0
        ? `${batch.product.name} batch "${batch.batchNumber}" expires today. Remaining quantity: ${batch.quantity}.`
        : `${batch.product.name} batch "${batch.batchNumber}" expires in ${daysUntilExpiry} day${daysUntilExpiry === 1 ? "" : "s"}. Remaining quantity: ${batch.quantity}.`,
    entity: "Batch",
    entityId: batch.id,
  });
}

export async function generateExpiryRiskNotifications(
  userId: string,
  days = 30,
) {
  const expiringBatches = await getExpiringBatches(days);

  const notifications = [];

  for (const batch of expiringBatches) {
    const notification = await createExpiryRiskNotification(
      batch.id,
      userId,
      days,
    );

    if (notification) {
      notifications.push(notification);
    }
  }

  return {
    checkedBatches: expiringBatches.length,
    notificationsCreated: notifications.length,
    notifications,
  };
}
