export type EnergyLevel = 'low' | 'medium' | 'high';
export type FocusLevel = 'scattered' | 'ok' | 'in_flow';
export type MoodLevel = 'overwhelmed' | 'neutral' | 'good';

export interface DailyCheckIn {
  id: string;
  date: string; // YYYY-MM-DD
  energy: EnergyLevel;
  focus: FocusLevel;
  mood: MoodLevel;
  timestamp: number;
}

export interface SubTask {
  id: string;
  title: string;
  isCompleted: boolean;
}

export interface Task {
  id: string;
  title: string;
  energyRequired: EnergyLevel;
  isCompleted: boolean;
  isUrgent: boolean;
  isImportant: boolean;
  isAnchorTask: boolean; // Shows on Dashboard at "What do I do now?"
  subtasks: SubTask[];
  category?: 'work' | 'personal' | 'routine';
  createdAt: number;
  completedAt?: number;
}

export interface Routine {
  id: string;
  title: string;
  type: 'morning' | 'evening' | 'reset' | 'work';
  steps: string[];
}

export interface JournalEntry {
  id: string;
  date: string;
  wentWell: string;
  blockers: string[];
  gratitudeNote?: string;
  timestamp: number;
}
