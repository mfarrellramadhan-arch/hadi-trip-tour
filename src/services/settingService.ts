import { supabase } from '../lib/supabase';
import type { Tables } from '../types/database';

export type SiteSettingRow = Tables<'site_settings'>;

export type SiteSettingsMap = Record<string, string>;

export async function getAllSettings(): Promise<SiteSettingRow[]> {
  const { data, error } = await supabase
    .from('site_settings')
    .select('*')
    .order('key', { ascending: true });

  if (error) {
    throw new Error(`Gagal memuat pengaturan situs: ${error.message}`);
  }
  return data ?? [];
}

export async function getSettingsMap(): Promise<SiteSettingsMap> {
  const rows = await getAllSettings();
  return rows.reduce<SiteSettingsMap>((acc, row) => {
    acc[row.key] = row.value;
    return acc;
  }, {});
}

export async function upsertSetting(
  key: string,
  value: string,
  description?: string
): Promise<SiteSettingRow> {
  const { data, error } = await supabase
    .from('site_settings')
    .upsert(
      {
        key,
        value,
        ...(description !== undefined ? { description } : {}),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'key' }
    )
    .select()
    .single();

  if (error) {
    throw new Error(`Gagal menyimpan pengaturan "${key}": ${error.message}`);
  }
  return data;
}

export async function updateSettingsBatch(
  entries: Array<{ key: string; value: string; description?: string }>
): Promise<void> {
  const now = new Date().toISOString();
  const payload = entries.map((item) => ({
    key: item.key,
    value: item.value,
    ...(item.description !== undefined ? { description: item.description } : {}),
    updated_at: now,
  }));

  const { error } = await supabase
    .from('site_settings')
    .upsert(payload, { onConflict: 'key' });

  if (error) {
    throw new Error(`Gagal menyimpan pengaturan situs: ${error.message}`);
  }
}
