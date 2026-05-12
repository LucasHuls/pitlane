import { useState } from 'react';
import api from '@/lib/api';
import type { RdwVehicleInfo } from '@/types';

export function useRdwLookup() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const lookup = async (kenteken: string): Promise<RdwVehicleInfo | null> => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<RdwVehicleInfo>(`/rdw/${encodeURIComponent(kenteken)}`);
      return res.data;
    } catch (err: any) {
      setError(err.response?.data?.error ?? 'Lookup mislukt');
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { lookup, loading, error };
}
