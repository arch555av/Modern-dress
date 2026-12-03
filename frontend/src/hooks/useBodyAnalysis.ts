import { useState, useCallback } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import apiClient from '../lib/api';
import { BodyAnalysis, ApiError } from '../types';
import { studioToast } from '../components/ui/Toast';

export function useBodyAnalysis(mediaAssetId?: string) {
  const [activeAnalysisId, setActiveAnalysisId] = useState<string | null>(null);

  const query = useQuery<BodyAnalysis, ApiError>({
    queryKey: ['bodyAnalysis', activeAnalysisId || mediaAssetId],
    queryFn: async () => {
      const id = activeAnalysisId || mediaAssetId;
      if (!id) throw new Error('Media asset or analysis ID required');
      const response = await apiClient.get<BodyAnalysis>(`/body-analysis/${id}`);
      return response.data;
    },
    enabled: !!(activeAnalysisId || mediaAssetId),
  });

  const analyzeMutation = useMutation<BodyAnalysis, ApiError, string>({
    mutationFn: async (assetId: string) => {
      const response = await apiClient.post<BodyAnalysis>('/body-analysis/detect', {
        mediaAssetId: assetId,
      });
      return response.data;
    },
    onSuccess: (data) => {
      setActiveAnalysisId(data.id);
      studioToast.success('Pose and silhouette calculated');
    },
    onError: (err) => {
      studioToast.error(err.message || 'Pose landmark detection could not calibrate');
    },
  });

  const analyze = useCallback(
    (assetId: string) => {
      return analyzeMutation.mutateAsync(assetId);
    },
    [analyzeMutation]
  );

  return {
    analysis: query.data,
    isLoading: query.isLoading || analyzeMutation.isPending,
    isError: query.isError || analyzeMutation.isError,
    analyze,
  };
}
