import type { BYOKSettings } from '@/types/settings';
import { getItem, setItem, removeItem } from './local-storage';

const SETTINGS_KEY = 'settings';

export function getSettings(): BYOKSettings | null {
  return getItem<BYOKSettings>(SETTINGS_KEY);
}

export function saveSettings(settings: BYOKSettings): void {
  setItem(SETTINGS_KEY, settings);
}

export function clearSettings(): void {
  removeItem(SETTINGS_KEY);
}

export function hasSettings(): boolean {
  const s = getSettings();
  return !!(s?.endpoint && s?.apiKey && s?.deploymentName);
}
