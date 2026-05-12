import { Trash2, Bell } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import { formatDate, formatKm } from '@/lib/utils';
import type { MaintenanceReminder } from '@/types';

interface ReminderCardProps {
  reminder: MaintenanceReminder;
  currentMileage: number;
  onDelete: (id: string) => void;
}

function getStatus(reminder: MaintenanceReminder, currentMileage: number): 'danger' | 'warning' | 'success' {
  const now = new Date();
  const dateOverdue = reminder.nextDueAt && new Date(reminder.nextDueAt) <= now;
  const kmOverdue = reminder.nextDueKm && currentMileage >= reminder.nextDueKm;
  if (dateOverdue || kmOverdue) return 'danger';

  const soon = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const dateSoon = reminder.nextDueAt && new Date(reminder.nextDueAt) <= soon;
  const kmSoon = reminder.nextDueKm && reminder.nextDueKm - currentMileage <= 500;
  if (dateSoon || kmSoon) return 'warning';

  return 'success';
}

export default function ReminderCard({ reminder, currentMileage, onDelete }: ReminderCardProps) {
  const status = getStatus(reminder, currentMileage);
  const statusLabel = { danger: 'Overdue', warning: 'Due soon', success: 'OK' };

  return (
    <div className="flex items-start gap-3 py-3 border-b border-gray-100 last:border-0">
      <Bell className="mt-0.5 h-4 w-4 flex-shrink-0 text-gray-400" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-medium text-gray-900">{reminder.type}</span>
          <Badge variant={status}>{statusLabel[status]}</Badge>
        </div>
        <p className="text-xs text-gray-500 mt-0.5">
          {reminder.intervalKm && `Every ${formatKm(reminder.intervalKm)}`}
          {reminder.intervalKm && reminder.intervalDays && ' · '}
          {reminder.intervalDays && `Every ${reminder.intervalDays} days`}
        </p>
        {(reminder.nextDueAt || reminder.nextDueKm) && (
          <p className="text-xs text-gray-400 mt-0.5">
            Next:{' '}
            {reminder.nextDueAt && formatDate(reminder.nextDueAt)}
            {reminder.nextDueAt && reminder.nextDueKm && ' or '}
            {reminder.nextDueKm && formatKm(reminder.nextDueKm)}
          </p>
        )}
      </div>
      <button
        onClick={() => onDelete(reminder.id)}
        className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-500"
        aria-label="Delete"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}
