import { supabase } from '../lib/supabase';
import type { Tables, TablesInsert, TablesUpdate } from '../types/database';

export type TestimonialRow = Tables<'testimonials'>;
export type TestimonialInsert = TablesInsert<'testimonials'>;
export type TestimonialUpdate = TablesUpdate<'testimonials'>;

export async function getPublishedTestimonials(): Promise<TestimonialRow[]> {
  const { data, error } = await supabase
    .from('testimonials')
    .select('*')
    .eq('is_published', true)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Gagal memuat testimoni: ${error.message}`);
  }
  return data ?? [];
}

export async function getAllTestimonials(): Promise<TestimonialRow[]> {
  const { data, error } = await supabase
    .from('testimonials')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(`Gagal memuat daftar testimoni: ${error.message}`);
  }
  return data ?? [];
}

export async function createTestimonial(
  payload: TestimonialInsert
): Promise<TestimonialRow> {
  const { data, error } = await supabase
    .from('testimonials')
    .insert(payload)
    .select()
    .single();

  if (error) {
    throw new Error(`Gagal menambahkan testimoni: ${error.message}`);
  }
  return data;
}

export async function updateTestimonial(
  id: string,
  payload: TestimonialUpdate
): Promise<TestimonialRow> {
  const { data, error } = await supabase
    .from('testimonials')
    .update(payload)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(`Gagal memperbarui testimoni: ${error.message}`);
  }
  return data;
}

export async function toggleTestimonialPublish(
  id: string,
  isPublished: boolean
): Promise<TestimonialRow> {
  return updateTestimonial(id, { is_published: isPublished });
}

export async function deleteTestimonial(id: string): Promise<void> {
  const { error } = await supabase.from('testimonials').delete().eq('id', id);
  if (error) {
    throw new Error(`Gagal menghapus testimoni: ${error.message}`);
  }
}
