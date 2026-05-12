import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { MaintenanceLog, PaginatedLogs } from '@/types';

export function useLogs(carId: string, page = 1) {
  return useQuery<PaginatedLogs>({
    queryKey: ['logs', carId, page],
    queryFn: () => api.get(`/cars/${carId}/logs`, { params: { page } }).then((r) => r.data),
    enabled: !!carId,
  });
}

export function useCreateLog(carId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Omit<MaintenanceLog, 'id' | 'carId' | 'createdAt'>) =>
      api.post(`/cars/${carId}/logs`, data).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['logs', carId] });
      qc.invalidateQueries({ queryKey: ['reminders', carId] });
      qc.invalidateQueries({ queryKey: ['cars', carId] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useDeleteLog(carId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (logId: string) => api.delete(`/logs/${logId}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['logs', carId] }),
  });
}
