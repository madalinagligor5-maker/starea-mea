import React from 'react';
import { View, Text, Modal, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import { X, Heart, Wind, Zap } from 'lucide-react-native';
import { BreathGuider } from './BreathGuider';
import { AmbientSounds } from './AmbientSounds';

interface SOSModalProps {
  visible: boolean;
  onClose: () => void;
}

export function SOSModal({ visible, onClose }: SOSModalProps) {
  return (
    <Modal
      animationType="slide"
      transparent={false}
      visible={visible}
      onRequestClose={onClose}
    >
      <SafeAreaView className="flex-1 bg-[#FAF8F5] dark:bg-stone-950">
        <View className="flex-row items-center justify-between px-6 py-4 border-b border-stone-200/50 dark:border-stone-800">
          <View className="flex-row items-center gap-2">
            <Heart size={20} color="#C05C54" />
            <Text className="text-lg font-bold text-[#2D312E] dark:text-stone-200">
              Spațiu de Calmare Urgentă
            </Text>
          </View>
          <TouchableOpacity onPress={onClose} className="p-2 rounded-full bg-stone-100 dark:bg-stone-800">
            <X size={20} color="#6C726D" />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={{ padding: 24 }} className="flex-1">
          {/* Breathing Section */}
          <View className="bg-white p-6 rounded-3xl border border-stone-100 shadow-sm mb-6 dark:bg-stone-900 dark:border-stone-800">
            <View className="flex-row items-center gap-2 mb-2">
              <Wind size={18} color="#4A7C59" />
              <Text className="text-base font-bold text-[#2D312E] dark:text-stone-200">
                1. Respirație Reglată
              </Text>
            </View>
            <BreathGuider />
          </View>

          {/* Sound section */}
          <View className="mb-6">
            <AmbientSounds />
          </View>

          {/* Physical Decompression Guidance */}
          <View className="bg-white p-6 rounded-3xl border border-stone-100 shadow-sm dark:bg-stone-900 dark:border-stone-800">
            <View className="flex-row items-center gap-2 mb-3">
              <Zap size={18} color="#D97736" />
              <Text className="text-base font-bold text-[#2D312E] dark:text-stone-200">
                2. Resetare Fizică Instantă
              </Text>
            </View>

            <View className="space-y-4">
              <View className="border-l-2 border-[#D97736] pl-3 py-1">
                <Text className="text-sm font-bold text-stone-800 dark:text-stone-200">
                  Reflexul de Scufundare (Mammalian Diving Reflex)
                </Text>
                <Text className="text-xs text-[#6C726D] mt-1">
                  Mergi la baie și stropește-ți fața cu apă foarte rece timp de 15 secunde. Acesta reduce instantaneu ritmul cardiac și oprește atacurile de panică sau copleșirea emoțională.
                </Text>
              </View>

              <View className="border-l-2 border-[#4A7C59] pl-3 py-1">
                <Text className="text-sm font-bold text-stone-800 dark:text-stone-200">
                  Scuturarea Corpului
                </Text>
                <Text className="text-xs text-[#6C726D] mt-1">
                  Ridică-te în picioare și scutură-ți brațele, picioarele și umerii timp de 30 de secunde ca și cum ai vrea să scapi de tensiune.
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}
