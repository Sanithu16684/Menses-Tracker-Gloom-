import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import { savePeriodStartDate, getPeriodStartDate, getCycleStatus } from '../services/storage';
import { schedulePeriodNotification } from '../services/notifications';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AnimatedSplash from '../components/AnimatedSplash';

export default function HomeScreen() {
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [showPicker, setShowPicker] = useState(false);
  const [status, setStatus] = useState({ cycleDay: 1, isPeriodActive: false, daysUntilNextPeriod: 28 });
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    const loadDate = async () => {
      const date = await getPeriodStartDate();
      if (date) {
        setStartDate(date);
        setStatus(getCycleStatus(date));
        schedulePeriodNotification(date); 
      }
    };
    loadDate();
  }, []);

  if (!isReady) {
    return (
      <View style={StyleSheet.absoluteFill}>
        <AnimatedSplash onFinish={() => setIsReady(true)} />
      </View>
    );
  }

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowPicker(false);
    if (selectedDate) {
      setStartDate(selectedDate);
      setStatus(getCycleStatus(selectedDate));
      savePeriodStartDate(selectedDate);
      schedulePeriodNotification(selectedDate); 
    }
  };

  const isPeriodDay = (date: Date) => {
    if (!startDate) return false;
    const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const origin = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
    const diffDays = Math.floor((target.getTime() - origin.getTime()) / (1000 * 60 * 60 * 24));
    
    // We can show past logged periods or future predictions. Just mod by 28.
    const cycleDay = ((diffDays % 28) + 28) % 28 + 1;
    return cycleDay <= 5;
  };

  const renderCalendar = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const days = [];
    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(new Date(year, month, i));

    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
      <View className="bg-glassLight w-full rounded-[32px] p-6 mb-8 border border-white/10 shadow-2xl">
        <View className="flex-row justify-between items-center mb-6">
          <TouchableOpacity onPress={() => setCurrentMonth(new Date(year, month - 1, 1))} className="p-2 bg-glassLight rounded-full">
            <Text className="text-xl text-neonRose font-bold">{"<"}</Text>
          </TouchableOpacity>
          <Text className="text-xl font-black text-white tracking-wide uppercase">
            {currentMonth.toLocaleString('default', { month: 'long' })} {year}
          </Text>
          <TouchableOpacity onPress={() => setCurrentMonth(new Date(year, month + 1, 1))} className="p-2 bg-glassLight rounded-full">
            <Text className="text-xl text-neonRose font-bold">{">"}</Text>
          </TouchableOpacity>
        </View>

        <View className="flex-row flex-wrap">
          {weekDays.map((day, index) => (
            <View key={`day-${index}`} style={{ width: '14.28%' }} className="items-center mb-4">
              <Text className="text-xs text-textMuted font-bold uppercase tracking-wider">{day}</Text>
            </View>
          ))}
          
          {days.map((date, index) => {
            if (!date) return <View key={`empty-${index}`} style={{ width: '14.28%' }} />;
            
            const isToday = new Date().toDateString() === date.toDateString();
            const isPeriod = isPeriodDay(date);

            return (
              <View key={`date-${index}`} style={{ width: '14.28%' }} className="items-center my-1 rounded-full p-1">
                <View className={`w-9 h-9 rounded-full items-center justify-center 
                  ${isPeriod ? 'bg-neonRose shadow-md border border-blushGlow/30' : isToday ? 'bg-glassPurple border border-white/20' : 'bg-transparent'}`}>
                  <Text className={`text-sm font-bold ${isPeriod ? 'text-white' : isToday ? 'text-white' : 'text-gray-300'}`}>
                    {date.getDate()}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        <View className="flex-row justify-center items-center mt-6 space-x-4">
           <View className="flex-row items-center border border-white/10 px-3 py-1.5 rounded-full bg-glassLight">
             <View className="w-2.5 h-2.5 rounded-full bg-neonRose mr-2 shadow-sm shadow-neonRose/50" />
             <Text className="text-xs text-textMuted font-medium uppercase tracking-wider">Predicted Period</Text>
           </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-darkOnyx" edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={{ paddingVertical: 20, paddingHorizontal: 24, alignItems: 'center' }}>
        
        {/* Header */}
        <View className="w-full flex-row justify-between items-center mb-2 mt-4 px-2">
          <View className="w-10" /> 
          <Text className="text-4xl font-black text-white tracking-tight">MY CYCLE</Text>
          <TouchableOpacity onPress={() => router.push('/settings')} className="w-10 h-10 bg-glassLight rounded-full items-center justify-center border border-white/10 shadow-lg">
            <Ionicons name="settings-outline" size={20} color="#FF2052" />
          </TouchableOpacity>
        </View>
        <Text className="text-sm text-textMuted mb-8 text-center uppercase tracking-widest font-medium">Track your flow & days</Text>

        {/* Highlighted Next Period / Status */}
        {startDate && (
           <View className="w-full bg-glassLight rounded-[32px] p-8 mb-8 border border-white/10 items-center shadow-xl">
              <View className="absolute top-0 right-0 w-32 h-32 bg-neonRose/20 rounded-bl-full" />
              <View className="absolute bottom-0 left-0 w-24 h-24 bg-glassPurple rounded-tr-full" />
              
              <Text className="text-neonRose font-black tracking-widest uppercase text-[10px] mb-2 z-10">
                 {status.isPeriodActive ? 'Current Status' : 'Next Cycle'}
              </Text>
              <Text className="text-4xl font-black text-white mb-3 z-10 text-center tracking-tighter">
                 {status.isPeriodActive 
                   ? `DAY ${status.cycleDay}`
                   : `${status.daysUntilNextPeriod} DAYS`}
              </Text>
              <Text className="text-white/70 text-xs text-center font-medium uppercase tracking-wider z-10">
                 {status.isPeriodActive ? 'Remember to stay hydrated! 💧' : 'Your safe window is active'}
              </Text>
           </View>
        )}

        {/* Status Circular Card */}
        {!startDate && (
          <View className="items-center py-10 bg-glassLight w-full rounded-[32px] mb-8 border border-white/5 shadow-2xl">
             <View className="w-24 h-24 bg-darkOnyx border border-white/10 rounded-full items-center justify-center mb-6 shadow-xl">
               <Text className="text-4xl leading-[0px] mt-4">🌸</Text>
             </View>
             <Text className="text-xl text-white font-black mb-3 uppercase tracking-wider">No active tracking</Text>
             <Text className="text-textMuted text-center px-6 leading-relaxed font-medium">
               Log your latest period to initialize your gorgeous smart calendar.
             </Text>
          </View>
        )}

        {/* Custom Calendar */}
        {renderCalendar()}

        {/* Interaction Button */}
        <TouchableOpacity 
          onPress={() => setShowPicker(true)}
          className="bg-neonRose w-full py-5 rounded-full shadow-[0_0_20px_rgba(255,32,82,0.4)] mt-auto border border-blushGlow/30 active:scale-95 transition-transform"
        >
          <Text className="text-white text-center text-sm uppercase tracking-widest font-black">
            {startDate ? "Edit Start Date" : "Initialize Cycle"}
          </Text>
        </TouchableOpacity>

        {showPicker && (
          <DateTimePicker
            testID="dateTimePicker"
            value={startDate || new Date()}
            mode={'date'}
            display="default"
            onChange={handleDateChange}
            maximumDate={new Date()}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
