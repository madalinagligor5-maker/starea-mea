import React, { useState } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, SafeAreaView } from 'react-native';
import { useAppStore } from '../../store/useAppStore';
import { EnergyLevel } from '../../types';
import { Sparkles, CalendarDays, CheckCircle2, Circle, AlertCircle, Plus, Trash2 } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';

export default function TasksScreen() {
  const {
    tasks,
    addTask,
    toggleTask,
    deleteTask,
    postponeTask,
    breakDownTask,
    toggleSubTask,
    completedRoutineSteps,
    toggleRoutineStep
  } = useAppStore();

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskEnergy, setNewTaskEnergy] = useState<EnergyLevel>('medium');
  const [filterEnergy, setFilterEnergy] = useState<EnergyLevel | 'all'>('all');
  
  // Date tracking for routines
  const todayKey = new Date().toISOString().split('T')[0];

  function handleAddTask() {
    if (!newTaskTitle.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    // Add as anchor task by default so it shows on Dashboard
    addTask(newTaskTitle.trim(), newTaskEnergy, true);
    setNewTaskTitle('');
  }

  function handleToggle(id: string) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    toggleTask(id);
  }

  function handleBreakDown(id: string) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    breakDownTask(id);
  }

  function handlePostpone(id: string) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    postponeTask(id);
  }

  const filteredTasks = tasks.filter((t) => {
    if (filterEnergy === 'all') return true;
    return t.energyRequired === filterEnergy;
  });

  const routines = [
    {
      id: 'morning',
      title: 'Dimineață blândă 🌅',
      steps: ['Bea un pahar de apă', 'Ia pastilele / Mănâncă ceva ușor', 'Îmbracă haine comode']
    },
    {
      id: 'reset',
      title: 'Reset de 5 min 🍃',
      steps: ['Deschide geamul pentru aer curat', 'Respiră adânc de 3 ori', 'Pune un singur obiect la loc']
    },
    {
      id: 'evening',
      title: 'Seară liniștită 🌃',
      steps: ['Setează lumini calde', 'Închide ecranele cu 30 min înainte de somn', 'Pregătește hainele de mâine']
    }
  ];

  return (
    <SafeAreaView className="flex-1 bg-[#FAF8F5]">
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 40 }}>
        
        {/* Title */}
        <Text className="text-xl font-bold text-[#2D312E] mb-4">Task-uri & Rutine blânde</Text>

        {/* Task Creator Card */}
        <View className="bg-white p-5 border border-stone-100 rounded-3xl shadow-sm mb-6">
          <Text className="text-xs font-semibold text-stone-600 mb-2">Adaugă un nou task:</Text>
          <View className="flex-row items-center border border-stone-200 rounded-xl px-3 bg-stone-50 mb-3">
            <TextInput
              placeholder="Ex: Sună la programare..."
              value={newTaskTitle}
              onChangeText={setNewTaskTitle}
              className="flex-1 py-2 text-sm text-[#2D312E]"
            />
            <TouchableOpacity onPress={handleAddTask} className="p-1 rounded-lg bg-[#4A7C59]">
              <Plus size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          
          <Text className="text-xs font-semibold text-stone-600 mb-1.5">De câtă energie ai nevoie?</Text>
          <View className="flex-row gap-2">
            {(['low', 'medium', 'high'] as const).map((lvl) => {
              const isSelected = newTaskEnergy === lvl;
              return (
                <TouchableOpacity
                  key={lvl}
                  onPress={() => setNewTaskEnergy(lvl)}
                  className={`flex-1 py-1.5 rounded-lg border items-center ${
                    isSelected ? 'bg-emerald-50 border-emerald-500' : 'bg-stone-50 border-stone-200'
                  }`}
                >
                  <Text className={`text-[10px] font-bold ${isSelected ? 'text-[#4A7C59]' : 'text-stone-600'}`}>
                    {lvl === 'low' ? 'Low 🔋' : lvl === 'medium' ? 'Mediu 🔋🔋' : 'High 🔋🔋🔋'}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Energy Filter Bar */}
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-xs font-bold text-stone-700">Filtrează după baterie:</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row mb-5">
          {([
            { id: 'all', label: 'Toate 🌟' },
            { id: 'low', label: 'Low 🔋' },
            { id: 'medium', label: 'Mediu 🔋🔋' },
            { id: 'high', label: 'High 🔋🔋🔋' }
          ] as const).map((opt) => {
            const isSelected = filterEnergy === opt.id;
            return (
              <TouchableOpacity
                key={opt.id}
                onPress={() => setFilterEnergy(opt.id)}
                className={`py-2 px-4 rounded-full border mr-2 ${
                  isSelected ? 'bg-[#4A7C59] border-[#4A7C59]' : 'bg-white border-stone-200'
                }`}
              >
                <Text className={`text-xs font-medium ${isSelected ? 'text-white' : 'text-stone-600'}`}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Task List */}
        <View className="mb-6">
          {filteredTasks.length === 0 ? (
            <Text className="text-xs text-[#6C726D] text-center my-4">Niciun task activ în această categorie.</Text>
          ) : (
            <View className="space-y-3">
              {filteredTasks.map((t) => (
                <View
                  key={t.id}
                  className={`bg-white border border-stone-100 rounded-2xl p-4 shadow-sm ${
                    t.isCompleted ? 'opacity-60' : ''
                  }`}
                >
                  <View className="flex-row items-center justify-between">
                    <TouchableOpacity onPress={() => handleToggle(t.id)} className="flex-row items-center flex-1 mr-3">
                      {t.isCompleted ? (
                        <CheckCircle2 size={18} color="#4A7C59" className="mr-2.5" />
                      ) : (
                        <Circle size={18} color="#6C726D" className="mr-2.5" />
                      )}
                      <Text className={`text-sm flex-1 font-bold ${t.isCompleted ? 'line-through text-stone-500' : 'text-[#2D312E]'}`}>
                        {t.title}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => deleteTask(t.id)} className="p-1">
                      <Trash2 size={14} color="#C05C54" />
                    </TouchableOpacity>
                  </View>

                  {/* Micro subtasks if any */}
                  {t.subtasks.length > 0 && (
                    <View className="bg-stone-50 p-2.5 rounded-xl mt-3 space-y-2">
                      {t.subtasks.map((st) => (
                        <TouchableOpacity
                          key={st.id}
                          onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            toggleSubTask(t.id, st.id);
                          }}
                          className="flex-row items-center"
                        >
                          {st.isCompleted ? (
                            <CheckCircle2 size={14} color="#4A7C59" className="mr-2" />
                          ) : (
                            <Circle size={14} color="#6C726D" className="mr-2" />
                          )}
                          <Text className={`text-xs ${st.isCompleted ? 'line-through text-stone-400' : 'text-stone-700'}`}>
                            {st.title}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}

                  {/* Actions to combat ADHD Paralysis */}
                  {!t.isCompleted && (
                    <View className="flex-row gap-2 mt-3 pt-3 border-t border-stone-100">
                      {t.subtasks.length === 0 && (
                        <TouchableOpacity
                          onPress={() => handleBreakDown(t.id)}
                          className="flex-row items-center bg-stone-100 py-1.5 px-3 rounded-lg flex-1 justify-center"
                        >
                          <Sparkles size={12} color="#4A7C59" className="mr-1" />
                          <Text className="text-[10px] font-bold text-[#4A7C59]">Sparge task-ul (2 min)</Text>
                        </TouchableOpacity>
                      )}
                      <TouchableOpacity
                        onPress={() => handlePostpone(t.id)}
                        className="flex-row items-center bg-stone-100 py-1.5 px-3 rounded-lg flex-1 justify-center"
                      >
                        <CalendarDays size={12} color="#D97736" className="mr-1" />
                        <Text className="text-[10px] font-bold text-[#D97736]">Amână fără vină</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Routines Section */}
        <View className="mt-2">
          <Text className="text-sm font-bold text-[#2D312E] mb-3">Rutine Zilnice Predefinite</Text>
          <View className="space-y-4">
            {routines.map((r) => {
              const key = `${todayKey}_${r.id}`;
              const doneSteps = completedRoutineSteps[key] || [];

              return (
                <View key={r.id} className="bg-white border border-stone-100 rounded-3xl p-5 shadow-sm">
                  <Text className="text-sm font-bold text-[#2D312E] mb-2">{r.title}</Text>
                  <View className="space-y-2">
                    {r.steps.map((step) => {
                      const isStepDone = doneSteps.includes(step);
                      return (
                        <TouchableOpacity
                          key={step}
                          onPress={() => {
                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                            toggleRoutineStep(todayKey, r.id, step);
                          }}
                          className="flex-row items-center"
                        >
                          {isStepDone ? (
                            <CheckCircle2 size={16} color="#4A7C59" className="mr-2" />
                          ) : (
                            <Circle size={16} color="#6C726D" className="mr-2" />
                          )}
                          <Text className={`text-xs ${isStepDone ? 'line-through text-stone-400 font-medium' : 'text-stone-700'}`}>
                            {step}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              );
            })}
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}
