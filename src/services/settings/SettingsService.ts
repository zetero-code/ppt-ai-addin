import { UserSettings, ColorScheme } from '../../types';

const STORAGE_KEY = 'ppt-ai-addin-settings';

const DEFAULT_SETTINGS: UserSettings = {
  endpoint: 'https://token-plan-cn.xiaomimimo.com/v1',
  apiKey: '',
  modelName: 'mimo-v2.5-pro',
  notesDefaultStyle: 'detailed',
  optimizeDefaultMode: 'concise',
  slideStyle: 'professional',
  defaultColorScheme: 'blue_professional',
};

export const COLOR_SCHEMES: ColorScheme[] = [
  {
    name: 'blue_professional',
    primary: '#014D8E',
    secondary: '#5A95C7',
    accent: '#DC7F00',
    dark: '#44546A',
    light: '#E7E6E6',
    titleFont: 'Microsoft YaHei',
    bodyFont: 'Microsoft YaHei',
  },
  {
    name: 'blue_dark',
    primary: '#134E8F',
    secondary: '#4793E7',
    accent: '#C00000',
    dark: '#134E8F',
    light: '#E8E8E8',
    titleFont: 'Microsoft YaHei',
    bodyFont: 'Microsoft YaHei',
  },
  {
    name: 'blue_light',
    primary: '#8BBBD1',
    secondary: '#22395B',
    accent: '#1E3352',
    dark: '#000000',
    light: '#FFFFFF',
    titleFont: 'Arial',
    bodyFont: 'Arial',
  },
  {
    name: 'warm_professional',
    primary: '#FBDF53',
    secondary: '#FF9966',
    accent: '#E78A5C',
    dark: '#000000',
    light: '#FFFFFF',
    titleFont: 'Microsoft YaHei',
    bodyFont: 'Microsoft YaHei',
  },
  {
    name: 'green_nature',
    primary: '#70AD47',
    secondary: '#5B9BD5',
    accent: '#FFC000',
    dark: '#44546A',
    light: '#E7E6E6',
    titleFont: 'Microsoft YaHei',
    bodyFont: 'Microsoft YaHei',
  },
  {
    name: 'gray_minimal',
    primary: '#909082',
    secondary: '#809EA8',
    accent: '#B9BAB6',
    dark: '#777777',
    light: '#FFFFFF',
    titleFont: 'Microsoft YaHei',
    bodyFont: 'Microsoft YaHei',
  },
  {
    name: 'red_bold',
    primary: '#CC3300',
    secondary: '#BE7960',
    accent: '#AC6D56',
    dark: '#5C1F00',
    light: '#FFFFFF',
    titleFont: 'Microsoft YaHei',
    bodyFont: 'Microsoft YaHei',
  },
];

class SettingsService {
  get(): UserSettings {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS };
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  save(partial: Partial<UserSettings>): void {
    const current = this.get();
    const merged = { ...current, ...partial };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  }

  isConfigured(): boolean {
    const s = this.get();
    return s.endpoint.length > 0 && s.apiKey.length > 0 && s.modelName.length > 0;
  }

  getColorScheme(): ColorScheme {
    const s = this.get();
    return COLOR_SCHEMES.find(c => c.name === s.defaultColorScheme) || COLOR_SCHEMES[0];
  }

  clear(): void {
    localStorage.removeItem(STORAGE_KEY);
  }
}

export const settingsService = new SettingsService();
