"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { showToast } from "@/components/ui/showToast";
import { useUserStore } from "@/store/useAuthStore";
import { SessionPayload } from "@/types/authTypes";

export const PROFILE_TEACHER = "teacher" as const;
export const PROFILE_STAFF = "staff" as const;
export type ProfileDialogValue = typeof PROFILE_TEACHER | typeof PROFILE_STAFF;

export type ProfileDialogOption = {
  value: ProfileDialogValue;
  label: string;
  description: string;
};

export const pickFirstStaffRole = (roles: string[]) =>
  roles.find((r) => r !== "TEACHER" && r !== "STUDENT") ?? roles[0] ?? "ADMIN_SUPER";

export const getRoleRedirectPath = (activeRole: string) => {
  if (activeRole === "STUDENT") return "/dashboard/student";
  if (activeRole === "TEACHER") return "/dashboard/teacher";
  return "/dashboard/admin";
};

export const buildProfileDialogOptions = (roles: string[]): ProfileDialogOption[] => {
  const hasTeacher = roles.includes("TEACHER");
  const hasStaff = roles.some((r) => r !== "TEACHER" && r !== "STUDENT");
  const opts: ProfileDialogOption[] = [];
  if (hasTeacher) {
    opts.push({
      value: PROFILE_TEACHER,
      label: "Enseignant",
      description: "Cours, évaluations, heures et suivi pédagogique.",
    });
  }
  if (hasStaff) {
    opts.push({
      value: PROFILE_STAFF,
      label: "Staff administratif",
      description: "Pilotage, gestion institutionnelle et outils de direction.",
    });
  }
  return opts;
};

export const canOpenProfileSwitcher = (roles: string[]) => {
  const hasTeacher = roles.includes("TEACHER");
  const hasStaff = roles.some((r) => r !== "TEACHER" && r !== "STUDENT");
  const hasStudent = roles.includes("STUDENT");
  return (hasTeacher && hasStaff) || (hasTeacher && hasStudent && !hasStaff);
};

function resolveInitialDialogSelection(
  session: SessionPayload,
  options: ProfileDialogOption[]
): ProfileDialogValue | "" {
  const sel = session.selectedRole;
  if (sel === "TEACHER" && options.some((o) => o.value === PROFILE_TEACHER)) return PROFILE_TEACHER;
  if (
    sel &&
    sel !== "TEACHER" &&
    sel !== "STUDENT" &&
    options.some((o) => o.value === PROFILE_STAFF)
  ) {
    return PROFILE_STAFF;
  }
  return options[0]?.value ?? "";
}

type StartContext =
  | { type: "existing"; session: SessionPayload }
  | { type: "fresh"; session: SessionPayload; toast?: { title?: string; description?: string } };

export function useRoleSwitch() {
  const router = useRouter();
  const setUser = useUserStore((s) => s.setUser);
  const setIsChangingProfile = useUserStore((s) => s.setIsChangingProfile);

  const [open, setOpen] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<ProfileDialogValue | "">("");
  const [context, setContext] = useState<StartContext | null>(null);

  const dialogOptions = useMemo(
    () => buildProfileDialogOptions(context?.session.roles ?? []),
    [context?.session.roles]
  );

  const finalize = useCallback(
    (session: SessionPayload, activeRole: string, toast?: { title?: string; description?: string }) => {
      const profileLabel =
        activeRole === "TEACHER"
          ? "Enseignant"
          : activeRole === "STUDENT"
            ? "Étudiant"
            : "Staff Administratif";

      setIsChangingProfile(true, profileLabel);

      setUser({
        ...session,
        selectedRole: activeRole,
      });

      showToast({
        variant: "success-solid",
        message: toast?.title ?? "Profil sélectionné",
        description:
          toast?.description ??
          (activeRole === "TEACHER"
            ? "Vous accédez à l’espace enseignant."
            : activeRole === "STUDENT"
              ? "Vous accédez à l’espace étudiant."
              : "Vous accédez à l’espace staff administratif."),
        position: "top-center",
      });

      router.push(getRoleRedirectPath(activeRole));
    },
    [router, setUser, setIsChangingProfile]
  );

  const applyWithoutToast = useCallback(
    (session: SessionPayload, activeRole: string) => {
      setUser({ ...session, selectedRole: activeRole });
      router.push(getRoleRedirectPath(activeRole));
    },
    [router, setUser]
  );

  const applyProfileChoice = useCallback(
    (
      session: SessionPayload,
      choice: ProfileDialogValue,
      toast?: { title?: string; description?: string }
    ) => {
      if (choice === PROFILE_TEACHER) {
        finalize(session, "TEACHER", toast);
        return;
      }
      const staffRole = pickFirstStaffRole(session.roles ?? []);
      finalize(session, staffRole, toast);
    },
    [finalize]
  );

  const start = useCallback(
    (session: SessionPayload, opts?: { showToast?: boolean; toast?: { title?: string; description?: string } }) => {
      const roles = session.roles ?? [];
      const hasTeacher = roles.includes("TEACHER");
      const hasStaff = roles.some((r) => r !== "TEACHER" && r !== "STUDENT");
      const hasStudent = roles.includes("STUDENT");
      const toast = opts?.toast;
      const showToastFlag = opts?.showToast !== false;

      const runFinalize = (activeRole: string) => {
        if (showToastFlag) finalize(session, activeRole, toast);
        else applyWithoutToast(session, activeRole);
      };

      if (roles.length === 1) {
        const code = roles[0];
        if (code === "STUDENT") runFinalize("STUDENT");
        else if (code === "TEACHER") runFinalize("TEACHER");
        else runFinalize(pickFirstStaffRole(roles));
        return;
      }

      if (hasStudent && hasTeacher && !hasStaff) {
        if (showToastFlag) finalize(session, "STUDENT", toast);
        else applyWithoutToast(session, "STUDENT");
        return;
      }

      if (hasTeacher && hasStaff) {
        const options = buildProfileDialogOptions(roles);
        setContext({ type: "fresh", session, toast });
        setSelectedProfile(
          resolveInitialDialogSelection(session, options) || options[0]?.value || ""
        );
        setOpen(true);
        return;
      }

      if (hasTeacher && !hasStaff) {
        runFinalize("TEACHER");
        return;
      }

      if (!hasTeacher && hasStaff) {
        runFinalize(pickFirstStaffRole(roles));
        return;
      }

      if (hasStudent) {
        runFinalize("STUDENT");
        return;
      }

      runFinalize(pickFirstStaffRole(roles));
    },
    [applyWithoutToast, finalize]
  );

  const openFromExistingUser = useCallback((session: SessionPayload) => {
    const roles = session.roles ?? [];
    if (!canOpenProfileSwitcher(roles)) return;

    const options = buildProfileDialogOptions(roles);
    setContext({ type: "existing", session });
    setSelectedProfile(resolveInitialDialogSelection(session, options) || options[0]?.value || "");
    setOpen(true);
  }, []);

  const confirm = useCallback(() => {
    if (!context?.session || !selectedProfile) return;
    const toast =
      context.type === "fresh"
        ? context.toast
        : {
            title: "Profil mis à jour",
            description: "Votre espace a été adapté au profil sélectionné.",
          };
    applyProfileChoice(context.session, selectedProfile, toast);
    setOpen(false);
  }, [applyProfileChoice, context, selectedProfile]);

  return {
    open,
    setOpen,
    dialogOptions,
    selectedProfile,
    setSelectedProfile,
    start,
    openFromExistingUser,
    confirm,
  };
}
