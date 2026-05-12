import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import type { RdwVehicleInfo } from '@/types';

interface VehicleInfoProps {
  licensePlate: string;
}

function InfoRow({ label, value }: { label: string; value: string | number | null | undefined }) {
  if (!value) return null;
  return (
    <div className="flex justify-between py-1.5 text-sm border-b border-gray-100 last:border-0">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-gray-900">{value}</span>
    </div>
  );
}

export default function VehicleInfo({ licensePlate }: VehicleInfoProps) {
  const { data, isLoading, isError } = useQuery<RdwVehicleInfo>({
    queryKey: ['rdw', licensePlate],
    queryFn: () => api.get(`/rdw/${encodeURIComponent(licensePlate)}`).then((r) => r.data),
    staleTime: 1000 * 60 * 60,
  });

  if (isLoading) return <p className="text-sm text-gray-400">Voertuigdata laden...</p>;
  if (isError || !data) return null;

  return (
    <div>
      <InfoRow label="Kleur" value={data.color} />
      <InfoRow label="Carrosserie" value={data.bodyType} />
      <InfoRow label="Cilinderinhoud" value={data.displacement ? `${data.displacement} cc` : null} />
      <InfoRow label="Vermogen" value={data.power ? `${data.power} kW (${Math.round(data.power * 1.36)} pk)` : null} />
    </div>
  );
}
