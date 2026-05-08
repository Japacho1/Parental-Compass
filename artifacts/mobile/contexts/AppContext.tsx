import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { scheduleVaccineNotifications } from "@/utils/notifications";

export interface BabyProfile {
  id: string;
  name: string;
  birthDate: string;
  gender: "male" | "female" | "unknown";
  photoUri?: string;
  weightRecords: { date: string; weight: number; unit: "kg" | "lbs" }[];
  heightRecords: { date: string; height: number; unit: "cm" | "in" }[];
  vaccineRecords: VaccineRecord[];
  feedingRecords: FeedingRecord[];
  sleepRecords: SleepRecord[];
  milestones: MilestoneRecord[];
  medicalNotes: string[];
}

export interface VaccineRecord {
  id: string;
  name: string;
  doseNumber: number;
  scheduledDate: string;
  givenDate?: string;
  status: "upcoming" | "completed" | "missed" | "postponed";
  facility?: string;
  notes?: string;
  nextDoseDate?: string;
}

export interface FeedingRecord {
  id: string;
  date: string;
  type: "breast" | "formula" | "solid" | "water";
  amount?: number;
  unit?: "ml" | "oz";
  durationMinutes?: number;
  notes?: string;
}

export interface SleepRecord {
  id: string;
  startTime: string;
  endTime?: string;
  durationMinutes?: number;
  notes?: string;
}

export interface MilestoneRecord {
  id: string;
  title: string;
  date: string;
  category: "motor" | "social" | "cognitive" | "language" | "other";
  notes?: string;
  photoUri?: string;
}

export interface PregnancyProfile {
  id: string;
  lmpDate: string;
  dueDate: string;
  isActive: boolean;
  notes?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  mode: "guest" | "user";
  email?: string;
}

interface AppState {
  user: UserProfile | null;
  babies: BabyProfile[];
  pregnancies: PregnancyProfile[];
  isLoading: boolean;
  emergencyContacts: EmergencyContact[];
}

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
}

interface AppContextType extends AppState {
  setUser: (user: UserProfile | null) => Promise<void>;
  addBaby: (baby: BabyProfile) => Promise<void>;
  updateBaby: (id: string, updates: Partial<BabyProfile>) => Promise<void>;
  deleteBaby: (id: string) => Promise<void>;
  addPregnancy: (pregnancy: PregnancyProfile) => Promise<void>;
  updatePregnancy: (id: string, updates: Partial<PregnancyProfile>) => Promise<void>;
  addEmergencyContact: (contact: EmergencyContact) => Promise<void>;
  deleteEmergencyContact: (id: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AppContext = createContext<AppContextType | null>(null);

const STORAGE_KEYS = {
  USER: "motherkeya:user",
  BABIES: "motherkeya:babies",
  PREGNANCIES: "motherkeya:pregnancies",
  EMERGENCY_CONTACTS: "motherkeya:emergencyContacts",
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>({
    user: null,
    babies: [],
    pregnancies: [],
    isLoading: true,
    emergencyContacts: [],
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [userStr, babiesStr, pregnanciesStr, contactsStr] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.USER),
        AsyncStorage.getItem(STORAGE_KEYS.BABIES),
        AsyncStorage.getItem(STORAGE_KEYS.PREGNANCIES),
        AsyncStorage.getItem(STORAGE_KEYS.EMERGENCY_CONTACTS),
      ]);
      setState({
        user: userStr ? JSON.parse(userStr) : null,
        babies: babiesStr ? JSON.parse(babiesStr) : [],
        pregnancies: pregnanciesStr ? JSON.parse(pregnanciesStr) : [],
        emergencyContacts: contactsStr ? JSON.parse(contactsStr) : [],
        isLoading: false,
      });
    } catch {
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  };

  const setUser = async (user: UserProfile | null) => {
    await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    setState((prev) => ({ ...prev, user }));
  };

  const addBaby = async (baby: BabyProfile) => {
    const updated = [...state.babies, baby];
    await AsyncStorage.setItem(STORAGE_KEYS.BABIES, JSON.stringify(updated));
    setState((prev) => ({ ...prev, babies: updated }));
    scheduleVaccineNotifications(updated).catch(() => {});
  };

  const updateBaby = async (id: string, updates: Partial<BabyProfile>) => {
    const updated = state.babies.map((b) => (b.id === id ? { ...b, ...updates } : b));
    await AsyncStorage.setItem(STORAGE_KEYS.BABIES, JSON.stringify(updated));
    setState((prev) => ({ ...prev, babies: updated }));
    scheduleVaccineNotifications(updated).catch(() => {});
  };

  const deleteBaby = async (id: string) => {
    const updated = state.babies.filter((b) => b.id !== id);
    await AsyncStorage.setItem(STORAGE_KEYS.BABIES, JSON.stringify(updated));
    setState((prev) => ({ ...prev, babies: updated }));
  };

  const addPregnancy = async (pregnancy: PregnancyProfile) => {
    const updated = [...state.pregnancies, pregnancy];
    await AsyncStorage.setItem(STORAGE_KEYS.PREGNANCIES, JSON.stringify(updated));
    setState((prev) => ({ ...prev, pregnancies: updated }));
  };

  const updatePregnancy = async (id: string, updates: Partial<PregnancyProfile>) => {
    const updated = state.pregnancies.map((p) => (p.id === id ? { ...p, ...updates } : p));
    await AsyncStorage.setItem(STORAGE_KEYS.PREGNANCIES, JSON.stringify(updated));
    setState((prev) => ({ ...prev, pregnancies: updated }));
  };

  const addEmergencyContact = async (contact: EmergencyContact) => {
    const updated = [...state.emergencyContacts, contact];
    await AsyncStorage.setItem(STORAGE_KEYS.EMERGENCY_CONTACTS, JSON.stringify(updated));
    setState((prev) => ({ ...prev, emergencyContacts: updated }));
  };

  const deleteEmergencyContact = async (id: string) => {
    const updated = state.emergencyContacts.filter((c) => c.id !== id);
    await AsyncStorage.setItem(STORAGE_KEYS.EMERGENCY_CONTACTS, JSON.stringify(updated));
    setState((prev) => ({ ...prev, emergencyContacts: updated }));
  };

  const logout = async () => {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.USER,
      STORAGE_KEYS.BABIES,
      STORAGE_KEYS.PREGNANCIES,
      STORAGE_KEYS.EMERGENCY_CONTACTS,
    ]);
    setState({
      user: null,
      babies: [],
      pregnancies: [],
      emergencyContacts: [],
      isLoading: false,
    });
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        setUser,
        addBaby,
        updateBaby,
        deleteBaby,
        addPregnancy,
        updatePregnancy,
        addEmergencyContact,
        deleteEmergencyContact,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}

export function calculateWeekFromLmp(lmpDate: string): number {
  const lmp = new Date(lmpDate);
  const today = new Date();
  const diffMs = today.getTime() - lmp.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  return Math.min(Math.max(Math.floor(diffDays / 7), 1), 42);
}

export function calculateDueDate(lmpDate: string): Date {
  const lmp = new Date(lmpDate);
  lmp.setDate(lmp.getDate() + 280);
  return lmp;
}

export function getDaysUntilDue(dueDate: string): number {
  const due = new Date(dueDate);
  const today = new Date();
  const diffMs = due.getTime() - today.getTime();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}
