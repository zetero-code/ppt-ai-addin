import { useState, useEffect, useCallback } from 'react';
import { UserSettings } from '../types';
import { settingsService } from '../services/settings/SettingsService';

export function useSettings() {
  const [settings, setSettings] = useState<UserSettings>(() => settingsService.get());

  const save = useCallback((partial: Partial<UserSettings>) => {
    settingsService.save(partial);
    setSettings(settingsService.get());
  }, []);

  const isConfigured = settings.endpoint.length > 0 && settings.apiKey.length > 0 && settings.modelName.length > 0;

  return { settings, save, isConfigured };
}

// Re-export for convenience
export { settingsService };
