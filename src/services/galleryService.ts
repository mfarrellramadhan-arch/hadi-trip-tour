import { supabase } from '../lib/supabase';
import { deleteImage, uploadImage } from './storageService';
import type { TripGallery, TripGalleryInsert, TripGalleryUpdate } from '../types/database';

export type GalleryCreatePayload = Omit<TripGalleryInsert, 'image_url'> & { imageFile: File };
export type GalleryUpdatePayload = Omit<TripGalleryUpdate, 'image_url'> & { imageFile?: File };

type GalleryWithPackage = TripGallery & {
  tour_packages?: { id: string; title: string; slug?: string } | null;
};

export async function getPublicGalleries(): Promise<TripGallery[]> {
  const { data, error } = await supabase
    .from('trip_galleries')
    .select('*, tour_packages(id, title)')
    .eq('is_active', true)
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false })
    .limit(6);

  if (error) throw new Error(`Gagal memuat galeri perjalanan: ${error.message}`);
  return (data ?? []) as GalleryWithPackage[];
}

export async function getAllGalleries(): Promise<TripGallery[]> {
  const { data, error } = await supabase
    .from('trip_galleries')
    .select('*, tour_packages(id, title, slug)')
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) throw new Error(`Gagal memuat daftar galeri: ${error.message}`);
  return (data ?? []) as GalleryWithPackage[];
}

export async function createGallery(payload: GalleryCreatePayload): Promise<TripGallery> {
  const { imageFile, ...gallery } = payload;
  const uploaded = await uploadImage(imageFile, 'gallery');
  const { data, error } = await supabase
    .from('trip_galleries')
    .insert({ ...gallery, image_url: uploaded.publicUrl })
    .select('*, tour_packages(id, title, slug)')
    .single();

  if (error) {
    await deleteImage(uploaded.path).catch(() => undefined);
    throw new Error(`Gagal menambahkan foto galeri: ${error.message}`);
  }
  return data as GalleryWithPackage;
}

export async function updateGallery(
  id: string,
  payload: GalleryUpdatePayload,
): Promise<TripGallery> {
  const { imageFile, ...updates } = payload;
  const { data: existing, error: existingError } = await supabase
    .from('trip_galleries')
    .select('image_url')
    .eq('id', id)
    .single();

  if (existingError) throw new Error(`Gagal memuat foto galeri: ${existingError.message}`);

  const uploaded = imageFile ? await uploadImage(imageFile, 'gallery') : null;
  const { data, error } = await supabase
    .from('trip_galleries')
    .update({ ...updates, ...(uploaded ? { image_url: uploaded.publicUrl } : {}) })
    .eq('id', id)
    .select('*, tour_packages(id, title, slug)')
    .single();

  if (error) {
    if (uploaded) await deleteImage(uploaded.path).catch(() => undefined);
    throw new Error(`Gagal memperbarui foto galeri: ${error.message}`);
  }

  if (uploaded && existing.image_url) await deleteImage(existing.image_url);
  return data as GalleryWithPackage;
}

export async function deleteGallery(id: string): Promise<void> {
  const { data: existing, error: fetchError } = await supabase
    .from('trip_galleries')
    .select('image_url')
    .eq('id', id)
    .single();

  if (fetchError) throw new Error(`Gagal memuat foto galeri: ${fetchError.message}`);

  const { error } = await supabase.from('trip_galleries').delete().eq('id', id);
  if (error) throw new Error(`Gagal menghapus foto galeri: ${error.message}`);

  if (existing.image_url) await deleteImage(existing.image_url);
}
