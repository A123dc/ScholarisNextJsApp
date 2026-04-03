// src/store/userStore.ts
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SessionPayload } from "@/types/authTypes";
import { IUserDetailedInfo } from "@/types/userType";

interface UserState {
  user: SessionPayload | null;
  userDetailled: IUserDetailedInfo | null;
  isHydrated: boolean;
  isChangingProfile: boolean;
  newProfileLabel: string;
  setUser: (user: SessionPayload) => void;
  updateUser: (updatedUser: Partial<SessionPayload>) => void;
  clearUser: () => void;
  setHydrated: (hydrated: boolean) => void;
  setIsChangingProfile: (isChanging: boolean, profileLabel?: string) => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      user: null,
      userDetailled: null,
      isHydrated: false,
      isChangingProfile: false,
      newProfileLabel: "",
      setUser: (user) => set({ user }),

      updateUser: (updatedUser) => 
        set((state) => ({
          user: state.user ? { ...state.user, ...updatedUser } : null 
        })),

      clearUser: () => set({ user: null }),
      setHydrated: (hydrated: boolean) => set({ isHydrated: hydrated }),
      setIsChangingProfile: (isChanging, profileLabel = "") =>
        set({ isChangingProfile: isChanging, newProfileLabel: profileLabel }),
    }),
    {
      name: "user-storage",
    }
  )
);