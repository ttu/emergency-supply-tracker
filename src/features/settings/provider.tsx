import { useEffect, ReactNode } from 'react';
import type { UserSettings } from '@/shared/types';
import { useLocalStorageSync } from '@/shared/hooks';
import { SettingsContext } from './context';
import {
  getLanguageFromUrl,
  clearLanguageFromUrl,
} from '@/shared/utils/urlLanguage';
import { UserSettingsFactory } from './factories/UserSettingsFactory';

export function SettingsProvider({
  children,
}: Readonly<{ children: ReactNode }>) {
  const [settings, setSettings] = useLocalStorageSync('settings', (data) => {
    // Merge stored settings with defaults using factory to handle new fields
    const storedSettings = UserSettingsFactory.create(data?.settings || {});

    // If URL has a lang parameter, use it to override stored language
    const urlLanguage = getLanguageFromUrl();
    if (urlLanguage) {
      return UserSettingsFactory.create({
        ...storedSettings,
        language: urlLanguage,
      });
    }

    return storedSettings;
  });

  // Persist a ?lang= override (the sync hook does not save its initial
  // value), then clear the param from the URL
  useEffect(() => {
    if (getLanguageFromUrl()) setSettings((prev) => ({ ...prev }));
    clearLanguageFromUrl();
    // Only run once on mount
  }, [setSettings]);

  const updateSettings = (updates: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...updates }));
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}
