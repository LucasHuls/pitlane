import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { Car } from '@/types';

export function useCars() {
  return useQuery<Car[]>({
    queryKey: ['cars'],
    queryFn: () => api.get('/cars').then((r) => r.data),
  });
}

export function useCar(carId: string) {
  return useQuery<Car>({
    queryKey: ['cars', carId],
    queryFn: () => api.get(`/cars/${carId}`).then((r) => r.data),
    enabled: !!carId,
  });
}

export function useCreateCar() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Omit<Car, 'id' | 'userId' | 'createdAt'>) =>
      api.post('/cars', data).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cars'] }),
  });
}

export function useUpdateCar(carId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Omit<Car, 'id' | 'userId' | 'createdAt'>>) =>
      api.put(`/cars/${carId}`, data).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cars'] }),
  });
}

export function useDeleteCar() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (carId: string) => api.delete(`/cars/${carId}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cars'] }),
  });
}
