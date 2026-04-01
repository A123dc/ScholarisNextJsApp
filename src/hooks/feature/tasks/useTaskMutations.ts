"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  addAssignment,
  addLabel,
  addRoleTarget,
  claimTask,
  completeTask,
  createFullTask,
  createTask,
  createTaskType,
  deleteAssignment,
  deleteLabel,
  deleteRoleTarget,
  deleteTaskType,
  startTask,
  updateTaskStatus,
  updateTaskType,
} from "@/actions/taskAction";
import { taskKeys } from "@/lib/react-query/taskQueryKeys";
import { showToast } from "@/components/ui/showToast";
import {
  IAddAssignment,
  IAddLabel,
  ICreateFullTask,
  ICreateTask,
  ICreateTaskType,
  IUpdateTaskStatus,
  IUpdateTaskType,
} from "@/types/taskType";

function invalidateTasks(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
  queryClient.invalidateQueries({ queryKey: taskKeys.pendingByRoles() });
}

function invalidateTaskDetail(
  queryClient: ReturnType<typeof useQueryClient>,
  task_code: string
) {
  queryClient.invalidateQueries({ queryKey: taskKeys.detail(task_code) });
}

// ─── Création ────────────────────────────────────────────────────────────────

export function useCreateTaskMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: ICreateTask) => {
      const result = await createTask(payload);
      if (result.code !== "success") {
        const msg = result.error ?? "Impossible de créer la tâche";
        showToast({ variant: "error-solid", message: msg, position: "top-center" });
        throw new Error(msg);
      }
      return result.data;
    },
    onSuccess: () => {
      invalidateTasks(queryClient);
      showToast({ variant: "success-solid", message: "Tâche créée avec succès", position: "top-center" });
    },
  });
}

export function useCreateFullTaskMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: ICreateFullTask) => {
      const result = await createFullTask(payload);
      if (result.code !== "success") {
        const msg = result.error ?? "Impossible de créer la tâche";
        showToast({ variant: "error-solid", message: msg, position: "top-center" });
        throw new Error(msg);
      }
      return result.data;
    },
    onSuccess: () => {
      invalidateTasks(queryClient);
      showToast({ variant: "success-solid", message: "Tâche créée avec succès", position: "top-center" });
    },
  });
}

// ─── Cycle de vie ─────────────────────────────────────────────────────────────

export function useClaimTaskMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ task_code, user_code }: { task_code: string; user_code: string }) => {
      const result = await claimTask(task_code, user_code);
      if (result.code !== "success") {
        const msg = result.error ?? "Impossible de prendre en charge la tâche";
        showToast({ variant: "error-solid", message: msg, position: "top-center" });
        throw new Error(msg);
      }
      return { task_code };
    },
    onSuccess: ({ task_code }) => {
      invalidateTasks(queryClient);
      invalidateTaskDetail(queryClient, task_code);
      showToast({ variant: "success-solid", message: "Tâche prise en charge", position: "top-center" });
    },
  });
}

export function useStartTaskMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (task_code: string) => {
      const result = await startTask(task_code);
      if (result.code !== "success") {
        const msg = result.error ?? "Impossible de démarrer la tâche";
        showToast({ variant: "error-solid", message: msg, position: "top-center" });
        throw new Error(msg);
      }
      return task_code;
    },
    onSuccess: (task_code) => {
      invalidateTasks(queryClient);
      invalidateTaskDetail(queryClient, task_code);
      showToast({ variant: "success-solid", message: "Tâche démarrée", position: "top-center" });
    },
  });
}

export function useCompleteTaskMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ task_code, note }: { task_code: string; note: string }) => {
      const result = await completeTask(task_code, note);
      if (result.code !== "success") {
        const msg = result.error ?? "Impossible de compléter la tâche";
        showToast({ variant: "error-solid", message: msg, position: "top-center" });
        throw new Error(msg);
      }
      return task_code;
    },
    onSuccess: (task_code) => {
      invalidateTasks(queryClient);
      invalidateTaskDetail(queryClient, task_code);
      showToast({ variant: "success-solid", message: "Tâche complétée", position: "top-center" });
    },
  });
}

export function useUpdateTaskStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ task_code, payload }: { task_code: string; payload: IUpdateTaskStatus }) => {
      const result = await updateTaskStatus(task_code, payload);
      if (result.code !== "success") {
        const msg = result.error ?? "Impossible de mettre à jour le statut";
        showToast({ variant: "error-solid", message: msg, position: "top-center" });
        throw new Error(msg);
      }
      return task_code;
    },
    onSuccess: (task_code) => {
      invalidateTasks(queryClient);
      invalidateTaskDetail(queryClient, task_code);
      showToast({ variant: "success-solid", message: "Statut mis à jour", position: "top-center" });
    },
  });
}

// ─── Assignations ─────────────────────────────────────────────────────────────

