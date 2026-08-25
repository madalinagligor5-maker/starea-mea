import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, ScrollView, SafeAreaView, Alert } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Play, Pause, RotateCcw, Volume2, Sparkles } from 'lucide-react-native';
import { AmbientSounds } from '../../components/AmbientSounds';
import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';

export default function FocusScreen() {
  const { activeTaskName } = useLocalSearchParams<{ activeTaskName?: string }>();
  const [timerMode, setTimerMode] = useState<'pomodoro' | 'free'>('pomodoro');
  const [duration, setDuration] = useState<number>(25 * 60); // 25 min default
  const [timeLeft, setTimeLeft] = useState<number>(25 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Synced from dashboard active task anchor selection
  const taskName = activeTaskName || 'Aplicația de Focus';

  useEffect(() => {
    if (timerMode === 'pomodoro') {
      setTimeLeft(duration);
    } else {
      setTimeLeft(0); // Stopwatch starts at 0
    }
    setIsRunning(false);
  }, [duration, timerMode]);

  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (timerMode === 'pomodoro') {
            if (prev <= 1) {
              handleFinishSession();
              return 0;
            }
            return prev - 1;
          } else {
            return prev + 1;
          }
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, timerMode]);

  async function handleFinishSession() {
    setIsRunning(false);
    if (timerRef.current) clearInterval(timerRef.current);
    
    // Play warm bell sound
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const { sound } = await Audio.Sound.createAsync(
        { uri: 'https://assets.mixkit.co/active_storage/sfx/2568/2568-84.wav' } // Simple bell ring sound
      );
      await sound.playAsync();
    } catch (e) {
      console.warn('Failed to play completion bell', e);
    }
    
    Alert.alert('Felicitări! 🎉', 'Ai finalizat sesiunea de focus cu succes. Ești grozav(ă)!');
  }

  function handleStartStop() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsRunning(!isRunning);
  }

  function handleReset() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsRunning(false);
    if (timerMode === 'pomodoro') {
      setTimeLeft(duration);
    } else {
      setTimeLeft(0);
    }
  }

  function formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  return (
    <SafeAreaView className="flex-1 bg-[#FAF8F5]">
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 40 }}>
        
        <Text className="text-xl font-bold text-[#2D312E] mb-4">Body-Doubling Virtual & Timer</Text>

        {/* Timer Mode Selector */}
        <View className="flex-row bg-white border border-stone-100 rounded-2xl p-1 mb-6 shadow-sm">
          <TouchableOpacity
            onPress={() => setTimerMode('pomodoro')}
            className={`flex-1 py-2 rounded-xl items-center ${
              timerMode === 'pomodoro' ? 'bg-[#4A7C59]' : 'bg-transparent'
            }`}
          >
            <Text className={`text-xs font-bold ${timerMode === 'pomodoro' ? 'text-white' : 'text-stone-600'}`}>
              Pomodoro Adaptat
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setTimerMode('free')}
            className={`flex-1 py-2 rounded-xl items-center ${
              timerMode === 'free' ? 'bg-[#4A7C59]' : 'bg-transparent'
            }`}
          >
            <Text className={`text-xs font-bold ${timerMode === 'free' ? 'text-white' : 'text-stone-600'}`}>
              Mod Liber (Stopwatch)
            </Text>
          </TouchableOpacity>
        </View>

        {/* Preset durations for Pomodoro */}
        {timerMode === 'pomodoro' && (
          <View className="flex-row gap-2 mb-6">
            {([15, 25, 45] as const).map((m) => {
              const isSelected = duration === m * 60;
              return (
                <TouchableOpacity
                  key={m}
                  onPress={() => setDuration(m * 60)}
                  className={`flex-1 py-2 rounded-xl border items-center ${
                    isSelected ? 'bg-emerald-50 border-emerald-500' : 'bg-white border-stone-200'
                  }`}
                >
                  <Text className={`text-xs font-bold ${isSelected ? 'text-[#4A7C59]' : 'text-stone-600'}`}>
                    {m} Min
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* Big Minimal Timer Display */}
        <View className="bg-white border border-stone-100 rounded-3xl p-6 shadow-sm items-center mb-6 py-10">
          
          {/* Breathing Body-Doubling message */}
          <View className="flex-row items-center gap-1.5 mb-5 bg-stone-50 px-3.5 py-1.5 rounded-full">
            <Sparkles size={12} color="#4A7C59" />
            <Text className="text-[10px] text-stone-700 font-bold text-center">
              Lucrăm împreună la: {taskName}
            </Text>
          </View>

          <Text className="text-5xl font-extrabold text-[#2D312E] tracking-wider mb-6 font-mono">
            {formatTime(timeLeft)}
          </Text>

          <View className="flex-row gap-4">
            <TouchableOpacity
              onPress={handleStartStop}
              className="bg-[#4A7C59] h-14 w-14 rounded-full items-center justify-center shadow"
            >
              {isRunning ? <Pause size={20} color="#FFFFFF" /> : <Play size={20} color="#FFFFFF" className="ml-1" />}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleReset}
              className="bg-stone-100 border border-stone-200 h-14 w-14 rounded-full items-center justify-center shadow-sm"
            >
              <RotateCcw size={20} color="#6C726D" />
            </TouchableOpacity>
          </View>

          <Text className="text-[11px] text-[#6C726D] text-center mt-6">
            "Suntem aici cu tine. Fă doar primul pas, fără presiune."
          </Text>
        </View>

        {/* Ambient Sound System */}
        <View className="mb-6">
          <AmbientSounds />
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}
