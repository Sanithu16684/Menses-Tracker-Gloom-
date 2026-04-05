import { Platform } from 'react-native';

let Notifications: any = null;

try {
  Notifications = require('expo-notifications');
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
} catch (e) {
  console.warn("Expo Go does not support notifications.");
}

export async function requestNotificationPermission() {
  if (!Notifications) return false;

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 500, 200, 500],
      lightColor: '#FF231F7C',
    });
  }

  return finalStatus === 'granted';
}

import { getSettings } from './storage';

export async function schedulePeriodNotification(startDate: Date) {
  if (!Notifications) {
    console.warn("Notifications blocked - use Development Build (npx expo run:android)");
    return;
  }

  const settings = await getSettings();
  
  await Notifications.cancelAllScheduledNotificationsAsync();
  
  if (!settings.notificationsEnabled) return;

  const hasPermission = await requestNotificationPermission();
  if (!hasPermission) return;

  const today = new Date();
  const start = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
  const diffTime = today.getTime() - start.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  let cyclesPassed = Math.floor(diffDays / 28);
  if (diffDays % 28 >= 27) {
    cyclesPassed += 1;
  }
  
  const nextPeriodDate = new Date(start.getTime());
  nextPeriodDate.setDate(nextPeriodDate.getDate() + (cyclesPassed * 28));

  const alertDate = new Date(nextPeriodDate.getTime());
  alertDate.setDate(alertDate.getDate() - 1);
  
  // Set alert time from user preferences
  const targetTime = new Date(settings.notificationTime);
  alertDate.setHours(targetTime.getHours(), targetTime.getMinutes(), 0, 0); 

  if (alertDate < today) {
    alertDate.setDate(alertDate.getDate() + 28);
  }

  let vibrationPattern = [0, 500, 200, 500]; // normal
  if (settings.vibrationIntensity === 'gentle') vibrationPattern = [0, 200, 300, 200];
  if (settings.vibrationIntensity === 'intense') vibrationPattern = [0, 1000, 200, 1000, 200, 1000];

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "🌸 Period Reminder",
      body: "Your period is predicted to start tomorrow. Make sure you are prepared and stay hydrated!",
      sound: true,
      vibrate: vibrationPattern,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: alertDate,
    },
  });
}
