'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { BookedFlight, UserProfile, Flight } from '@/lib/types';
import type { LangCode } from '@/lib/translations';

interface PendingBooking {
  flight: Flight;
  bookingId?: string;
}

interface AppContextType {
  user: User | null;
  authLoading: boolean;
  userProfile: UserProfile;
  setUserProfile: (profile: UserProfile) => void;
  bookedFlights: BookedFlight[];
  addBookedFlight: (booked: BookedFlight) => void;
  updateSeat: (bookingId: string, seat: string) => void;
  pendingBooking: PendingBooking | null;
  setPendingBooking: (b: PendingBooking | null) => void;
  language: LangCode;
  setLanguage: (lang: LangCode) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<UserProfile>({
    email: '',
    name: '',
    walletBalance: 1500,
    points: 0,
  });
  const [bookedFlights, setBookedFlights] = useState<BookedFlight[]>([]);
  const [pendingBooking, setPendingBooking] = useState<PendingBooking | null>(null);
  const [language, setLanguageState] = useState<LangCode>('en');

  useEffect(() => {
    const saved = localStorage.getItem('skyzar_lang') as LangCode | null;
    if (saved) setLanguageState(saved);
  }, []);

  const setLanguage = (lang: LangCode) => {
    setLanguageState(lang);
    localStorage.setItem('skyzar_lang', lang);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        setUserProfile(prev => ({
          ...prev,
          email: firebaseUser.email ?? '',
          name: firebaseUser.displayName ?? firebaseUser.email?.split('@')[0] ?? '',
        }));
      }
      setAuthLoading(false);
    });
    return unsubscribe;
  }, []);

  const addBookedFlight = (booked: BookedFlight) => {
    setBookedFlights(prev => [...prev, booked]);
  };

  const updateSeat = (bookingId: string, seat: string) => {
    setBookedFlights(prev =>
      prev.map(b => b.bookingId === bookingId ? { ...b, selectedSeat: seat } : b)
    );
  };

  return (
    <AppContext.Provider value={{
      user, authLoading,
      userProfile, setUserProfile,
      bookedFlights, addBookedFlight, updateSeat,
      pendingBooking, setPendingBooking,
      language, setLanguage,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
