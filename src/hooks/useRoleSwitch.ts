/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "@bprogress/next/app";
import { showToast } from "@/components/ui/showToast";
import { useUserStore } from "@/store/useAuthStore";
import { SessionPayload } from "@/types/authTypes";

const roleLabels: Record<string, string> = {
  STUDENT: "Étudiant",
  TEACHER: "Enseignant",
  FINANCE: "Finance",
  ADMIN_HR: "Administration RH",
  ADMIN_ACADEMIC: "Administration académique",
  ADMIN_SUPER: "Super administrateur",
  DEPT_HEAD: "Chef de département",
};

export const getRoleLabel = (roleCode: string) => roleLabels[roleCode] ?? roleCode;

export const getRoleRedirectPath = (roleCode: string) => {
  if (roleCode === "STUDENT") return "/dashboard/student";
  if (roleCode === "TEACHER") return "/dashboard/teacher";
  if (roleCode === "FINANCE") return "/dashboard/finance";
  if (roleCode === "ADMIN_HR") return "/dashboard/admin/recrutement";
  return "/dashboard/admin";
};

type StartContext =
  | { type: "existing"; session: SessionPayload }
  | { type: "fresh"; session: SessionPayload; toast?: { title?: string; description?: string } };

export function useRoleSwitch() {
  const router = useRouter();
  const setUser = useUserStore((s) => s.setUser);

  const [open, setOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState("");
  const [context, setContext] = useState<StartContext | null>(null);

  const roles = useMemo(() => context?.session.roles ?? [], [context?.session.roles]);

  const finalize = useCallback(
    (session: SessionPayload, roleCode: string, toast?: { title?: string; description?: string }) => {
      setUser({
        ...session,
        selectedRole: roleCode,
      });

      showToast({
        variant: "success-solid",
        message: toast?.title ?? "Profil sélectionné",
        description:
          toast?.description ?? `Vous êtes connecté avec le profil ${getRoleLabel(roleCode)}.`,
        position: "top-center",
      });

      router.push(getRoleRedirectPath(roleCode));
    },
    [router, setUser]
  );

  const start = useCallback(
    (session: SessionPayload, opts?: { showToast?: boolean; toast?: { title?: string; description?: string } }) => {
      const sessionRoles = session.roles ?? [];
      const initialRole = session.selectedRole ?? sessionRoles[0] ?? "";

      if (sessionRoles.length > 1) {
        setContext({ type: "fresh", session, toast: opts?.toast });
        setSelectedRole(initialRole);
        setOpen(true);
        return;
      }

      if (opts?.showToast !== false) {
        finalize(session, initialRole || "STUDENT", opts?.toast);
        return;
      }

      setUser({ ...session, selectedRole: initialRole || "STUDENT" });
      router.push(getRoleRedirectPath(initialRole || "STUDENT"));
    },
    [finalize, router, setUser]
  );

  const openFromExistingUser = useCallback((session: SessionPayload) => {
    const sessionRoles = session.roles ?? [];
    if (sessionRoles.length <= 1) return;
    setContext({ type: "existing", session });
    setSelectedRole(session.selectedRole ?? sessionRoles[0] ?? "");
    setOpen(true);
  }, []);

  const confirm = useCallback(() => {
    if (!context?.session || !selectedRole) return;
    finalize(context.session, selectedRole, context.type === "fresh" ? context.toast : undefined);
    setOpen(false);
  }, [context, finalize, selectedRole]);

  return {
    open,
    setOpen,
    roles,
    selectedRole,
    setSelectedRole,
    start,
    openFromExistingUser,
    confirm,
    getRoleLabel,
  };
}

