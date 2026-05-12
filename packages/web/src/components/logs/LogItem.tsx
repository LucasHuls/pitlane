import { Trash2 } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import { formatDate, formatKm, formatCost } from '@/lib/utils';
import type { MaintenanceLog } from '@/types';

interface LogItemProps {
  log: MaintenanceLog;
  onDelete: (id: string) => void;
}

export default function LogItem({ log, onDelete }: LogItemProps) {
  return (
    <div className="flex items-start gap-4 py-4 border-b border-gray-100 last:border-0">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-medium text-gray-900">{log.type}</span>
          {log.cost && <Badge>{formatCost(Number(log.cost))}</Badge>}
        </div>
        {log.description && <p className="text-sm text-gray-600 mt-0.5">{log.description}</p>}
        <p className="text-xs text-gray-400 mt-1">
          {formatDate(log.date)} · {formatKm(log.mileage)}
        </p>
        {log.notes && <p className="text-sm text-gray-500 mt-1 italic">{log.notes}</p>}
      </div>
      <button
        onClick={() => onDelete(log.id)}
        className="mt-0.5 rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-500"
        aria-label="Delete"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
