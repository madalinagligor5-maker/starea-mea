import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DailyCheckIn, Task, SubTask, JournalEntry, Routine, EnergyLevel, FocusLevel, MoodLevel } from '../types';

interface AppState {
  checkIns: DailyCheckIn[];
  tasks: Task[];
  journalEntries: JournalEntry[];
  completedRoutineSteps: Record<string, string[]>; // dateKey -> array of completed step IDs/titles
  
  // Actions
  addCheckIn: (checkIn: Omit<DailyCheckIn, 'id' | 'timestamp'>) => void;
  addTask: (title: string, energy: EnergyLevel, isAnchor?: boolean) => void;
  toggleTask: (taskId: string) => void;
  deleteTask: (taskId: string) => void;
  postponeTask: (taskId: string) => void; // Guilt-free postpone (moves due date / resets)
  breakDownTask: (taskId: string) => void; // Combats paralysis by adding 3 micro sub-tasks
  toggleSubTask: (taskId: string, subTaskId: string) => void;
  
  toggleRoutineStep: (dateKey: string, routineId: string, stepTitle: string) => void;
  addJournalEntry: (entry: Omit<JournalEntry, 'id' | 'timestamp'>) => void;
}

const DEFAULT_ROUTINES: Routine[] = [
  {
    id: 'morning',
    title: 'Dimineață blândă',
    type: 'morning',
    steps: ['Bea un pahar de apă', 'Ia pastilele / Mănâncă ceva ușor', 'Îmbracă haine comode']
  },
  {
    id: 'reset',
    title: 'Reset de 5 min',
    type: 'reset',
    steps: ['Deschide geamul pentru aer curat', 'Respiră adânc de 3 ori', 'Pune un singur obiect rătăcit la locul lui']
  },
  {
    id: 'evening',
    title: 'Seară liniștită',
    type: 'evening',
    steps: ['Setează lumini calde/scăzute', 'Închide ecranele cu 30 min înainte de somn', 'Pregătește hainele pentru mâine']
  }
];

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      checkIns: [],
      tasks: [
        {
          id: '1',
          title: 'Bea apă și întinde-te 2 minute',
          energyRequired: 'low',
          isCompleted: false,
          isUrgent: false,
          isImportant: false,
          isAnchorTask: true,
          subtasks: [],
          createdAt: Date.now()
        },
        {
          id: '2',
          title: 'Organizează biroul (doar 3 obiecte)',
          energyRequired: 'medium',
          isCompleted: false,
          isUrgent: false,
          isImportant: false,
          isAnchorTask: false,
          subtasks: [],
          createdAt: Date.now()
        }
      ],
      journalEntries: [],
      completedRoutineSteps: {},

      addCheckIn: (checkIn) => {
        const newCheckIn: DailyCheckIn = {
          ...checkIn,
          id: Math.random().toString(36).substring(7),
          timestamp: Date.now()
        };
        set((state) => ({
          checkIns: [newCheckIn, ...state.checkIns.filter(c => c.date !== checkIn.date)]
        }));
      },

      addTask: (title, energy, isAnchor = false) => {
        const newTask: Task = {
          id: Math.random().toString(36).substring(7),
          title,
          energyRequired: energy,
          isCompleted: false,
          isUrgent: false,
          isImportant: false,
          isAnchorTask: isAnchor,
          subtasks: [],
          createdAt: Date.now()
        };
        set((state) => ({ tasks: [newTask, ...state.tasks] }));
      },

      toggleTask: (taskId) => {
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId
              ? { ...t, isCompleted: !t.isCompleted, completedAt: !t.isCompleted ? Date.now() : undefined }
              : t
          )
        }));
      },

      deleteTask: (taskId) => {
        set((state) => ({
          tasks: state.tasks.filter((t) => t.id !== taskId)
        }));
      },

      postponeTask: (taskId) => {
        // Guilt-free postponement moves it or just resets its timestamp/priority softly
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId
              ? { ...t, isAnchorTask: false, createdAt: Date.now() } // softly reset creation time, pull off anchor
              : t
          )
        }));
      },

      breakDownTask: (taskId) => {
        // Combats ADHD initiation paralysis by auto-generating 3 tiny 2-minute steps
        const task = get().tasks.find(t => t.id === taskId);
        if (!task) return;

        const subtasks: SubTask[] = [
          { id: 'sub-1', title: 'Deschide aplicația/fișierul necesar (30s)', isCompleted: false },
          { id: 'sub-2', title: 'Fă doar primul pas mărunt (1 min)', isCompleted: false },
          { id: 'sub-3', title: 'Lucrează încă 30 de secunde (30s)', isCompleted: false }
        ];

        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId ? { ...t, subtasks } : t
          )
        }));
      },

      toggleSubTask: (taskId, subTaskId) => {
        set((state) => ({
          tasks: state.tasks.map((t) => {
            if (t.id === taskId) {
              const updatedSubtasks = t.subtasks.map((st) =>
                st.id === subTaskId ? { ...st, isCompleted: !st.isCompleted } : st
              );
              // Auto complete parent if all subtasks completed (soft suggestion)
              const allDone = updatedSubtasks.every(st => st.isCompleted);
              return {
                ...t,
                subtasks: updatedSubtasks,
                isCompleted: allDone ? true : t.isCompleted,
                completedAt: allDone ? Date.now() : t.completedAt
              };
            }
            return t;
          })
        }));
      },

      toggleRoutineStep: (dateKey, routineId, stepTitle) => {
        const key = `${dateKey}_${routineId}`;
        set((state) => {
          const current = state.completedRoutineSteps[key] || [];
          const updated = current.includes(stepTitle)
            ? current.filter((s) => s !== stepTitle)
            : [...current, stepTitle];
          return {
            completedRoutineSteps: {
              ...state.completedRoutineSteps,
              [key]: updated
            }
          };
        });
      },

      addJournalEntry: (entry) => {
        const newEntry: JournalEntry = {
          ...entry,
          id: Math.random().toString(36).substring(7),
          timestamp: Date.now()
        };
        set((state) => ({
          journalEntries: [newEntry, ...state.journalEntries]
        }));
      }
    }),
    {
      name: 'neurocalm-storage',
      storage: createJSONStorage(() => AsyncStorage)
    }
  )
);
