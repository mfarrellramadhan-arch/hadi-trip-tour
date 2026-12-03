import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createGallery,
  deleteGallery,
  getAllGalleries,
  getPublicGalleries,
  updateGallery,
  type GalleryCreatePayload,
  type GalleryUpdatePayload,
} from '../services/galleryService';

export const PUBLIC_GALLERIES_QUERY_KEY = ['public-galleries'] as const;
export const ADMIN_GALLERIES_QUERY_KEY = ['admin', 'galleries'] as const;

export function usePublicGalleries() {
  return useQuery({
    queryKey: PUBLIC_GALLERIES_QUERY_KEY,
    queryFn: getPublicGalleries,
  });
}

export function useAdminGalleries() {
  return useQuery({
    queryKey: ADMIN_GALLERIES_QUERY_KEY,
    queryFn: getAllGalleries,
  });
}

function useInvalidateGalleries() {
  const queryClient = useQueryClient();
  return () => Promise.all([
    queryClient.invalidateQueries({ queryKey: ADMIN_GALLERIES_QUERY_KEY }),
    queryClient.invalidateQueries({ queryKey: PUBLIC_GALLERIES_QUERY_KEY }),
  ]);
}

export function useCreateGallery() {
  const invalidate = useInvalidateGalleries();
  return useMutation({ mutationFn: (payload: GalleryCreatePayload) => createGallery(payload), onSuccess: invalidate });
}

export function useUpdateGallery() {
  const invalidate = useInvalidateGalleries();
  return useMutation({ mutationFn: ({ id, payload }: { id: string; payload: GalleryUpdatePayload }) => updateGallery(id, payload), onSuccess: invalidate });
}

export function useDeleteGallery() {
  const invalidate = useInvalidateGalleries();
  return useMutation({ mutationFn: (id: string) => deleteGallery(id), onSuccess: invalidate });
}
