import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import { ShieldAlert, Battery, Award, Heart, HelpCircle } from 'lucide-react-native';
import { useAppStore } from '../../store/useAppStore';
import { SOSModal } from '../../components/SOSModal';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';

export default function DashboardScreen() {
  const { tasks, checkIns, addCheckIn, toggleTask } = useAppStore();
  const [sosVisible, setSosVisible] = useState(false);

  // Get current date string YYYY-MM-DD
  const todayKey = new Date().toISOString().split('T')[0];
  const todayCheckIn = checkIns.find((c) => c.date === todayKey);

  // Filter top anchor tasks (not completed)
  const anchorTasks = tasks.filter((t) => t.isAnchorTask && !t.isCompleted).slice(0, 3);

  function handleCheckIn(type: 'energy' | 'focus' | 'mood', value: any) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const existing = todayCheckIn || {
      date: todayKey,
      energy: 'medium',
      focus: 'ok',
      mood: 'neutral',
    };
    addCheckIn({
      ...existing,
      [type]: value,
    });
  }

  function handleStartTask(taskTitle: string) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    // Navigate to focus tab with parameters or simply navigate
    router.push({
      pathname: '/(tabs)/focus',
      params: { activeTaskName: taskTitle }
    });
  }

  return (
    <SafeAreaView className="flex-1 bg-[#FAF8F5]">
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 40 }}>
        
        {/* Header Greeting */}
        <View className="flex-row items-center justify-between mb-5">
          <View>
            <Text className="text-sm font-medium text-[#6C726D]">Salut blând 👋</Text>
            <Text className="text-xl font-bold text-[#2D312E]">Să luăm lucrurile pas cu pas.</Text>
          </View>
        </View>

        {/* SOS Panel - Sunt Copleșit */}
        <TouchableOpacity
          onPress={() => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            setSosVisible(true);
          }}
          className="bg-orange-50 border border-orange-200/50 rounded-3xl p-5 mb-6 flex-row items-center justify-between shadow-sm"
        >
          <View className="flex-1 pr-3">
            <Text className="text-base font-bold text-orange-800">Sunt copleșit(ă) 🌀</Text>
            <Text className="text-xs text-orange-700/80 mt-1">
              Oprește zgomotul mental. Apasă aici pentru respirație ghidată și sunet calmant instant.
            </Text>
          </View>
          <View className="h-12 w-12 rounded-full bg-[#D97736] items-center justify-center">
            <ShieldAlert size={22} color="#FFFFFF" />
          </View>
        </TouchableOpacity>

        {/* Daily Check-In */}
        <View className="bg-white rounded-3xl p-5 border border-stone-100 shadow-sm mb-6">
          <Text className="text-sm font-bold text-[#2D312E] mb-3">Cum te simți acum?</Text>
          
          {/* Energy selector */}
          <Text className="text-xs text-[#6C726D] mb-1.5 font-medium">Baterie Energie:</Text>
          <View className="flex-row gap-2 mb-3">
            {(['low', 'medium', 'high'] as const).map((lvl) => {
              const label = lvl === 'low' ? 'Low 🔋' : lvl === 'medium' ? 'Medium 🔋🔋' : 'High 🔋🔋🔋';
              const isSelected = todayCheckIn?.energy === lvl;
              return (
                <TouchableOpacity
                  key={lvl}
                  onPress={() => handleCheckIn('energy', lvl)}
                  className={`flex-1 py-2 px-1 rounded-xl border items-center ${
                    isSelected ? 'bg-emerald-50 border-emerald-500' : 'bg-stone-50 border-stone-200'
                  }`}
                >
                  <Text className={`text-[11px] font-semibold ${isSelected ? 'text-[#4A7C59]' : 'text-stone-600'}`}>{label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Focus Selector */}
          <Text className="text-xs text-[#6C726D] mb-1.5 font-medium">Focus Mental:</Text>
          <View className="flex-row gap-2 mb-3">
            {(['scattered', 'ok', 'in_flow'] as const).map((lvl) => {
              const label = lvl === 'scattered' ? 'Împrăștiat 🌀' : lvl === 'ok' ? 'Ok 🧘' : 'În flux ⚡';
              const isSelected = todayCheckIn?.focus === lvl;
              return (
                <TouchableOpacity
                  key={lvl}
                  onPress={() => handleCheckIn('focus', lvl)}
                  className={`flex-1 py-2 px-1 rounded-xl border items-center ${
                    isSelected ? 'bg-emerald-50 border-emerald-500' : 'bg-stone-50 border-stone-200'
                  }`}
                >
                  <Text className={`text-[11px] font-semibold ${isSelected ? 'text-[#4A7C59]' : 'text-stone-600'}`}>{label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Anchor Tasks (What do I do now?) */}
        <View className="mb-6">
          <Text className="text-sm font-bold text-[#2D312E] mb-3">Ce fac acum? (Ancore de Focus)</Text>
          {anchorTasks.length === 0 ? (
            <View className="bg-white border border-stone-100 rounded-3xl p-5 items-center justify-center shadow-sm">
              <HelpCircle size={24} color="#6C726D" />
              <Text className="text-xs text-[#6C726D] text-center mt-2">
                Niciun task setat ca ancoră prioritară. Mergi în tab-ul de task-uri pentru a adăuga unul.
              </Text>
            </View>
          ) : (
            <View className="space-y-3">
              {anchorTasks.map((t) => (
                <View key={t.id} className="bg-white border border-stone-100 rounded-2xl p-4 shadow-sm flex-row items-center justify-between">
                  <View className="flex-1 pr-3">
                    <Text className="text-xs font-semibold text-emerald-700 bg-emerald-50 self-start px-2 py-0.5 rounded-full mb-1">
                      {t.energyRequired === 'low' ? '🔋 Low Energy' : t.energyRequired === 'medium' ? '🔋🔋 Medium' : '🔋🔋🔋 High'}
                    </Text>
                    <Text className="text-sm font-bold text-[#2D312E]">{t.title}</Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleStartTask(t.title)}
                    className="bg-[#4A7C59] px-4 py-2 rounded-xl"
                  >
                    <Text className="text-xs font-bold text-white">Începe</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Support & Validation Banner */}
        <View className="bg-emerald-50/50 border border-emerald-100 rounded-3xl p-5 items-center flex-row gap-3">
          <Heart size={20} color="#4A7C59" />
          <Text className="text-xs text-[#4A7C59] font-medium flex-1">
            Fără rușine, fără termene limită agresive. Ai făcut pași buni astăzi, exact în ritmul tău.
          </Text>
        </View>

      </ScrollView>

      {/* SOS Decompression Modal */}
      <SOSModal visible={sosVisible} onClose={() => setSosVisible(false)} />
    </SafeAreaView>
  );
}
