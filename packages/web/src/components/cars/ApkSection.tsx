import { useState } from 'react';
import { ShieldCheck, ChevronDown } from 'lucide-react';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { formatDate } from '@/lib/utils';
import { useRdwApk } from '@/hooks/useRdwApk';
import type { Car } from '@/types';

interface ApkSectionProps {
  car: Car;
}

function apkBadgeVariant(apkExpiry: string): 'danger' | 'warning' | 'success' {
  const expiry = new Date(apkExpiry);
  const now = new Date();
  if (expiry <= now) return 'danger';
  const days = (expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
  return days <= 60 ? 'warning' : 'success';
}

export default function ApkSection({ car }: ApkSectionProps) {
  const [showHistory, setShowHistory] = useState(false);
  const { fetch: fetchApk, loading, data: history, error } = useRdwApk();

  const handleShowHistory = () => {
    if (!showHistory && !history && car.licensePlate) {
      fetchApk(car.licensePlate);
    }
    setShowHistory((v) => !v);
  };

  const variant = car.apkExpiry ? apkBadgeVariant(car.apkExpiry) : 'default';
  const label = { danger: 'Verlopen', warning: 'Bijna verlopen', success: 'Geldig', default: 'Onbekend' }[variant];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-gray-400" />
          <span className="text-sm font-medium text-gray-700">APK</span>
          <Badge variant={variant as any}>{label}</Badge>
        </div>
        {car.apkExpiry && (
          <span className="text-sm text-gray-500">
            {variant === 'danger' ? 'Verlopen op' : 'Geldig tot'} {formatDate(car.apkExpiry)}
          </span>
        )}
      </div>

      {car.licensePlate && (
        <button
          onClick={handleShowHistory}
          className="flex items-center gap-1 text-xs text-brand-600 hover:underline"
        >
          <ChevronDown className={`h-3 w-3 transition-transform ${showHistory ? 'rotate-180' : ''}`} />
          {showHistory ? 'Verberg' : 'Keuringshistorie bekijken'}
        </button>
      )}

      {showHistory && (
        <div className="rounded-md border border-gray-100 bg-gray-50 p-3">
          {loading && <p className="text-xs text-gray-400">Laden...</p>}
          {error && <p className="text-xs text-red-500">{error}</p>}
          {history && history.length === 0 && <p className="text-xs text-gray-400">Geen keuringen gevonden.</p>}
          {history && history.length > 0 && (
            <ul className="space-y-2">
              {history.map((entry, i) => (
                <li key={i} className="flex items-center justify-between text-xs">
                  <span className="text-gray-600">{entry.type ?? 'Keuring'}</span>
                  <div className="text-right text-gray-500">
                    {entry.date && <div>{formatDate(entry.date)}</div>}
                    {entry.expiryDate && <div className="text-gray-400">→ {formatDate(entry.expiryDate)}</div>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
