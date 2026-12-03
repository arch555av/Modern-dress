import { useQuery } from '@tanstack/react-query';
import apiClient from '../lib/api';
import { Garment, GarmentFilter, PaginatedResponse, ApiError } from '../types';

export function useGarments(filter: GarmentFilter = {}) {
  return useQuery<PaginatedResponse<Garment>, ApiError>({
    queryKey: ['garments', filter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filter.category) params.append('category', filter.category);
      if (filter.color) params.append('color', filter.color);
      if (filter.style) params.append('style', filter.style);
      if (filter.occasion) params.append('occasion', filter.occasion);
      if (filter.season) params.append('season', filter.season);
      if (filter.search) params.append('search', filter.search);
      if (filter.priceMin !== undefined) params.append('price_min', filter.priceMin.toString());
      if (filter.priceMax !== undefined) params.append('price_max', filter.priceMax.toString());
      if (filter.sort) params.append('sort', filter.sort);
      if (filter.page) params.append('page', filter.page.toString());
      if (filter.limit) params.append('limit', filter.limit.toString());

      const response = await apiClient.get<PaginatedResponse<Garment>>(`/garments?${params.toString()}`);
      return response.data;
    },
  });
}

export function useGarment(id?: string) {
  return useQuery<Garment, ApiError>({
    queryKey: ['garment', id],
    queryFn: async () => {
      if (!id) throw new Error('Garment ID required');
      const response = await apiClient.get<Garment>(`/garments/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
}
