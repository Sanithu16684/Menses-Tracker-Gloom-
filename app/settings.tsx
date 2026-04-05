import React, { useState, useEffect } from 'react';
import { View, Text, Switch, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import { getSettings, saveSettings, AppSettings, getPeriodStartDate } from '../services/storage';
import { schedulePeriodNotification } from '../services/notifications';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function SettingsScreen() {
  const router = useRouter();
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [showTimePicker, setShowTimePicker] = useState(false);

  useEffect(() => {
    const load = async () => {
      const data = await getSettings();
      setSettings(data);
    };
    load();
  }, []);

  const handleSave = async (updates: Partial<AppSettings>) => {
    if (!settings) return;
    const newSettings = { ...settings, ...updates };
    setSettings(newSettings);
    await saveSettings(newSettings);

    // After updating settings, automatically sync the push notifications
    const activeStartDate = await getPeriodStartDate();
    if (activeStartDate) {
      schedulePeriodNotification(activeStartDate);
    }
  };

  const handleTimeChange = (event: any, selectedTime?: Date) => {
    setShowTimePicker(false);
    if (selectedTime) {
      handleSave({ notificationTime: selectedTime.toISOString() });
    }
  };

  if (!settings) return <View className="flex-1 bg-darkOnyx" />;

  const notificationDate = new Date(settings.notificationTime);

  return (
    <SafeAreaView className="flex-1 bg-darkOnyx" edges={['top', 'bottom']}>
      <View className="flex-row items-center px-6 py-4 border-b border-white/5">
        <TouchableOpacity onPress={() => router.back()} className="p-2 bg-glassLight rounded-full">
          <Ionicons name="arrow-back" size={24} color="#FF2052" />
        </TouchableOpacity>
        <Text className="text-xl font-black text-white ml-6 uppercase tracking-wider">Settings</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 60 }}>
        
        <Text className="text-textMuted uppercase tracking-widest font-black text-xs mb-4">Alert Preferences</Text>
        
        {/* Enable Notification Toggle */}
        <View className="bg-glassLight p-5 rounded-[24px] border border-white/10 mb-6 flex-row justify-between items-center shadow-lg">
          <View>
            <Text className="text-white font-bold text-lg">Smart Alerts</Text>
            <Text className="text-textMuted text-xs mt-1">Receive period predictions</Text>
          </View>
          <Switch 
            value={settings.notificationsEnabled} 
            onValueChange={(val) => handleSave({ notificationsEnabled: val })}
            trackColor={{ false: '#27272A', true: '#FF2052' }}
            thumbColor={'#ffffff'}
          />
        </View>

        {settings.notificationsEnabled && (
          <>
            <View className="bg-glassLight p-5 rounded-[24px] border border-white/10 mb-6 shadow-lg">
              <Text className="text-white font-bold text-lg mb-1">Alert Time</Text>
              <Text className="text-textMuted text-xs mb-4">When should we remind you tomorrow?</Text>
              
              <TouchableOpacity 
                onPress={() => setShowTimePicker(true)}
                className="bg-darkOnyx py-3 px-4 rounded-xl border border-white/5 items-center"
              >
                <Text className="text-neonRose font-black text-lg">
                  {notificationDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </TouchableOpacity>
            </View>

            <View className="bg-glassLight p-5 rounded-[24px] border border-white/10 mb-6 shadow-lg">
              <Text className="text-white font-bold text-lg mb-1">Vibration Intensity</Text>
              <Text className="text-textMuted text-xs mb-4">Simulate hardware intensity rhythm</Text>

              <View className="flex-row justify-between space-x-2">
                {(['gentle', 'normal', 'intense'] as const).map(intensity => (
                  <TouchableOpacity
                    key={intensity}
                    onPress={() => handleSave({ vibrationIntensity: intensity })}
                    className={`flex-1 py-3 px-1 rounded-xl items-center border ${
                      settings.vibrationIntensity === intensity 
                        ? 'bg-neonRose border-blushGlow/50 shadow-[0_0_15px_rgba(255,32,82,0.4)]' 
                        : 'bg-darkOnyx border-white/5'
                    }`}
                  >
                    <Text className={`font-bold capitalize text-xs tracking-wider ${
                      settings.vibrationIntensity === intensity ? 'text-white' : 'text-textMuted'
                    }`}>
                      {intensity}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </>
        )}

      </ScrollView>

      {showTimePicker && (
        <DateTimePicker
          value={notificationDate}
          mode="time"
          display="default"
          onChange={handleTimeChange}
        />
      )}
    </SafeAreaView>
  );
}
