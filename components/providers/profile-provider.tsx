"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type ProfileMode = "public" | "professionnel";

interface ProfileContextValue {
  mode: ProfileMode;
  setMode: (mode: ProfileMode) => void;
}

const ProfileContext = createContext<ProfileContextValue | undefined>(undefined);

// Gère le mode d'affichage choisi sur la page d'accueil ("Je cherche une structure"
// vs "Je suis professionnel"). Persisté en sessionStorage pour la durée de la visite.
export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ProfileMode>("public");

  useEffect(() => {
    const stored = sessionStorage.getItem("psy-orient-mode") as ProfileMode | null;
    if (stored) setModeState(stored);
  }, []);

  const setMode = (next: ProfileMode) => {
    setModeState(next);
    sessionStorage.setItem("psy-orient-mode", next);
  };

  return <ProfileContext.Provider value={{ mode, setMode }}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error("useProfile doit être utilisé dans un ProfileProvider.");
  return ctx;
}
