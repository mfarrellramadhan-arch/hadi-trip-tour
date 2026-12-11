import { supabase } from '../lib/supabase';
import type { Json, Tables, TablesInsert, TablesUpdate } from '../types/database';

export type TourPackageRow = Tables<'tour_packages'>;
export type TourPackageInsert = TablesInsert<'tour_packages'>;
export type TourPackageUpdate = TablesUpdate<'tour_packages'>;
export type PackageGalleryRow = Tables<'package_galleries'>;

export interface ItineraryDay {
  day: number;
  title: string;
  activities: string[];
}

export interface PackageFacilities {
  include: string[];
  exclude: string[];
}

export interface TourPackageWithGalleries extends TourPackageRow {
  package_galleries: PackageGalleryRow[];
}

export function buildPackagePhotos(
  thumbnailUrl: string | null | undefined,
  galleries: PackageGalleryRow[] | null | undefined,
): string[] {
  const sortedGalleries = [...(galleries ?? [])].sort((a, b) => a.sort_order - b.sort_order);
  const seen = new Set<string>();
  const photos: string[] = [];

  const addUrl = (url: string | null | undefined) => {
    const trimmed = url?.trim();
    if (!trimmed || seen.has(trimmed)) return;
    seen.add(trimmed);
    photos.push(trimmed);
  };

  addUrl(thumbnailUrl);
  for (const gallery of sortedGalleries) {
    addUrl(gallery.image_url);
  }

  return photos;
}

export async function getPublicPackages(): Promise<TourPackageWithGalleries[]> {
  const { data, error } = await supabase
    .from('tour_packages')
    .select('*, package_galleries(*)')
    .eq('is_active', true)
    .order('is_featured', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Gagal memuat paket wisata: ${error.message}`);
  }
  return (data ?? []) as TourPackageWithGalleries[];
}

export async function getAllPackages(): Promise<TourPackageWithGalleries[]> {
  const { data, error } = await supabase
    .from('tour_packages')
    .select('*, package_galleries(*)')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Gagal memuat daftar paket: ${error.message}`);
  }
  return (data ?? []) as TourPackageWithGalleries[];
}

export async function getPackageBySlug(slug: string): Promise<TourPackageWithGalleries | null> {
  const { data, error } = await supabase
    .from('tour_packages')
    .select('*, package_galleries(*)')
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle();

  if (error) {
    throw new Error(`Gagal memuat detail paket: ${error.message}`);
  }
  return (data as TourPackageWithGalleries | null) ?? null;
}

export async function getPackageById(id: string): Promise<TourPackageWithGalleries | null> {
  const { data, error } = await supabase
    .from('tour_packages')
    .select('*, package_galleries(*)')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw new Error(`Gagal memuat detail paket: ${error.message}`);
  }
  return data as TourPackageWithGalleries;
}

export async function createPackage(
  payload: TourPackageInsert,
  galleryUrls: string[] = []
): Promise<TourPackageRow> {
  const { data, error } = await supabase
    .from('tour_packages')
    .insert({
      ...payload,
      itinerary: (payload.itinerary ?? []) as Json,
      facilities: (payload.facilities ?? { include: [], exclude: [] }) as Json,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Gagal membuat paket wisata: ${error.message}`);
  }

  if (galleryUrls.length > 0) {
    await addPackageGalleries(data.id, galleryUrls);
  }

  return data;
}

export async function updatePackage(
  id: string,
  payload: TourPackageUpdate
): Promise<TourPackageRow> {
  const { data, error } = await supabase
    .from('tour_packages')
    .update({
      ...payload,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(`Gagal memperbarui paket wisata: ${error.message}`);
  }
  return data;
}

export async function deletePackage(id: string): Promise<void> {
  const { error } = await supabase.from('tour_packages').delete().eq('id', id);
  if (error) {
    throw new Error(`Gagal menghapus paket wisata: ${error.message}`);
  }
}

export async function addPackageGalleries(
  packageId: string,
  imageUrls: string[]
): Promise<PackageGalleryRow[]> {
  if (imageUrls.length === 0) return [];

  const rows = imageUrls.map((image_url, index) => ({
    package_id: packageId,
    image_url,
    sort_order: index,
  }));

  const { data, error } = await supabase
    .from('package_galleries')
    .insert(rows)
    .select();

  if (error) {
    throw new Error(`Gagal menambahkan galeri paket: ${error.message}`);
  }
  return data ?? [];
}

export async function deletePackageGallery(galleryId: string): Promise<void> {
  const { error } = await supabase
    .from('package_galleries')
    .delete()
    .eq('id', galleryId);

  if (error) {
    throw new Error(`Gagal menghapus foto galeri: ${error.message}`);
  }
}
