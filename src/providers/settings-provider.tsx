'use client';

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { BYOKSettings, ConnectionStatus } from '@/types/settings';
import { getSettings, saveSettings, clearSettings, hasSettings } from '@/lib/storage/settings-store';

interface SettingsContextValue {
  settings: BYOKSettings | null;
  connectionStatus: ConnectionStatus;
  isConfigured: boolean;
  updateSettings: (settings: BYOKSettings) => void;
  resetSettings: () => void;
  setConnectionStatus: (status: ConnectionStatus) => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<BYOKSettings | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('untested');
  const [isConfigured, setIsConfigured] = useState(false);

  useEffect(() => {
    const stored = getSettings();
    if (stored) {
      setSettings(stored);
      setIsConfigured(hasSettings());
      if (stored.lastValidated) {
        setConnectionStatus('connected');
      }
    }
  }, []);

  const updateSettings = (newSettings: BYOKSettings) => {
    saveSettings(newSettings);
    setSettings(newSettings);
    setIsConfigured(true);
  };

  const resetSettings = () => {
    clearSettings();
    setSettings(null);
    setIsConfigured(false);
    setConnectionStatus('untested');
  };

  return (
    <SettingsContext.Provider
      value={{ settings, connectionStatus, isConfigured, updateSettings, resetSettings, setConnectionStatus }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettingsContext() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettingsContext must be used within SettingsProvider');
  return ctx;
}
