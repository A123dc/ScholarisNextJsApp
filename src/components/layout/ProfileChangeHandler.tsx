"use client";

import { useEffect } from "react";
import { useUserStore } from "@/store/useAuthStore";

const ProfileChangeHandler: React.FC = () => {
  const { isChangingProfile, setIsChangingProfile } = useUserStore();

  useEffect(() => {
    if (isChangingProfile) {
      const timer = setTimeout(() => {
        setIsChangingProfile(false);
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [isChangingProfile, setIsChangingProfile]);

  return null;
};

export default ProfileChangeHandler;