export function useAddAssignmentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ task_code, payload }: { task_code: string; payload: IAddAssignment }) => {
      const result = await addAssignment(task_code, payload);
      if (result.code !== "success") {
        const msg = result.error ?? "Impossible d'ajouter l'assignation";
        showToast({ variant: "error-solid", message: msg, position: "top-center" });
        throw new Error(msg);
      }
      return task_code;
    },
    onSuccess: (task_code) => {
      invalidateTaskDetail(queryClient, task_code);
      showToast({ variant: "success-solid", message: "Assignation ajoutée", position: "top-center" });
    },
  });
}

export function useDeleteAssignmentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ task_code, user_code }: { task_code: string; user_code: string }) => {
      const result = await deleteAssignment(task_code, user_code);
      if (result.code !== "success") {
        const msg = result.error ?? "Impossible de supprimer l'assignation";
        showToast({ variant: "error-solid", message: msg, position: "top-center" });
        throw new Error(msg);
      }
      return task_code;
    },
    onSuccess: (task_code) => {
      invalidateTaskDetail(queryClient, task_code);
      showToast({ variant: "success-solid", message: "Assignation supprimée", position: "top-center" });
    },
  });
}

// ─── Rôles cibles ─────────────────────────────────────────────────────────────

export function useAddRoleTargetMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ task_code, role }: { task_code: string; role: string }) => {
      const result = await addRoleTarget(task_code, role);
      if (result.code !== "success") {
        const msg = result.error ?? "Impossible d'ajouter le rôle cible";
        showToast({ variant: "error-solid", message: msg, position: "top-center" });
        throw new Error(msg);
      }
      return task_code;
    },
    onSuccess: (task_code) => {
      invalidateTaskDetail(queryClient, task_code);
      showToast({ variant: "success-solid", message: "Rôle cible ajouté", position: "top-center" });
    },
  });
}

export function useDeleteRoleTargetMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ task_code, role }: { task_code: string; role: string }) => {
      const result = await deleteRoleTarget(task_code, role);
      if (result.code !== "success") {
        const msg = result.error ?? "Impossible de supprimer le rôle cible";
        showToast({ variant: "error-solid", message: msg, position: "top-center" });
        throw new Error(msg);
      }
      return task_code;
    },
    onSuccess: (task_code) => {
      invalidateTaskDetail(queryClient, task_code);
      showToast({ variant: "success-solid", message: "Rôle cible supprimé", position: "top-center" });
    },
  });
}

// ─── Labels ───────────────────────────────────────────────────────────────────

export function useAddLabelMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ task_code, payload }: { task_code: string; payload: IAddLabel }) => {
      const result = await addLabel(task_code, payload);
      if (result.code !== "success") {
        const msg = result.error ?? "Impossible d'ajouter le label";
        showToast({ variant: "error-solid", message: msg, position: "top-center" });
        throw new Error(msg);
      }
      return task_code;
    },
    onSuccess: (task_code) => {
      invalidateTaskDetail(queryClient, task_code);
      showToast({ variant: "success-solid", message: "Label ajouté", position: "top-center" });
    },
  });
}

export function useDeleteLabelMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ task_code, label_code }: { task_code: string; label_code: string }) => {
      const result = await deleteLabel(task_code, label_code);
      if (result.code !== "success") {
        const msg = result.error ?? "Impossible de supprimer le label";
        showToast({ variant: "error-solid", message: msg, position: "top-center" });
        throw new Error(msg);
      }
      return task_code;
    },
    onSuccess: (task_code) => {
      invalidateTaskDetail(queryClient, task_code);
      showToast({ variant: "success-solid", message: "Label supprimé", position: "top-center" });
    },
  });
}

// ─── Types de tâches ──────────────────────────────────────────────────────────

export function useCreateTaskTypeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: ICreateTaskType) => {
      const result = await createTaskType(payload);
      if (result.code !== "success") {
        const msg = result.error ?? "Impossible de créer le type de tâche";
        showToast({ variant: "error-solid", message: msg, position: "top-center" });
        throw new Error(msg);
      }
      return result.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.types() });
      showToast({ variant: "success-solid", message: "Type de tâche créé", position: "top-center" });
    },
  });
}

export function useUpdateTaskTypeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      task_type_code,
      payload,
    }: {
      task_type_code: string;
      payload: IUpdateTaskType;
    }) => {
      const result = await updateTaskType(task_type_code, payload);
      if (result.code !== "success") {
        const msg = result.error ?? "Impossible de mettre à jour le type de tâche";
        showToast({ variant: "error-solid", message: msg, position: "top-center" });
        throw new Error(msg);
      }
      return task_type_code;
    },
    onSuccess: (task_type_code) => {
      queryClient.invalidateQueries({ queryKey: taskKeys.types() });
      queryClient.invalidateQueries({ queryKey: taskKeys.type(task_type_code) });
      showToast({ variant: "success-solid", message: "Type de tâche mis à jour", position: "top-center" });
    },
  });
}

export function useDeleteTaskTypeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (task_type_code: string) => {
      const result = await deleteTaskType(task_type_code);
      if (result.code !== "success") {
        const msg = result.error ?? "Impossible de supprimer le type de tâche";
        showToast({ variant: "error-solid", message: msg, position: "top-center" });
        throw new Error(msg);
      }
      return task_type_code;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.types() });
      showToast({ variant: "success-solid", message: "Type de tâche supprimé", position: "top-center" });
    },
  });
}
