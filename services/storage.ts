import AsyncStorage from '@react-native-async-storage/async-storage';

export const PERIOD_KEY = '@period_start_date';

export const savePeriodStartDate = async (date: Date) => {
  try {
    const jsonValue = JSON.stringify(date.toISOString());
    await AsyncStorage.setItem(PERIOD_KEY, jsonValue);
  } catch (e) {
    console.error('Error saving period tracking data', e);
  }
};

export const getPeriodStartDate = async (): Promise<Date | null> => {
  try {
    const jsonValue = await AsyncStorage.getItem(PERIOD_KEY);
    return jsonValue != null ? new Date(JSON.parse(jsonValue)) : null;
  } catch (e) {
    console.error('Error reading period tracking data', e);
    return null;
  }
};

export const SETTINGS_KEY = '@app_settings_v1';

export interface AppSettings {
  notificationsEnabled: boolean;
  notificationTime: string; // ISO string format for Date
  vibrationIntensity: 'gentle' | 'normal' | 'intense';
}

const defaultSettings: AppSettings = {
  notificationsEnabled: true,
  notificationTime: (() => {
    // Default to 9:00 AM
    const date = new Date();
    date.setHours(9, 0, 0, 0);
    return date.toISOString();
  })(),
  vibrationIntensity: 'normal'
};

export const getSettings = async (): Promise<AppSettings> => {
  try {
    const data = await AsyncStorage.getItem(SETTINGS_KEY);
    if (data) {
      return { ...defaultSettings, ...JSON.parse(data) };
    }
  } catch(e) {
    console.error("Failed to read settings", e);
  }
  return defaultSettings;
};

export const saveSettings = async (settings: Partial<AppSettings>) => {
  try {
    const currentSettings = await getSettings();
    const newSettings = { ...currentSettings, ...settings };
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(newSettings));
  } catch(e) {
    console.error("Failed to save settings", e);
  }
};

// Assuming an average 28-day cycle and 5 day period. 
export const getCycleStatus = (startDate: Date) => {
  const today = new Date();
  
  // Set both to midnight for accurate difference
  const start = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
  const current = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  
  const diffTime = Math.abs(current.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  // Modulo the difference by cycle length (28 days)
  const cycleDay = (diffDays % 28) + 1;
  const isPeriodActive = cycleDay <= 5;
  const daysUntilNextPeriod = 28 - cycleDay;

  return {
    cycleDay,
    isPeriodActive,
    daysUntilNextPeriod
  };
};
