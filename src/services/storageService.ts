import imageCompression from 'browser-image-compression';
import { supabase } from '../lib/supabase';

const BUCKET_NAME = 'tour-images';

export interface UploadImageResult {
  path: string;
  publicUrl: string;
}

/**
 * Compresses an image file to WebP (max ~200KB, max 1280px) and uploads it to Supabase Storage.
 */
export async function uploadImage(
  file: File,
  folder = 'general'
): Promise<UploadImageResult> {
  const compressedFile = await imageCompression(file, {
    maxSizeMB: 0.2,
    maxWidthOrHeight: 1280,
    useWebWorker: true,
    fileType: 'image/webp',
  });

  const cleanFolder = folder.replace(/^\/+|\/+$/g, '');
  const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.webp`;
  const filePath = cleanFolder ? `${cleanFolder}/${uniqueName}` : uniqueName;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, compressedFile, {
      contentType: 'image/webp',
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Gagal mengunggah gambar: ${uploadError.message}`);
  }

  const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(filePath);

  return {
    path: filePath,
    publicUrl: data.publicUrl,
  };
}

/**
 * Extracts the storage object path from a full public URL or relative path and deletes it.
 */
export async function deleteImage(pathOrUrl: string): Promise<void> {
  if (!pathOrUrl) return;

  let storagePath = pathOrUrl;
  const marker = `/storage/v1/object/public/${BUCKET_NAME}/`;
  const markerIndex = pathOrUrl.indexOf(marker);

  if (markerIndex !== -1) {
    storagePath = pathOrUrl.slice(markerIndex + marker.length);
  } else if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) {
    // External URL not stored in our bucket; skip deletion safely
    return;
  }

  const { error } = await supabase.storage.from(BUCKET_NAME).remove([storagePath]);
  if (error) {
    throw new Error(`Gagal menghapus gambar: ${error.message}`);
  }
}
