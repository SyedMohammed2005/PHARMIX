
import {
  Package,
  ShoppingCart,
  IndianRupee,
} from "lucide-react";

type TopProduct = {
  productId: string;
  name: string;
  sku: string;
  quantitySold: number;
  salesAmount: number;
  orderCount: number;
};

type TopProductsProps = {
  products: TopProduct[];
};

export function TopProducts({
  products,
}: TopProductsProps) {
  return (
    <section className="min-w-0 rounded-xl border bg-white p-4 shadow-sm sm:p-5 lg:p-6">
      <div className="mb-5 sm:mb-6">
        <h2 className="text-lg font-semibold text-gray-900">
          Top Selling Products
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Best performing products based on quantity sold.
        </p>
      </div>

      {products.length === 0 ? (
        <div className="flex h-52 items-center justify-center rounded-lg border border-dashed px-4 text-center text-sm text-gray-500">
          No sales data available yet.
        </div>
      ) : (
        <div className="space-y-3">
          {products.map((product, index) => (
            <div
              key={product.productId}
              className="flex min-w-0 flex-col gap-4 rounded-lg border p-3 sm:p-4 md:flex-row md:items-center md:justify-between"
            >
              {/* Ranking and product information */}
              <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-sm font-bold text-gray-700">
                  #{index + 1}
                </div>

                <div className="min-w-0">
                  <p className="break-words font-semibold text-gray-900">
                    {product.name}
                  </p>

                  <p className="break-all text-xs text-gray-500 sm:text-sm">
                    SKU: {product.sku}
                  </p>
                </div>
              </div>

              {/* Product analytics */}
              <div className="grid grid-cols-3 gap-2 border-t pt-3 text-left sm:gap-4 md:w-auto md:border-0 md:pt-0 md:text-right">
                <div>
                  <div className="flex items-center gap-1 text-xs text-gray-500 md:justify-end sm:text-sm">
                    <Package size={14} />
                    Quantity
                  </div>

                  <p className="mt-1 font-semibold text-gray-900">
                    {product.quantitySold}
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-1 text-xs text-gray-500 md:justify-end sm:text-sm">
                    <IndianRupee size={14} />
                    Sales
                  </div>

                  <p className="mt-1 break-words font-semibold text-gray-900">
                    ₹{product.salesAmount.toLocaleString("en-IN")}
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-1 text-xs text-gray-500 md:justify-end sm:text-sm">
                    <ShoppingCart size={14} />
                    Orders
                  </div>

                  <p className="mt-1 font-semibold text-gray-900">
                    {product.orderCount}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
