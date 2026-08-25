import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Animated, Easing } from 'react-native';

export function BreathGuider() {
  const scaleValue = useRef(new Animated.Value(1)).current;
  const [phase, setPhase] = useState<'Inspiră' | 'Menține' | 'Expiră'>('Inspiră');

  useEffect(() => {
    let isMounted = true;

    function runBreathingLoop() {
      if (!isMounted) return;
      
      // 1. Inhale (4s)
      setPhase('Inspiră');
      Animated.timing(scaleValue, {
        toValue: 2.0,
        duration: 4000,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (!finished || !isMounted) return;

        // 2. Hold (4s)
        setPhase('Menține');
        setTimeout(() => {
          if (!isMounted) return;

          // 3. Exhale (4s)
          setPhase('Expiră');
          Animated.timing(scaleValue, {
            toValue: 1.0,
            duration: 4000,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }).start(({ finished }) => {
            if (finished && isMounted) {
              runBreathingLoop();
            }
          });
        }, 4000);
      });
    }

    runBreathingLoop();

    return () => {
      isMounted = false;
      scaleValue.stopAnimation();
    };
  }, [scaleValue]);

  return (
    <View className="items-center justify-center py-8">
      <View className="h-48 w-48 items-center justify-center">
        <Animated.View
          style={{
            transform: [{ scale: scaleValue }],
          }}
          className="absolute h-24 w-24 rounded-full bg-emerald-100 opacity-60 dark:bg-emerald-950"
        />
        <View className="h-20 w-20 items-center justify-center rounded-full bg-emerald-500 shadow-lg">
          <Text className="text-center font-bold text-white text-sm">{phase}</Text>
        </View>
      </View>
      <Text className="mt-4 text-center text-emerald-800 text-xs dark:text-emerald-300">
        Urmărește ritmul cercului pentru a-ți calma sistemul nervos.
      </Text>
    </View>
  );
}
