import { Link } from 'react-router-dom';
import { Car as CarIcon, ChevronRight } from 'lucide-react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { formatKm } from '@/lib/utils';
import type { Car } from '@/types';

const COLOR_MAP: Record<string, string> = {
  ZWART: '#1a1a1a',
  WIT: '#f5f5f5',
  GRIJS: '#9ca3af',
  ZILVER: '#c0c0c0',
  ROOD: '#ef4444',
  BLAUW: '#3b82f6',
  GROEN: '#22c55e',
  GEEL: '#eab308',
  ORANJE: '#f97316',
  BRUIN: '#92400e',
  BEIGE: '#d4b896',
  PAARS: '#a855f7',
};

function apkStatus(apkExpiry: string | null | undefined): 'expired' | 'soon' | 'ok' | null {
  if (!apkExpiry) return null;
  const expiry = new Date(apkExpiry);
  const now = new Date();
  if (expiry <= now) return 'expired';
  const days = (expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
  if (days <= 60) return 'soon';
  return 'ok';
}

interface CarCardProps {
  car: Car;
}

export default function CarCard({ car }: CarCardProps) {
  const status = apkStatus(car.apkExpiry);
  const dotColor = car.color ? COLOR_MAP[car.color.toUpperCase()] : null;

  return (
    <Link to={`/cars/${car.id}`}>
      <Card className="flex items-center gap-4 p-4 transition-shadow hover:shadow-md">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-600 flex-shrink-0">
          <CarIcon className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            {dotColor && (
              <span
                className="inline-block h-2.5 w-2.5 rounded-full border border-gray-200 flex-shrink-0"
                style={{ backgroundColor: dotColor }}
                title={car.color ?? ''}
              />
            )}
            <p className="font-medium text-gray-900 truncate">
              {car.year} {car.make} {car.model}
              {car.nickname && <span className="ml-1 text-gray-400 font-normal">({car.nickname})</span>}
            </p>
          </div>
          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
            <p className="text-sm text-gray-500">
              {formatKm(car.mileage)}
              {car.licensePlate && ` · ${car.licensePlate}`}
            </p>
            {status === 'expired' && <Badge variant="danger">APK verlopen</Badge>}
            {status === 'soon' && <Badge variant="warning">APK bijna</Badge>}
          </div>
        </div>
        <ChevronRight className="h-4 w-4 text-gray-400 flex-shrink-0" />
      </Card>
    </Link>
  );
}
