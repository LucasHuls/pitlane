import { useState } from 'react';
import api from '@/lib/api';
import type { RdwApkEntry } from '@/types';

export function useRdwApk() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<RdwApkEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetch_ = async (kenteken: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<RdwApkEntry[]>(`/rdw/${encodeURIComponent(kenteken)}/apk`);
      setData(res.data);
    } catch (err: any) {
      setError(err.response?.data?.error ?? 'APK history ophalen mislukt');
    } finally {
      setLoading(false);
    }
  };

  return { fetch: fetch_, loading, data, error };
}
