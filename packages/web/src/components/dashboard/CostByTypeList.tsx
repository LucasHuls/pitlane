import { formatCost } from '@/lib/utils';
import type { StatsData } from '@/types';

interface CostByTypeListProps {
  data: StatsData['costByType'];
}

export default function CostByTypeList({ data }: CostByTypeListProps) {
  if (!data.length) {
    return <p className="text-sm text-gray-400">Geen data</p>;
  }

  const max = data[0].total;

  return (
    <ul className="space-y-2.5">
      {data.map((item) => (
        <li key={item.type}>
          <div className="mb-1 flex items-center justify-between text-sm">
            <span className="text-gray-700">{item.type}</span>
            <span className="font-medium text-gray-900">{formatCost(item.total)}</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-brand-500"
              style={{ width: `${(item.total / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
