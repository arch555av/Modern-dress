import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../lib/api';
import { TryOnJob, TryOnMode, OutfitLayer, ApiError } from '../types';
import { studioToast } from '../components/ui/Toast';

export interface CreateTryOnJobParams {
  userImageId?: string;
  garmentId: string;
  mode: TryOnMode;
  layerSlot?: OutfitLayer;
}

export function useTryOnJob(initialJobId?: string | null) {
  const queryClient = useQueryClient();
  const [activeJobId, setActiveJobId] = useState<string | null>(initialJobId || null);

  // Poll job status until complete or failed
  const jobQuery = useQuery<TryOnJob, ApiError>({
    queryKey: ['tryOnJob', activeJobId],
    queryFn: async () => {
      if (!activeJobId) throw new Error('No active try-on job');
      const response = await apiClient.get<TryOnJob>(`/tryon/jobs/${activeJobId}`);
      return response.data;
    },
    enabled: !!activeJobId,
    refetchInterval: (query) => {
      const job = query.state.data;
      if (!job) return 2000;
      if (job.status === 'COMPLETED' || job.status === 'FAILED' || job.status === 'CANCELLED') {
        return false;
      }
      return 1500;
    },
  });

  const createJobMutation = useMutation<TryOnJob, ApiError, CreateTryOnJobParams>({
    mutationFn: async (params) => {
      const response = await apiClient.post<TryOnJob>('/tryon/jobs', params);
      return response.data;
    },
    onSuccess: (data) => {
      setActiveJobId(data.id);
      queryClient.setQueryData(['tryOnJob', data.id], data);
      queryClient.invalidateQueries({ queryKey: ['tryOnHistory'] });
      studioToast.info('Rendering fit simulation...');
    },
    onError: (error) => {
      studioToast.error(error.message || 'Failed to initiate try-on job');
    },
  });

  const cancelJobMutation = useMutation<void, ApiError, string>({
    mutationFn: async (jobId) => {
      await apiClient.post(`/tryon/jobs/${jobId}/cancel`);
    },
    onSuccess: () => {
      if (activeJobId) {
        queryClient.invalidateQueries({ queryKey: ['tryOnJob', activeJobId] });
      }
      studioToast.info('Job cancelled');
    },
  });

  const startTryOn = useCallback(
    (params: CreateTryOnJobParams) => {
      return createJobMutation.mutateAsync(params);
    },
    [createJobMutation]
  );

  const cancelJob = useCallback(
    (jobId?: string) => {
      const targetId = jobId || activeJobId;
      if (targetId) {
        return cancelJobMutation.mutateAsync(targetId);
      }
      return Promise.reject(new Error('No job ID to cancel'));
    },
    [cancelJobMutation, activeJobId]
  );

  const reset = useCallback(() => {
    setActiveJobId(null);
  }, []);

  const job = jobQuery.data;
  const isRunning = job ? job.status === 'QUEUED' || job.status === 'PROCESSING' : false;
  const isCompleted = job?.status === 'COMPLETED';
  const isFailed = job?.status === 'FAILED';

  return {
    job,
    activeJobId,
    setActiveJobId,
    startTryOn,
    cancelJob,
    reset,
    isLoading: jobQuery.isLoading || createJobMutation.isPending,
    isRunning,
    isCompleted,
    isFailed,
    progress: job?.progressPercent || 0,
    resultUrl: job?.resultImageUrl,
    error: job?.error || (jobQuery.error?.message ?? null),
  };
}
