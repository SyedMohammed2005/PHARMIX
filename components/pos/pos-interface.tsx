
"use client";

import { BarcodeScanner } from "@/components/scanner/barcode-scanner";
import { useEffect, useMemo, useRef, useState } from "react";

type Product = {
  id: string;
  name: string;
  sku: string;
  barcode?: string | null;
  sellingPrice: number;
  mrp: number;
  gst: number;
  inventory: {
    quantity: number;
  } | null;
};

type ProductsResponse = {
  success: boolean;
  count: number;
  products: Product[];
};

type Batch = {
  id: string;
  batchNumber: string;
  productId: string;
  expiryDate: string;
  quantity: number;
  sellingPrice: number;
};

type BatchesResponse = {
  success: boolean;
  count: number;
  batches: Batch[];
};

type CartItem = {
  product: Product;
  batchId: string;
  batchNumber: string;
  batchExpiryDate: string;
  availableBatchStock: number;
  unitPrice: number;
  quantity: number;
};

type CheckoutPayload = {
  items: {
    productId: string;
    batchId: string;
    quantity: number;
  }[];
  discountPercent: number;
  paymentMethod: "CASH" | "CARD" | "UPI";
};

type IdempotencyEntry = {
  fingerprint: string;
  key: string;
};

type CompletedSale = {
  id: string;
  invoiceNumber: string;
  createdAt: string;
  subtotal: number;
  discount: number;
  discountPercent: number;
  tax: number;
  cgst: number;
  sgst: number;
  totalAmount: number;
  customer: {
    name: string;
  } | null;
  items: {
    id: string;
    quantity: number;
    unitPrice: number;
    gst: number;
    subtotal: number;
    product: {
      name: string;
      sku: string;
    };
    batch: {
      batchNumber: string;
      expiryDate: string;
    };
  }[];
  payment: {
    amount: number;
    method: "CASH" | "CARD" | "UPI";
    status: string;
  } | null;
};

type InvoiceResponse = {
  success: boolean;
  sales: CompletedSale[];
};

