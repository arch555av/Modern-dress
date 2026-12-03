import { useQuery } from '@tanstack/react-query';
import apiClient from '../lib/api';
import { Recommendation, StyleSuggestion, ApiError } from '../types';

export function useRecommendations() {
  return useQuery<Recommendation[], ApiError>({
    queryKey: ['recommendations'],
    queryFn: async () => {
      const response = await apiClient.get<Recommendation[]>('/recommendations/curated');
      return response.data;
    },
  });
}

export function useGarmentPairings(garmentId?: string) {
  return useQuery<StyleSuggestion[], ApiError>({
    queryKey: ['garmentPairings', garmentId],
    queryFn: async () => {
      if (!garmentId) return [];
      const response = await apiClient.get<StyleSuggestion[]>(`/garments/${garmentId}/pairings`);
      return response.data;
    },
    enabled: !!garmentId,
  });
}
