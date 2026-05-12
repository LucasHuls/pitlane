import { Link } from 'react-router-dom';
import { Wrench } from 'lucide-react';
import { formatDate, formatCost } from '@/lib/utils';
import type { StatsData } from '@/types';

interface RecentActivityProps {
  logs: StatsData['recentLogs'];
}

export default function RecentActivity({ logs }: RecentActivityProps) {
  if (!logs.length) {
    return <p className="text-sm text-gray-400">Nog geen onderhoud gelogd.</p>;
  }

  return (
    <ul className="divide-y divide-gray-100">
      {logs.map((log) => (
        <li key={log.id} className="flex items-start gap-3 py-3">
          <div className="mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-gray-100">
            <Wrench className="h-3.5 w-3.5 text-gray-500" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline justify-between gap-2">
              <Link
                to={`/cars/${log.carId}`}
                className="font-medium text-gray-900 hover:text-brand-600 truncate"
              >
                {log.type}
              </Link>
              {log.cost != null && (
                <span className="flex-shrink-0 text-sm font-medium text-gray-700">
                  {formatCost(log.cost)}
                </span>
              )}
            </div>
            <p className="text-xs text-gray-400">
              {log.carName} · {formatDate(log.date)}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
