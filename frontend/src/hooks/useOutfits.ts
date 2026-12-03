import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../lib/api';
import { Outfit, ApiError } from '../types';
import { studioToast } from '../components/ui/Toast';

export interface CreateOutfitInput {
  name: string;
  description?: string;
  items: Array<{
    layer: Outfit['items'][0]['layer'];
    garmentId: string;
    variantId?: string;
  }>;
  occasionTag?: string;
  seasonTag?: string;
}

export function useOutfits() {
  const queryClient = useQueryClient();

  const outfitsQuery = useQuery<Outfit[], ApiError>({
    queryKey: ['outfits'],
    queryFn: async () => {
      const response = await apiClient.get<Outfit[]>('/outfits');
      return response.data;
    },
  });

  const createOutfitMutation = useMutation<Outfit, ApiError, CreateOutfitInput>({
    mutationFn: async (input) => {
      const response = await apiClient.post<Outfit>('/outfits', input);
      return response.data;
    },
    onSuccess: (newOutfit) => {
      queryClient.invalidateQueries({ queryKey: ['outfits'] });
      studioToast.success(`Look "${newOutfit.name}" saved to atelier wardrobe`);
    },
    onError: (err) => {
      studioToast.error(err.message || 'Failed to save outfit');
    },
  });

  const deleteOutfitMutation = useMutation<void, ApiError, string>({
    mutationFn: async (id) => {
      await apiClient.delete(`/outfits/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['outfits'] });
      studioToast.info('Outfit removed');
    },
  });

  return {
    outfits: outfitsQuery.data ?? [],
    isLoading: outfitsQuery.isLoading,
    isError: outfitsQuery.isError,
    error: outfitsQuery.error,
    createOutfit: createOutfitMutation.mutateAsync,
    isCreating: createOutfitMutation.isPending,
    deleteOutfit: deleteOutfitMutation.mutateAsync,
    isDeleting: deleteOutfitMutation.isPending,
  };
}
