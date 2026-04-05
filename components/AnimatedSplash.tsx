import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, Easing, withSequence } from 'react-native-reanimated';

export default function AnimatedSplash({ onFinish }: { onFinish: () => void }) {
  const scale = useSharedValue(0.8);
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 800 });
    scale.value = withRepeat(
      withSequence(
        withTiming(1.1, { duration: 600, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.9, { duration: 600, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
    
    // Complete splash screen after 3 seconds
    const timer = setTimeout(() => {
      opacity.value = withTiming(0, { duration: 500 });
      // Call onFinish shortly after fade out starts
      setTimeout(onFinish, 600);
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      opacity: opacity.value,
    };
  });

  return (
    <View className="flex-1 bg-darkOnyx justify-center items-center">
      <Animated.View style={animatedStyle} className="bg-neonRose w-48 h-48 rounded-full justify-center items-center border-[2px] border-white/20">
        {/* Simulating an intense neon drop shadow utilizing transparent borders since RN shadows differ slightly */}
        <View className="absolute inset-0 rounded-full border-[10px] border-blushGlow/20" />
        <Text className="text-white font-black text-4xl tracking-[0.15em] text-center ml-2">BLOOM</Text>
        <Text className="text-white/80 font-bold mt-2 tracking-widest text-[10px] uppercase">Health Tracker</Text>
      </Animated.View>
    </View>
  );
}
