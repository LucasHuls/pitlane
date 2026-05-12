import { Link } from 'react-router-dom';
import { AlertTriangle, Clock } from 'lucide-react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { formatDate, formatKm } from '@/lib/utils';
import type { DashboardReminder } from '@/types';

interface DueCardProps {
  reminder: DashboardReminder;
  carName: string;
  carId: string;
  variant: 'overdue' | 'upcoming';
}

function predictedLabel(days: number | null, variant: 'overdue' | 'upcoming'): string | null {
  if (days == null) return null;
  if (variant === 'overdue') return `${Math.abs(days)} dagen geleden verschuldigd`;
  if (days <= 7) return `over ~${days} dagen op basis van rijgedrag`;
  if (days <= 60) return `over ~${Math.round(days / 7)} weken op basis van rijgedrag`;
  return `over ~${Math.round(days / 30)} maanden op basis van rijgedrag`;
}

export default function DueCard({ reminder, carName, carId, variant }: DueCardProps) {
  const Icon = variant === 'overdue' ? AlertTriangle : Clock;
  const badgeVariant = variant === 'overdue' ? 'danger' : 'warning';
  const predicted = predictedLabel(reminder.predictedDays, variant);

  return (
    <Card className="flex items-start gap-3 p-4 transition-shadow hover:shadow-md">
      <Icon className={`mt-0.5 h-4 w-4 flex-shrink-0 ${variant === 'overdue' ? 'text-red-500' : 'text-yellow-500'}`} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <Link to={`/cars/${carId}`} className="font-medium text-gray-900 hover:text-brand-600">
            {reminder.type}
          </Link>
          <Badge variant={badgeVariant}>{variant === 'overdue' ? 'Verlopen' : 'Bijna'}</Badge>
        </div>
        <p className="text-sm text-gray-500">{carName}</p>
        {(reminder.nextDueAt || reminder.nextDueKm) && (
          <p className="text-xs text-gray-400 mt-0.5">
            {reminder.nextDueAt && formatDate(reminder.nextDueAt)}
            {reminder.nextDueAt && reminder.nextDueKm && ' · '}
            {reminder.nextDueKm && formatKm(reminder.nextDueKm)}
          </p>
        )}
        {predicted && (
          <p className="mt-1 text-xs italic text-gray-400">{predicted}</p>
        )}
      </div>
    </Card>
  );
}
