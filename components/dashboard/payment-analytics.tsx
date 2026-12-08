
import {
  CreditCard,
  IndianRupee,
  Receipt,
  Undo2,
} from "lucide-react";

type PaymentSummary = {
  totalTransactions: number;
  totalAmount: number;
  totalRefundedAmount: number;
  netAmount: number;
};

type Payment = {
  method: string;
  transactionCount: number;
  totalAmount: number;
  refundedAmount: number;
  netAmount: number;
};

type PaymentAnalyticsProps = {
  data: {
    summary: PaymentSummary;
    payments: Payment[];
  };
};

export function PaymentAnalytics({
  data,
}: PaymentAnalyticsProps) {
  const { summary, payments } = data;

  return (
    <section className="min-w-0 rounded-xl border bg-white p-4 shadow-sm sm:p-5 lg:p-6">
      <div className="mb-5 sm:mb-6">
        <h2 className="text-lg font-semibold text-gray-900">
          Payment Analytics
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Overview of pharmacy payments and refunds.
        </p>
      </div>

      {/* Summary */}
      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <PaymentCard
          title="Transactions"
          value={summary.totalTransactions.toLocaleString("en-IN")}
          icon={Receipt}
        />

        <PaymentCard
          title="Total Payments"
          value={`₹${summary.totalAmount.toLocaleString("en-IN")}`}
          icon={IndianRupee}
        />

        <PaymentCard
          title="Refunded"
          value={`₹${summary.totalRefundedAmount.toLocaleString("en-IN")}`}
          icon={Undo2}
        />

        <PaymentCard
          title="Net Amount"
          value={`₹${summary.netAmount.toLocaleString("en-IN")}`}
          icon={CreditCard}
        />
      </div>

      {/* Payment Methods */}
      <div className="mt-6 sm:mt-8">
        <h3 className="mb-4 font-semibold text-gray-900">
          Payment Method Breakdown
        </h3>

        {payments.length === 0 ? (
          <div className="rounded-lg border border-dashed p-5 text-center text-sm text-gray-500 sm:p-6">
            No payment data available yet.
          </div>
        ) : (
          <div className="space-y-3">
            {payments.map((payment) => (
              <div
                key={payment.method}
                className="min-w-0 rounded-lg border p-3 sm:p-4"
              >
                {/* Payment method */}
                <div className="mb-3 min-w-0 sm:mb-4">
                  <p className="break-words font-semibold text-gray-900">
                    {payment.method}
                  </p>

                  <p className="text-sm text-gray-500">
                    {payment.transactionCount} transaction
                    {payment.transactionCount !== 1 ? "s" : ""}
                  </p>
                </div>

                {/* Payment metrics */}
                <div className="grid grid-cols-3 gap-2 border-t pt-3 sm:gap-4">
                  <div className="min-w-0">
                    <p className="text-xs text-gray-500">
                      Total
                    </p>

                    <p className="mt-1 break-words text-sm font-semibold text-gray-900 sm:text-base">
                      ₹{payment.totalAmount.toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs text-gray-500">
                      Refunded
                    </p>

                    <p className="mt-1 break-words text-sm font-semibold text-gray-900 sm:text-base">
                      ₹{payment.refundedAmount.toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs text-gray-500">
                      Net
                    </p>

                    <p className="mt-1 break-words text-sm font-semibold text-gray-900 sm:text-base">
                      ₹{payment.netAmount.toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function PaymentCard({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: string;
  icon: React.ComponentType<{
    size?: number;
    className?: string;
  }>;
}) {
  return (
    <div className="min-w-0 rounded-lg border p-3 sm:p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-gray-500">
          {title}
        </p>

        <Icon
          size={20}
          className="shrink-0 text-gray-500"
        />
      </div>

      <p className="mt-3 break-words text-lg font-bold text-gray-900 sm:text-xl">
        {value}
      </p>
    </div>
  );
}
