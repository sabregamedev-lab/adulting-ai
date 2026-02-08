import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { UserProfile, IncomeRange } from "./types";
import { getProfile, saveProfile } from "./storage";

interface ProfileContextType {
  profile: UserProfile;
  loading: boolean;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  completeOnboarding: () => Promise<void>;
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfile>({
    age: "",
    state: "",
    income: "under_25k",
    onboardingComplete: false,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProfile().then((p) => {
      setProfile(p);
      setLoading(false);
    });
  }, []);

  const updateProfile = useCallback(async (updates: Partial<UserProfile>) => {
    setProfile((prev) => {
      const next = { ...prev, ...updates };
      saveProfile(next);
      return next;
    });
  }, []);

  const completeOnboarding = useCallback(async () => {
    await updateProfile({ onboardingComplete: true });
  }, [updateProfile]);

  return (
    <ProfileContext.Provider value={{ profile, loading, updateProfile, completeOnboarding }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) {
    throw new Error("useProfile must be used within a ProfileProvider");
  }
  return ctx;
}
