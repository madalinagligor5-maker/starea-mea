import React, { useState } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, SafeAreaView, Alert } from 'react-native';
import { useAppStore } from '../../store/useAppStore';
import { Heart, Sparkles, AlertTriangle, BookOpen, Smile } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';

const WELL_TAGS = ['Plimbare 🚶', 'Focus 🧘', 'Pauză utilă ☕', 'Somn bun 😴', 'Hidratare 💧'];
const BLOCK_TAGS = ['Zgomot 🔊', 'Oboseală 🥱', 'Paralizie/ADHD 🌀', 'Task prea mare 🧗', 'Frică/RSD 💔'];

const GUIDES = [
  {
    title: 'Cum încep când corpul zice NU? 🌀',
    description: 'Regula celor 2 minute & Micro-starts:',
    steps: [
      'Alege cea mai mică acțiune posibilă (ex. deschide fișierul, pune încălțămintea).',
      'Spune-ți: "Voi face asta doar 2 minute, apoi am voie să mă opresc dacă încă simt rezistență."',
      'De cele mai multe ori, începerea este singurul obstacol greu.'
    ]
  },
  {
    title: 'Gestionare Rejection Sensitivity (RSD) 💔',
    description: 'Separă faptele reale de poveștile scrise de frică:',
    steps: [
      'Identifică gândul: "Toată lumea mă judecă sau este supărată pe mine."',
      'Scrie pe foaie FAPTELE: ce s-a întâmplat exact (ex: un e-mail primit mai târziu).',
      'Validează-ți durerea, dar refuză să iei decizii majore cât timp emoția este la intensitate maximă.'
    ]
  },
  {
    title: 'Mintea Înțeleaptă (Wise Mind) 🧘',
    description: 'Echilibrul dintre mintea logică și cea emoțională:',
    steps: [
      'Mintea Emoțională: Simte furie, frică, impulsivitate.',
      'Mintea Logică: Vede doar cifre, fapte reci, fără empatie.',
      'Mintea Înțeleaptă: Punctul de întâlnire unde recunoști emoția, dar acționezi conform valorilor tale pe termen lung.'
    ]
  }
];

