import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { MaintenanceReminder } from '@/types';

export function useReminders(carId: string) {
  return useQuery<MaintenanceReminder[]>({
    queryKey: ['reminders', carId],
    queryFn: () => api.get(`/cars/${carId}/reminders`).then((r) => r.data),
    enabled: !!carId,
  });
}

export function useCreateReminder(carId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Pick<MaintenanceReminder, 'type' | 'intervalKm' | 'intervalDays'>) =>
      api.post(`/cars/${carId}/reminders`, data).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reminders', carId] }),
  });
}

export function useDeleteReminder(carId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (reminderId: string) => api.delete(`/reminders/${reminderId}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reminders', carId] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}
