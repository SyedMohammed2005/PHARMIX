
import { LucideIcon } from "lucide-react";

type StatsCardProps = {
  title: string;
  value: string | number;
  description?: string;
  icon: LucideIcon;
};

export function StatsCard({
  title,
  value,
  description,
  icon: Icon,
}: StatsCardProps) {
  return (
    <div className="min-w-0 rounded-xl border bg-white p-4 shadow-sm sm:p-5 lg:p-6">
      <div className="flex min-w-0 items-start justify-between gap-3">
        {/* Statistics content */}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-gray-500">
            {title}
          </p>

          <h3 className="mt-2 break-words text-xl font-bold text-gray-900 sm:text-2xl">
            {value}
          </h3>

          {description && (
            <p className="mt-2 break-words text-xs text-gray-500 sm:text-sm">
              {description}
            </p>
          )}
        </div>

        {/* Icon */}
        <div className="shrink-0 rounded-lg bg-gray-100 p-2.5 sm:p-3">
          <Icon
            size={22}
            className="text-gray-700"
          />
        </div>
      </div>
    </div>
  );
}