export default function JournalScreen() {
  const { addJournalEntry } = useAppStore();
  const [wentWellText, setWentWellText] = useState('');
  const [selectedWellTags, setSelectedWellTags] = useState<string[]>([]);
  const [selectedBlockTags, setSelectedBlockTags] = useState<string[]>([]);
  const [activeGuideIndex, setActiveGuideIndex] = useState<number>(0);

  function handleToggleWellTag(tag: string) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedWellTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  function handleToggleBlockTag(tag: string) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedBlockTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  function handleSaveJournal() {
    if (!wentWellText.trim() && selectedWellTags.length === 0 && selectedBlockTags.length === 0) {
      Alert.alert('Jurnal gol', 'Adaugă o notă sau selectează câteva etichete înainte de salvare.');
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const todayKey = new Date().toISOString().split('T')[0];
    
    addJournalEntry({
      date: todayKey,
      wentWell: wentWellText.trim() || `Am selectat activități: ${selectedWellTags.join(', ')}`,
      blockers: selectedBlockTags,
      gratitudeNote: 'Salvat cu succes'
    });

    setWentWellText('');
    setSelectedWellTags([]);
    setSelectedBlockTags([]);

    Alert.alert('Salvat! 🎉', 'Jurnalul tău de reflecție blândă a fost înregistrat offline.');
  }

  return (
    <SafeAreaView className="flex-1 bg-[#FAF8F5]">
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 40 }}>
        
        <Text className="text-xl font-bold text-[#2D312E] mb-4">Reflecție rapidă & SOS</Text>

        {/* 30-Second Journal Entry */}
        <View className="bg-white border border-stone-100 rounded-3xl p-5 shadow-sm mb-6">
          <View className="flex-row items-center gap-2 mb-3">
            <Smile size={18} color="#4A7C59" />
            <Text className="text-sm font-bold text-[#2D312E]">Reflecție de 30 secunde</Text>
          </View>

          <Text className="text-xs text-stone-600 mb-1.5">Ce a mers bine azi?</Text>
          <View className="flex-row flex-wrap gap-1.5 mb-3">
            {WELL_TAGS.map((tag) => {
              const isSelected = selectedWellTags.includes(tag);
              return (
                <TouchableOpacity
                  key={tag}
                  onPress={() => handleToggleWellTag(tag)}
                  className={`py-1.5 px-3 rounded-full border ${
                    isSelected ? 'bg-emerald-50 border-emerald-500' : 'bg-stone-50 border-stone-200'
                  }`}
                >
                  <Text className={`text-[10px] font-medium ${isSelected ? 'text-[#4A7C59]' : 'text-stone-600'}`}>
                    {tag}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text className="text-xs text-stone-600 mb-1.5">Ce te-a blocat sau îngreunat?</Text>
          <View className="flex-row flex-wrap gap-1.5 mb-4">
            {BLOCK_TAGS.map((tag) => {
              const isSelected = selectedBlockTags.includes(tag);
              return (
                <TouchableOpacity
                  key={tag}
                  onPress={() => handleToggleBlockTag(tag)}
                  className={`py-1.5 px-3 rounded-full border ${
                    isSelected ? 'bg-orange-50 border-orange-500' : 'bg-stone-50 border-stone-200'
                  }`}
                >
                  <Text className={`text-[10px] font-medium ${isSelected ? 'text-orange-700' : 'text-stone-600'}`}>
                    {tag}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TextInput
            placeholder="Adaugă alte gânduri sau succese mărunte..."
            value={wentWellText}
            onChangeText={setWentWellText}
            multiline
            numberOfLines={3}
            className="bg-stone-50 border border-stone-200 rounded-xl p-3 text-xs text-[#2D312E] mb-4 text-left"
            style={{ textAlignVertical: 'top' }}
          />

          <TouchableOpacity onPress={handleSaveJournal} className="bg-[#4A7C59] py-2.5 rounded-xl items-center">
            <Text className="text-xs font-bold text-white">Salvează în siguranță</Text>
          </TouchableOpacity>
        </View>

        {/* SOS Swipeable/Selectable Mini Guides */}
        <View className="mb-6">
          <View className="flex-row items-center justify-between mb-3">
            <View className="flex-row items-center gap-2">
              <BookOpen size={18} color="#D97736" />
              <Text className="text-sm font-bold text-[#2D312E]">Mini-Ghiduri SOS de 2 minute</Text>
            </View>
          </View>

          {/* Guide switcher tab */}
          <View className="flex-row bg-stone-100 rounded-xl p-1 mb-4">
            {GUIDES.map((g, idx) => (
              <TouchableOpacity
                key={g.title}
                onPress={() => setActiveGuideIndex(idx)}
                className={`flex-1 py-1.5 rounded-lg items-center ${
                  activeGuideIndex === idx ? 'bg-white shadow-sm' : ''
                }`}
              >
                <Text className="text-[9px] font-bold text-[#2D312E] text-center" numberOfLines={1}>
                  Ghid {idx + 1}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Selected Guide Details */}
          <View className="bg-white border border-stone-100 rounded-3xl p-5 shadow-sm">
            <Text className="text-sm font-bold text-stone-800 mb-1">
              {GUIDES[activeGuideIndex].title}
            </Text>
            <Text className="text-[11px] font-medium text-[#D97736] mb-3">
              {GUIDES[activeGuideIndex].description}
            </Text>
            <View className="space-y-2">
              {GUIDES[activeGuideIndex].steps.map((step, sIdx) => (
                <View key={sIdx} className="flex-row">
                  <Text className="text-xs font-bold text-[#4A7C59] mr-1.5">{sIdx + 1}.</Text>
                  <Text className="text-xs text-stone-700 flex-1 leading-relaxed">{step}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}
