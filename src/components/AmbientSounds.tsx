import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Audio } from 'expo-av';
import { Volume2, VolumeX, ShieldAlert } from 'lucide-react-native';

const SOUNDS = [
  { id: 'brown', name: '🎧 Brown Noise', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' }, // Placeholder Audio
  { id: 'rain', name: '🌧️ Ploaie Ușoară', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { id: 'cafe', name: '☕ Cafenea', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' }
];

export function AmbientSounds() {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [soundInstance, setSoundInstance] = useState<Audio.Sound | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function stopSound() {
    if (soundInstance) {
      try {
        await soundInstance.stopAsync();
        await soundInstance.unloadAsync();
      } catch (err) {
        console.warn('Error stopping sound:', err);
      }
      setSoundInstance(null);
    }
    setPlayingId(null);
  }

  async function togglePlay(id: string, url: string) {
    if (playingId === id) {
      await stopSound();
      return;
    }

    setIsLoading(true);
    await stopSound();

    try {
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: true,
      });

      const { sound } = await Audio.Sound.createAsync(
        { uri: url },
        { shouldPlay: true, isLooping: true, volume: 0.5 }
      );

      setSoundInstance(sound);
      setPlayingId(id);
    } catch (error) {
      console.warn('Failed to load audio', error);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    return () => {
      if (soundInstance) {
        soundInstance.unloadAsync();
      }
    };
  }, [soundInstance]);

  return (
    <View className="bg-stone-50 p-4 rounded-2xl border border-stone-200/60 dark:bg-stone-900 dark:border-stone-800">
      <Text className="text-sm font-semibold text-stone-800 dark:text-stone-200 mb-3">
        Fundal Sonor Focus
      </Text>
      <View className="flex-row flex-wrap gap-2">
        {SOUNDS.map((s) => {
          const isSelected = playingId === s.id;
          return (
            <TouchableOpacity
              key={s.id}
              disabled={isLoading}
              onPress={() => togglePlay(s.id, s.url)}
              className={`px-4 py-2.5 rounded-full flex-row items-center border ${
                isSelected
                  ? 'bg-emerald-50 border-emerald-500/30 dark:bg-emerald-950/30'
                  : 'bg-white border-stone-200 dark:bg-stone-800 dark:border-stone-700'
              }`}
            >
              <Text className={`text-xs mr-2 ${isSelected ? 'text-emerald-700 font-bold dark:text-emerald-300' : 'text-stone-700 dark:text-stone-300'}`}>
                {s.name}
              </Text>
              {isSelected ? (
                isLoading ? (
                  <ActivityIndicator size="small" color="#10b981" />
                ) : (
                  <Volume2 size={14} color="#10b981" />
                )
              ) : (
                <VolumeX size={14} color="#a8a29e" />
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
