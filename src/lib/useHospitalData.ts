'use client';

import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { loadLocalSnapshot, saveLocalSnapshot } from '@/lib/queryClient';

export function useHospitalInfo() {
  return useQuery({
    queryKey: ['hospital-info'],
    staleTime: 5 * 60 * 1000,
    initialData: () => loadLocalSnapshot<any>('hospital-info', 24 * 60 * 60 * 1000),
    queryFn: async () => {
      const data = await apiFetch('/hospital-info');
      saveLocalSnapshot('hospital-info', data);
      return data;
    },
  });
}

export function useHospitalStats() {
  return useQuery({
    queryKey: ['hospital-stats'],
    staleTime: 60 * 1000,
    refetchOnWindowFocus: true,
    initialData: () => loadLocalSnapshot<any>('hospital-stats'),
    queryFn: async () => {
      const data = await apiFetch('/stats');
      saveLocalSnapshot('hospital-stats', data);
      return data;
    },
  });
}

export function useTodaySchedule() {
  return useQuery({
    queryKey: ['today-schedule'],
    staleTime: 60 * 1000,
    initialData: () => loadLocalSnapshot<any>('today-schedule'),
    queryFn: async () => {
      const data = await apiFetch('/schedule/today');
      saveLocalSnapshot('today-schedule', data);
      return data;
    },
  });
}

export function usePublicResource<T = any[]>(key: string, endpoint: string, staleTime = 5 * 60 * 1000) {
  return useQuery<T>({
    queryKey: [key, endpoint],
    staleTime,
    queryFn: () => apiFetch<T>(endpoint),
  });
}
