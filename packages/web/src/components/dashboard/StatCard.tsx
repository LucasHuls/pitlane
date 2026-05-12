import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  label: string;
  value: string;
  sub?: string;
  icon: LucideIcon;
  accent?: 'default' | 'red' | 'orange' | 'green';
}

const accents = {
  default: 'bg-gray-50 text-gray-500',
  red:     'bg-red-50 text-red-500',
  orange:  'bg-orange-50 text-orange-500',
  green:   'bg-green-50 text-green-600',
};

export default function StatCard({ label, value, sub, icon: Icon, accent = 'default' }: StatCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-gray-400">{label}</p>
          <p className="mt-1 text-2xl font-bold text-gray-900">{value}</p>
          {sub && <p className="mt-0.5 text-xs text-gray-400">{sub}</p>}
        </div>
        <div className={cn('rounded-lg p-2.5', accents[accent])}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
