import { useQuery } from '@tanstack/react-query';
import { getSettingsMap } from '../services/settingService';

export const PUBLIC_SETTINGS_QUERY_KEY = ['public-site-settings'] as const;

export function usePublicSettings() {
  return useQuery({
    queryKey: PUBLIC_SETTINGS_QUERY_KEY,
    queryFn: getSettingsMap,
    staleTime: 1000 * 60 * 5,
  });
}

export function getWhatsAppNumber(value?: string) {
  const number = value?.replace(/\D/g, '');
  return number || '6281234567890';
}

export function getWhatsAppUrl(number: string | undefined, message = '') {
  const baseUrl = `https://wa.me/${getWhatsAppNumber(number)}`;
  return message ? `${baseUrl}?text=${encodeURIComponent(message)}` : baseUrl;
}
