import { useState, useCallback } from 'react';
import { useMutation } from '@tanstack/react-query';
import apiClient from '../lib/api';
import { MediaUploadResponse, ApiError } from '../types';
import { MediaUploadSchema } from '../lib/validators';
import { studioToast } from '../components/ui/Toast';

export interface UseMediaUploadOptions {
  onSuccess?: (data: MediaUploadResponse) => void;
  onError?: (error: ApiError) => void;
}

export function useMediaUpload(options?: UseMediaUploadOptions) {
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const mutation = useMutation<MediaUploadResponse, ApiError, File>({
    mutationFn: async (file: File) => {
      // Validate schema client-side
      const validation = MediaUploadSchema.safeParse({ file });
      if (!validation.success) {
        throw {
          message: validation.error.issues[0]?.message || 'Invalid file format or size',
        } as ApiError;
      }

      const formData = new FormData();
      formData.append('file', file);

      const response = await apiClient.post<MediaUploadResponse>('/media/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(percent);
          }
        },
      });

      return response.data;
    },
    onSuccess: (data) => {
      setUploadProgress(100);
      options?.onSuccess?.(data);
    },
    onError: (error) => {
      setUploadProgress(0);
      studioToast.error(error.message || 'Failed to upload photo');
      options?.onError?.(error);
    },
  });

  const upload = useCallback(
    (file: File) => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      const newPreview = URL.createObjectURL(file);
      setPreviewUrl(newPreview);
      setUploadProgress(0);
      return mutation.mutateAsync(file);
    },
    [mutation, previewUrl]
  );

  const clear = useCallback(() => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    setUploadProgress(0);
    mutation.reset();
  }, [previewUrl, mutation]);

  return {
    upload,
    clear,
    previewUrl,
    progress: uploadProgress,
    isUploading: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    data: mutation.data,
    error: mutation.error,
  };
}
