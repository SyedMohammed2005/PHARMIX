// import {
//   IndianRupee,
//   Package,
//   ShoppingCart,
//   Users,
//   AlertTriangle,
//   TrendingUp,
// } from "lucide-react";

// import { StatsCard } from "./stats-card";

// type DashboardOverviewProps = {
//   data: {
//     products: {
//       total: number;
//     };

//     customers: {
//       total: number;
//     };

//     inventory: {
//       lowStockProducts: number;
//     };

//     sales: {
//       totalOrders: number;
//       totalRevenue: number;
//     };

//     today: {
//       orders: number;
//       revenue: number;
//     };
//   };
// };

// export function DashboardOverview({
//   data,
// }: DashboardOverviewProps) {
//   return (
//     <div className="space-y-6">
//       {/* Page heading */}
//       <div>
//         <h1 className="text-2xl font-bold text-gray-900">
//           Dashboard Overview
//         </h1>

//         <p className="mt-1 text-sm text-gray-500">
//           Monitor your pharmacy operations and performance.
//         </p>
//       </div>

//       {/* Main statistics */}
//       <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
//         <StatsCard
//           title="Total Revenue"
//           value={`₹${data.sales.totalRevenue.toLocaleString()}`}
//           description={`${data.sales.totalOrders} total orders`}
//           icon={IndianRupee}
//         />

//         <StatsCard
//           title="Total Products"
//           value={data.products.total}
//           description="Products in pharmacy"
//           icon={Package}
//         />

//         <StatsCard
//           title="Total Customers"
//           value={data.customers.total}
//           description="Registered customers"
//           icon={Users}
//         />

//         <StatsCard
//           title="Low Stock"
//           value={data.inventory.lowStockProducts}
//           description="Products need attention"
//           icon={AlertTriangle}
//         />
//       </div>

//       {/* Today's statistics */}
//       <div>
//         <h2 className="mb-4 text-lg font-semibold text-gray-900">
//           Today's Performance
//         </h2>

//         <div className="grid gap-4 sm:grid-cols-2">
//           <StatsCard
//             title="Today's Revenue"
//             value={`₹${data.today.revenue.toLocaleString()}`}
//             description="Revenue generated today"
//             icon={TrendingUp}
//           />

//           <StatsCard
//             title="Today's Orders"
//             value={data.today.orders}
//             description="Orders created today"
//             icon={ShoppingCart}
//           />
//         </div>
//       </div>
//     </div>
//   );
// }

import {
  IndianRupee,
  Package,
  ShoppingCart,
  Users,
  AlertTriangle,
  TrendingUp,
} from "lucide-react";

import { StatsCard } from "./stats-card";

type DashboardOverviewProps = {
  data: {
    products: {
      total: number;
    };
    customers: {
      total: number;
    };
    inventory: {
      lowStockProducts: number;
    };
    sales: {
      totalOrders: number;
      totalRevenue: number;
    };
    today: {
      orders: number;
      revenue: number;
    };
  };
};

export function DashboardOverview({
  data,
}: DashboardOverviewProps) {
  return (
    <div className="w-full min-w-0 space-y-5 sm:space-y-6">
      {/* Page heading */}
      <div className="min-w-0">
        <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
          Dashboard Overview
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Monitor your pharmacy operations and performance.
        </p>
      </div>

      {/* Main statistics */}
      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <StatsCard
          title="Total Revenue"
          value={`₹${data.sales.totalRevenue.toLocaleString("en-IN")}`}
          description={`${data.sales.totalOrders} total orders`}
          icon={IndianRupee}
        />

        <StatsCard
          title="Total Products"
          value={data.products.total}
          description="Products in pharmacy"
          icon={Package}
        />

        <StatsCard
          title="Total Customers"
          value={data.customers.total}
          description="Registered customers"
          icon={Users}
        />

        <StatsCard
          title="Low Stock"
          value={data.inventory.lowStockProducts}
          description="Products need attention"
          icon={AlertTriangle}
        />
      </div>

      {/* Today's statistics */}
      <div className="min-w-0">
        <h2 className="mb-3 text-base font-semibold text-gray-900 sm:mb-4 sm:text-lg">
          Today's Performance
        </h2>

        <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
          <StatsCard
            title="Today's Revenue"
            value={`₹${data.today.revenue.toLocaleString("en-IN")}`}
            description="Revenue generated today"
            icon={TrendingUp}
          />

          <StatsCard
            title="Today's Orders"
            value={data.today.orders}
            description="Orders created today"
            icon={ShoppingCart}
          />
        </div>
      </div>
    </div>
  );
}
