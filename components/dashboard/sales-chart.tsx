
"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

type SalesData = {
  date: string;
  orders: number;
  revenue: number;
  tax: number;
  discount: number;
};

type SalesChartProps = {
  data: SalesData[];
};

export function SalesChart({
  data,
}: SalesChartProps) {
  const chartData = data.map((item) => ({
    ...item,
    date: new Date(item.date).toLocaleDateString(
      "en-IN",
      {
        month: "short",
        day: "numeric",
      }
    ),
  }));

  return (
    <section className="min-w-0 rounded-xl border bg-white p-4 shadow-sm sm:p-5 lg:p-6">
      {/* Header */}
      <div className="mb-5 sm:mb-6">
        <h2 className="text-lg font-semibold text-gray-900">
          Sales Analytics
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Revenue performance over time.
        </p>
      </div>

      {/* Empty state */}
      {chartData.length === 0 ? (
        <div className="flex h-64 items-center justify-center rounded-lg border border-dashed px-4 text-center text-sm text-gray-500 sm:h-72">
          No sales data available yet.
        </div>
      ) : (
        <div className="h-64 min-w-0 w-full sm:h-80">
          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <LineChart
              data={chartData}
              margin={{
                top: 5,
                right: 5,
                left: -15,
                bottom: 5,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis
                dataKey="date"
                tick={{ fontSize: 11 }}
                tickMargin={8}
                minTickGap={15}
              />

              {/* Left axis: Revenue */}
              <YAxis
                yAxisId="revenue"
                tick={{ fontSize: 10 }}
                tickFormatter={(value) =>
                  `₹${value}`
                }
                width={55}
              />

              {/* Right axis: Orders */}
              <YAxis
                yAxisId="orders"
                orientation="right"
                tick={{ fontSize: 10 }}
                allowDecimals={false}
                width={35}
              />

              <Tooltip
                formatter={(value, name) => {
                  if (name === "Revenue") {
                    return `₹${Number(value).toLocaleString("en-IN")}`;
                  }

                  return value;
                }}
              />

              <Legend
                wrapperStyle={{
                  fontSize: "12px",
                  paddingTop: "10px",
                }}
              />

              <Line
                yAxisId="revenue"
                type="monotone"
                dataKey="revenue"
                name="Revenue"
                strokeWidth={2}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />

              <Line
                yAxisId="orders"
                type="monotone"
                dataKey="orders"
                name="Orders"
                strokeWidth={2}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