export function PosInterface() {
  const [search, setSearch] = useState("");
  const [showScanner, setShowScanner] = useState(false);
  const [lookingUpCode, setLookingUpCode] = useState(false);

  const [completedSale, setCompletedSale] =
    useState<CompletedSale | null>(null);

  const [discountPercent, setDiscountPercent] = useState(0);
  const [products, setProducts] = useState<Product[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);

  const [loadingProducts, setLoadingProducts] = useState(false);
  const [loadingBatches, setLoadingBatches] = useState(true);

  const [message, setMessage] = useState("");
  const [showPayment, setShowPayment] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState<
    "CASH" | "CARD" | "UPI"
  >("CASH");

  const [processingSale, setProcessingSale] = useState(false);
  const [saleSuccess, setSaleSuccess] = useState("");

  const processingSaleRef = useRef(false);
  const idempotencyRef = useRef<IdempotencyEntry | null>(null);

  // Fetch batches once.
  useEffect(() => {
    const fetchBatches = async () => {
      setLoadingBatches(true);

      try {
        const response = await fetch("/api/batches");
        const result: BatchesResponse = await response.json();

        if (result.success) {
          setBatches(result.batches);
        } else {
          setBatches([]);
        }
      } catch (error) {
        console.error("Failed to fetch batches:", error);
        setBatches([]);
      } finally {
        setLoadingBatches(false);
      }
    };

    fetchBatches();
  }, []);

  // Search products.
  useEffect(() => {
    const searchProducts = async () => {
      setLoadingProducts(true);

      try {
        const response = await fetch(
          `/api/products?search=${encodeURIComponent(search)}`,
        );

        const result: ProductsResponse = await response.json();

        if (result.success) {
          setProducts(result.products);
        } else {
          setProducts([]);
        }
      } catch (error) {
        console.error("Failed to search products:", error);
        setProducts([]);
      } finally {
        setLoadingProducts(false);
      }
    };

    const timeoutId = setTimeout(searchProducts, 300);

    return () => clearTimeout(timeoutId);
  }, [search]);

  // Get valid batches using FEFO.
  const getValidBatch = (productId: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const validBatches = batches
      .filter((batch) => {
        const expiryDate = new Date(batch.expiryDate);
        expiryDate.setHours(0, 0, 0, 0);

        return (
          batch.productId === productId &&
          batch.quantity > 0 &&
          expiryDate >= today
        );
      })
      .sort(
        (a, b) =>
          new Date(a.expiryDate).getTime() -
          new Date(b.expiryDate).getTime(),
      );

    return validBatches[0] ?? null;
  };

  // Add medicine to cart.
  const addToCart = (product: Product) => {
    if (processingSaleRef.current) return;

    setMessage("");

    const selectedBatch = getValidBatch(product.id);

    if (!selectedBatch) {
      setMessage(
        `${product.name} does not have any valid batch available for sale.`,
      );
      return;
    }

    setCart((currentCart) => {
      const existingItem = currentCart.find(
        (item) =>
          item.product.id === product.id &&
          item.batchId === selectedBatch.id,
      );

      if (existingItem) {
        if (existingItem.quantity >= selectedBatch.quantity) {
          setMessage(
            `Cannot add more ${product.name}. Maximum batch stock reached.`,
          );
          return currentCart;
        }

        return currentCart.map((item) =>
          item.product.id === product.id &&
          item.batchId === selectedBatch.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }

      return [
        ...currentCart,
        {
          product,
          batchId: selectedBatch.id,
          batchNumber: selectedBatch.batchNumber,
          batchExpiryDate: selectedBatch.expiryDate,
          availableBatchStock: selectedBatch.quantity,
          unitPrice: selectedBatch.sellingPrice,
          quantity: 1,
        },
      ];
    });
  };

  // Handle scanned barcode or QR code.
  const handleBarcodeDetected = async (code: string) => {
    setShowScanner(false);
    setLookingUpCode(true);
    setMessage("");

    try {
      const response = await fetch(
        `/api/products/lookup?code=${encodeURIComponent(code.trim())}`,
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        setMessage(result.message || "Product not found.");
        return;
      }

      const product: Product = result.product;
      addToCart(product);
    } catch (error) {
      console.error("Barcode lookup failed:", error);
      setMessage("Unable to look up the scanned product.");
    } finally {
      setLookingUpCode(false);
    }
  };

  // Increase quantity.
  const increaseQuantity = (productId: string, batchId: string) => {
    if (processingSaleRef.current) return;

    setMessage("");

    setCart((currentCart) =>
      currentCart.map((item) => {
        if (item.product.id === productId && item.batchId === batchId) {
          if (item.quantity >= item.availableBatchStock) {
            setMessage(
              `Cannot add more ${item.product.name}. Maximum batch stock reached.`,
            );
            return item;
          }

          return { ...item, quantity: item.quantity + 1 };
        }

        return item;
      }),
    );
  };

  // Decrease quantity.
  const decreaseQuantity = (productId: string, batchId: string) => {
    if (processingSaleRef.current) return;

    setCart((currentCart) =>
      currentCart
        .map((item) =>
          item.product.id === productId && item.batchId === batchId
            ? { ...item, quantity: item.quantity - 1 }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  // Update quantity manually.
  const updateQuantity = (
    productId: string,
    batchId: string,
    value: string,
  ) => {
    if (processingSaleRef.current) return;

    setMessage("");

    if (value === "") {
      setCart((currentCart) =>
        currentCart.map((item) =>
          item.product.id === productId && item.batchId === batchId
            ? { ...item, quantity: 0 }
            : item,
        ),
      );
      return;
    }

    const quantity = Number(value);

    if (!Number.isInteger(quantity) || quantity < 0) return;

    const cartItem = cart.find(
      (item) => item.product.id === productId && item.batchId === batchId,
    );

    if (!cartItem) return;

    if (quantity > cartItem.availableBatchStock) {
      setMessage(
        `Only ${cartItem.availableBatchStock} units of ${cartItem.product.name} are available in this batch.`,
      );
      return;
    }

    setCart((currentCart) =>
      currentCart.map((item) =>
        item.product.id === productId && item.batchId === batchId
          ? { ...item, quantity }
          : item,
      ),
    );
  };

  // Remove item completely.
  const removeFromCart = (productId: string, batchId: string) => {
    if (processingSaleRef.current) return;

    setCart((currentCart) =>
      currentCart.filter(
        (item) =>
          !(item.product.id === productId && item.batchId === batchId),
      ),
    );
  };

  // Currency rounding helper.
  const roundCurrency = (value: number) =>
    Math.round((value + Number.EPSILON) * 100) / 100;

  // Calculate subtotal.
  const subtotal = useMemo(
    () =>
      roundCurrency(
        cart.reduce(
          (total, item) => total + item.unitPrice * item.quantity,
          0,
        ),
      ),
    [cart],
  );

  // Calculate percentage discount.
  const discountAmount = useMemo(
    () => roundCurrency(subtotal * (discountPercent / 100)),
    [subtotal, discountPercent],
  );

  // Taxable amount after discount.
  const taxableSubtotal = roundCurrency(subtotal - discountAmount);

  // Calculate GST on discounted item values.
  const tax = useMemo(
    () =>
      roundCurrency(
        cart.reduce((total, item) => {
          const itemSubtotal = item.unitPrice * item.quantity;

          const itemDiscount =
            subtotal > 0
              ? discountAmount * (itemSubtotal / subtotal)
              : 0;

          const taxableItemAmount = itemSubtotal - itemDiscount;

          const itemTax = roundCurrency(
            taxableItemAmount * (item.product.gst / 100),
          );

          return total + itemTax;
        }, 0),
      ),
    [cart, subtotal, discountAmount],
  );

  // Intra-state GST breakdown.
  const cgst = roundCurrency(tax / 2);
  const sgst = roundCurrency(tax - cgst);

  const totalItems = useMemo(
    () => cart.reduce((total, item) => total + item.quantity, 0),
    [cart],
  );

  const totalAmount = roundCurrency(taxableSubtotal + cgst + sgst);

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const formatMoney = (value: number) =>
    `₹${Number(value).toFixed(2)}`;

  // Retrieve the complete saved invoice from the GET sales API.
  const fetchCompletedInvoice = async (invoiceNumber: string) => {
    const invoiceResponse = await fetch(
      `/api/sales?search=${encodeURIComponent(invoiceNumber)}&page=1&limit=1`,
      {
        cache: "no-store",
      },
    );

    if (!invoiceResponse.ok) {
      throw new Error("Unable to retrieve the saved invoice.");
    }

    const invoiceResult: InvoiceResponse = await invoiceResponse.json();

    const invoice = invoiceResult.sales?.find(
      (sale) => sale.invoiceNumber === invoiceNumber,
    );

    if (!invoiceResult.success || !invoice) {
      throw new Error("The saved invoice could not be found.");
    }

    setCompletedSale(invoice);
  };

  // Complete sale with idempotency protection.
  const completeSale = async () => {
    if (processingSaleRef.current) return;

    if (cart.length === 0) {
      setMessage("Your cart is empty.");
      return;
    }

    processingSaleRef.current = true;
    setProcessingSale(true);
    setMessage("");
    setSaleSuccess("");

    const payload: CheckoutPayload = {
      items: cart.map((item) => ({
        productId: item.product.id,
        batchId: item.batchId,
        quantity: item.quantity,
      })),
      discountPercent,
      paymentMethod,
    };

    try {
      const fingerprint = JSON.stringify(payload);

      if (
        !idempotencyRef.current ||
        idempotencyRef.current.fingerprint !== fingerprint
      ) {
        idempotencyRef.current = {
          fingerprint,
          key: crypto.randomUUID(),
        };
      }

      const idempotencyKey = idempotencyRef.current.key;

      const response = await fetch("/api/sales", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...payload,
          idempotencyKey,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setMessage(result.message || "Failed to complete sale.");
        return;
      }

      const invoiceNumber = result.sale.invoiceNumber;

      setSaleSuccess(
        `Sale completed successfully! Invoice: ${invoiceNumber}`,
      );

      // Retrieve the full invoice after the sale is committed.
      try {
        await fetchCompletedInvoice(invoiceNumber);
      } catch (invoiceError) {
        console.error("Failed to retrieve completed invoice:", invoiceError);

        setSaleSuccess(
          `Sale completed successfully! Invoice: ${invoiceNumber}. Invoice details could not be loaded. Please open Sales History to retrieve it.`,
        );
      }

      // Clear the key only after confirmed success.
      idempotencyRef.current = null;

      setCart([]);
      setShowPayment(false);
      setDiscountPercent(0);
    } catch (error) {
      console.error("Failed to complete sale:", error);
      setMessage("Something went wrong while completing the sale.");
    } finally {
      processingSaleRef.current = false;
      setProcessingSale(false);
    }
  };

  return (
    <div className="grid gap-6 text-black lg:grid-cols-2">
      {/* Invoice-only print styles */}
      {completedSale && (
        <style jsx global>{`
          @media print {
            @page {
              size: auto;
              margin: 12mm;
            }

            body * {
              visibility: hidden !important;
            }

            #pharmix-invoice-print,
            #pharmix-invoice-print * {
              visibility: visible !important;
            }

            #pharmix-invoice-print {
              position: absolute !important;
              top: 0 !important;
              left: 0 !important;
              width: 100% !important;
              max-width: none !important;
              margin: 0 !important;
              padding: 0 !important;
              overflow: visible !important;
              border: none !important;
              box-shadow: none !important;
            }

            .pharmix-invoice-backdrop {
              position: static !important;
              display: block !important;
              overflow: visible !important;
              padding: 0 !important;
              background: white !important;
              backdrop-filter: none !important;
            }

            .pharmix-no-print {
              display: none !important;
            }
          }
        `}</style>
      )}

      {/* LEFT SIDE - MEDICINES */}
      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Medicines</h2>

          <span className="text-sm text-gray-500">
            {loadingBatches
              ? "Loading batches..."
              : `${batches.length} batches loaded`}
          </span>
        </div>

        {/* Search and barcode scanner */}
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search medicines..."
            className="w-full rounded-md border px-4 py-2 text-black outline-none focus:ring-2 focus:ring-gray-300"
          />

          <button
            type="button"
            onClick={() => setShowScanner((current) => !current)}
            disabled={lookingUpCode || processingSale}
            className="rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {showScanner ? "Close Scanner" : "Scan Barcode"}
          </button>
        </div>

        {lookingUpCode && (
          <p className="mt-2 text-sm text-blue-600">
            Looking up scanned product...
          </p>
        )}

        {showScanner && (
          <BarcodeScanner
            onDetected={handleBarcodeDetected}
            onClose={() => setShowScanner(false)}
          />
        )}

        {message && (
          <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            {message}
          </div>
        )}

        <div className="mt-6 space-y-3">
          {loadingProducts && (
            <p className="text-sm text-gray-500">Searching medicines...</p>
          )}

          {!loadingProducts &&
            products.map((product) => {
              const validBatch = getValidBatch(product.id);

              return (
                <div key={product.id} className="rounded-lg border p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-semibold">{product.name}</h3>

                      <p className="mt-1 text-sm text-gray-500">
                        SKU: {product.sku}
                      </p>

                      {validBatch ? (
                        <div className="mt-2 text-sm">
                          <p className="text-green-600">
                            Batch: {validBatch.batchNumber}
                          </p>

                          <p className="text-gray-500">
                            Batch Stock: {validBatch.quantity}
                          </p>

                          <p className="text-gray-500">
                            Expiry: {formatDate(validBatch.expiryDate)}
                          </p>
                        </div>
                      ) : (
                        <p className="mt-2 text-sm text-red-500">
                          No valid batch available
                        </p>
                      )}
                    </div>

                    <div className="text-right">
                      <p className="font-semibold">
                        ₹
                        {validBatch
                          ? validBatch.sellingPrice
                          : product.sellingPrice}
                      </p>

                      <button
                        type="button"
                        onClick={() => addToCart(product)}
                        disabled={!validBatch || processingSale}
                        className={`mt-3 rounded-md px-4 py-2 text-sm font-medium text-white ${
                          validBatch && !processingSale
                            ? "bg-gray-900 hover:bg-gray-700"
                            : "cursor-not-allowed bg-gray-400"
                        }`}
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

          {!loadingProducts && search && products.length === 0 && (
            <p className="text-sm text-gray-500">No medicines found.</p>
          )}
        </div>
      </div>

      {/* RIGHT SIDE - CURRENT SALE */}
      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Current Sale</h2>

          {cart.length > 0 && (
            <span className="text-sm text-gray-500">
              {totalItems} item{totalItems !== 1 ? "s" : ""}
            </span>
          )}
        </div>

        {message && (
          <div className="mt-4 rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-700">
            {message}
          </div>
        )}

        {saleSuccess && (
          <div className="mt-4 rounded-md border border-green-300 bg-green-50 p-3 text-sm text-green-700">
            {saleSuccess}
          </div>
        )}

        {cart.length === 0 ? (
          <div className="mt-6 rounded-md border border-dashed p-8 text-center">
            <p className="text-gray-500">Your cart is empty</p>

            <p className="mt-2 text-sm text-gray-400">
              Search and add medicines to start a sale.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {cart.map((item) => (
              <div
                key={`${item.product.id}-${item.batchId}`}
                className="rounded-lg border p-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-semibold">{item.product.name}</h3>

                    <p className="mt-1 text-sm text-gray-500">
                      Batch: {item.batchNumber}
                    </p>

                    <p className="text-sm text-gray-500">
                      Expiry: {formatDate(item.batchExpiryDate)}
                    </p>

                    <p className="text-sm text-gray-500">
                      ₹{item.unitPrice} each
                    </p>

                    <p className="text-xs text-gray-500">
                      GST: {item.product.gst}%
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      removeFromCart(item.product.id, item.batchId)
                    }
                    disabled={processingSale}
                    className="text-sm font-medium text-red-500 hover:text-red-700 disabled:opacity-50"
                  >
                    Remove
                  </button>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  {/* Quantity Controls */}
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        decreaseQuantity(item.product.id, item.batchId)
                      }
                      disabled={processingSale}
                      className="flex h-8 w-8 items-center justify-center rounded border font-semibold hover:bg-gray-100 disabled:opacity-50"
                    >
                      −
                    </button>

                    <input
                      type="number"
                      min="1"
                      max={item.availableBatchStock}
                      value={item.quantity === 0 ? "" : item.quantity}
                      disabled={processingSale}
                      onChange={(event) =>
                        updateQuantity(
                          item.product.id,
                          item.batchId,
                          event.target.value,
                        )
                      }
                      onBlur={() => {
                        if (processingSaleRef.current) return;

                        if (item.quantity < 1) {
                          setCart((currentCart) =>
                            currentCart.map((cartItem) =>
                              cartItem.product.id === item.product.id &&
                              cartItem.batchId === item.batchId
                                ? { ...cartItem, quantity: 1 }
                                : cartItem,
                            ),
                          );
                        }
                      }}
                      className="w-16 rounded-md border px-2 py-1 text-center font-semibold text-black outline-none focus:ring-2 focus:ring-gray-300 disabled:bg-gray-100"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        increaseQuantity(item.product.id, item.batchId)
                      }
                      disabled={processingSale}
                      className="flex h-8 w-8 items-center justify-center rounded border font-semibold hover:bg-gray-100 disabled:opacity-50"
                    >
                      +
                    </button>
                  </div>

                  <div className="text-right">
                    <p className="font-semibold">
                      ₹{(item.unitPrice * item.quantity).toFixed(2)}
                    </p>

                    <p className="text-xs text-gray-500">
                      Available: {item.availableBatchStock}
                    </p>
                  </div>
                </div>
              </div>
            ))}

            {/* PROFESSIONAL BILL SUMMARY */}
            <div className="mt-6 rounded-xl border bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between border-b pb-3">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">
                    Bill Summary
                  </h3>
                  <p className="text-xs text-gray-500">
                    Tax calculation and payment breakdown
                  </p>
                </div>

                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                  {totalItems} Units
                </span>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">
                    ₹{subtotal.toFixed(2)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <label htmlFor="discountPercent" className="text-gray-600">
                    Discount (%)
                  </label>

                  <input
                    id="discountPercent"
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={discountPercent}
                    disabled={processingSale}
                    onChange={(event) => {
                      const value = event.target.value;

                      if (value === "") {
                        setDiscountPercent(0);
                        return;
                      }

                      const percentage = Number(value);

                      if (Number.isFinite(percentage)) {
                        setDiscountPercent(
                          Math.min(100, Math.max(0, percentage)),
                        );
                      }
                    }}
                    className="w-24 rounded-md border px-3 py-2 text-right font-semibold outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
                  />
                </div>

                <div className="flex justify-between text-green-700">
                  <span>Discount Amount</span>
                  <span className="font-semibold">
                    − ₹{discountAmount.toFixed(2)}
                  </span>
                </div>

                <div className="flex justify-between border-t pt-3">
                  <span className="text-gray-600">Taxable Amount</span>
                  <span className="font-medium">
                    ₹{taxableSubtotal.toFixed(2)}
                  </span>
                </div>

                <div className="rounded-lg bg-gray-50 p-3">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    GST Breakdown
                  </p>

                  <div className="flex justify-between">
                    <span className="text-gray-600">CGST</span>
                    <span className="font-medium">
                      ₹{cgst.toFixed(2)}
                    </span>
                  </div>

                  <div className="mt-2 flex justify-between">
                    <span className="text-gray-600">SGST</span>
                    <span className="font-medium">
                      ₹{sgst.toFixed(2)}
                    </span>
                  </div>

                  <div className="mt-2 flex justify-between border-t pt-2">
                    <span className="font-semibold text-gray-700">
                      Total GST
                    </span>
                    <span className="font-semibold">
                      ₹{tax.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-base font-bold text-gray-900">
                      Grand Total
                    </span>

                    <span className="text-2xl font-bold text-gray-900">
                      ₹{totalAmount.toFixed(2)}
                    </span>
                  </div>

                  <p className="mt-1 text-right text-xs text-gray-500">
                    Inclusive of applicable GST
                  </p>
                </div>
              </div>
            </div>

            {!showPayment ? (
              <button
                type="button"
                onClick={() => {
                  setMessage("");
                  setSaleSuccess("");
                  setShowPayment(true);
                }}
                disabled={processingSale}
                className="w-full rounded-md bg-gray-900 px-4 py-3 font-semibold text-white hover:bg-gray-700 disabled:opacity-50"
              >
                Continue to Payment
              </button>
            ) : (
              <div className="mt-6 space-y-4 rounded-lg border bg-gray-50 p-4">
                <div>
                  <h3 className="text-lg font-semibold">Payment Method</h3>

                  <p className="mt-1 text-sm text-gray-500">
                    Select how the customer wants to pay.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {(["CASH", "CARD", "UPI"] as const).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      disabled={processingSale}
                      className={`rounded-md border px-3 py-3 text-sm font-semibold transition disabled:opacity-50 ${
                        paymentMethod === method
                          ? "border-gray-900 bg-gray-900 text-white"
                          : "bg-white text-black hover:bg-gray-100"
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>

                <div className="rounded-md border bg-white p-4">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Amount to Pay</span>
                    <span className="text-lg font-bold">
                      ₹{totalAmount.toFixed(2)}
                    </span>
                  </div>

                  <p className="mt-2 text-sm text-gray-500">
                    Payment method: {paymentMethod}
                  </p>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowPayment(false)}
                    disabled={processingSale}
                    className="flex-1 rounded-md border px-4 py-3 font-semibold hover:bg-gray-100 disabled:opacity-50"
                  >
                    Back
                  </button>

                  <button
                    type="button"
                    onClick={completeSale}
                    disabled={processingSale}
                    className="flex-1 rounded-md bg-green-600 px-4 py-3 font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {processingSale ? "Processing..." : "Complete Sale"}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* COMPLETED INVOICE MODAL */}
      {completedSale && (
        <div className="pharmix-invoice-backdrop fixed inset-0 z-[100] overflow-y-auto bg-black/60 p-3 backdrop-blur-sm sm:p-6">
          <div
            id="pharmix-invoice-print"
            className="mx-auto my-4 max-w-3xl rounded-xl border border-gray-200 bg-white p-5 text-gray-900 shadow-2xl sm:my-8 sm:p-9"
          >
            {/* Invoice header */}
            <div className="flex flex-wrap items-start justify-between gap-5 border-b border-gray-200 pb-6">
              <div>
                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-900 text-lg font-bold text-white">
                    P
                  </div>
                  <h2 className="text-3xl font-extrabold tracking-tight">
                    PHARMIX
                  </h2>
                </div>

                <p className="mt-2 text-sm text-gray-500">
                  Pharmacy Management System
                </p>

                <p className="mt-5 text-lg font-bold tracking-wide">
                  TAX INVOICE
                </p>
              </div>

              <div className="text-left sm:text-right">
                <span className="inline-flex rounded-full bg-green-100 px-3 py-1 text-xs font-bold tracking-wide text-green-700">
                  {completedSale.payment?.status === "COMPLETED"
                    ? "PAID"
                    : completedSale.payment?.status || "PAYMENT STATUS UNKNOWN"}
                </span>

                <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Invoice Number
                </p>

                <p className="mt-1 break-all text-sm font-bold">
                  {completedSale.invoiceNumber}
                </p>

                <p className="mt-2 text-sm text-gray-500">
                  {new Date(completedSale.createdAt).toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            {/* Customer and payment details */}
            <div className="grid gap-5 border-b border-gray-200 py-5 sm:grid-cols-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                  Billed To
                </p>
                <p className="mt-2 font-semibold">
                  {completedSale.customer?.name || "Walk-in Customer"}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                  Payment Information
                </p>
                <p className="mt-2 font-semibold">
                  {completedSale.payment?.method || "N/A"}
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  Amount paid:{" "}
                  {formatMoney(
                    completedSale.payment?.amount ??
                      completedSale.totalAmount,
                  )}
                </p>
              </div>
            </div>

            {/* Medicine details */}
            <div className="py-5">
              <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-gray-500">
                Medicine Details
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-y border-gray-200 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                      <th className="px-3 py-3">Medicine</th>
                      <th className="px-3 py-3">Batch / Expiry</th>
                      <th className="px-3 py-3 text-right">Qty</th>
                      <th className="px-3 py-3 text-right">Unit Price</th>
                      <th className="px-3 py-3 text-right">GST</th>
                      <th className="px-3 py-3 text-right">Amount</th>
                    </tr>
                  </thead>

                  <tbody>
                    {completedSale.items.map((item) => (
                      <tr key={item.id} className="border-b border-gray-100">
                        <td className="px-3 py-4">
                          <p className="font-semibold">
                            {item.product.name}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            SKU: {item.product.sku}
                          </p>
                        </td>

                        <td className="px-3 py-4">
                          <p className="font-medium">
                            {item.batch.batchNumber}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            Exp: {formatDate(item.batch.expiryDate)}
                          </p>
                        </td>

                        <td className="px-3 py-4 text-right">
                          {item.quantity}
                        </td>

                        <td className="px-3 py-4 text-right">
                          {formatMoney(item.unitPrice)}
                        </td>

                        <td className="px-3 py-4 text-right">
                          {item.gst}%
                        </td>

                        <td className="px-3 py-4 text-right font-semibold">
                          {formatMoney(item.subtotal)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Invoice totals */}
            <div className="ml-auto max-w-sm border-t border-gray-200 pt-5">
              <div className="space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-gray-500">Subtotal</span>
                  <span className="font-medium">
                    {formatMoney(completedSale.subtotal)}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-gray-500">
                    Discount ({completedSale.discountPercent}%)
                  </span>
                  <span className="font-medium text-green-700">
                    - {formatMoney(completedSale.discount)}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-gray-500">Taxable Amount</span>
                  <span className="font-medium">
                    {formatMoney(
                      completedSale.subtotal - completedSale.discount,
                    )}
                  </span>
                </div>

                <div className="rounded-lg bg-gray-50 p-3">
                  <p className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500">
                    GST Breakdown
                  </p>

                  <div className="flex justify-between">
                    <span className="text-gray-600">CGST</span>
                    <span>{formatMoney(completedSale.cgst)}</span>
                  </div>

                  <div className="mt-2 flex justify-between">
                    <span className="text-gray-600">SGST</span>
                    <span>{formatMoney(completedSale.sgst)}</span>
                  </div>

                  <div className="mt-3 flex justify-between border-t border-gray-200 pt-3 font-semibold">
                    <span>Total GST</span>
                    <span>{formatMoney(completedSale.tax)}</span>
                  </div>
                </div>

                <div className="flex justify-between gap-4 border-t border-gray-200 pt-4">
                  <span className="text-base font-bold">Grand Total</span>
                  <span className="text-2xl font-extrabold">
                    {formatMoney(completedSale.totalAmount)}
                  </span>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-8 border-t border-gray-200 pt-5 text-center">
              <p className="text-sm font-semibold text-gray-700">
                Thank you for choosing PHARMIX.
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Computer-generated invoice.
              </p>
            </div>

            {/* Invoice actions */}
            <div className="pharmix-no-print mt-7 flex flex-col-reverse gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setCompletedSale(null)}
                className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                Close Invoice
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="rounded-lg bg-gray-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-gray-700"
              >
                Print Invoice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
