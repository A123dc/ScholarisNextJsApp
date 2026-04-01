"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getTaskDetail,
  getTaskList,
  getTaskType,
  listPendingTasksByRoles,
  listTaskTypes,
} from "@/actions/taskAction";
import { taskKeys } from "@/lib/react-query/taskQueryKeys";
import { IGetTaskListQueryParam, ITask } from "@/types/taskType";

export function useTaskListQuery(params: IGetTaskListQueryParam = {}) {
  const query = useQuery({
    queryKey: taskKeys.list(params),
    queryFn: async () => {
      console.log('-->params', params);
      const result = await getTaskList(params);
      console.log('-->result', result);
      if (result.code !== "success") {
        throw new Error(result.error ?? "Impossible de récupérer la liste des tâches");
      }
      return result.data.body.items as ITask[];
    },
    staleTime: 2 * 60 * 1000,
  });

  return {
    tasks: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}

export function useTaskDetailQuery(task_code: string) {
  const query = useQuery({
    queryKey: taskKeys.detail(task_code),
    queryFn: async () => {
      const result = await getTaskDetail(task_code);
      if (result.code !== "success") {
        throw new Error(result.error ?? "Impossible de récupérer le détail de la tâche");
      }
      return result.data.body as ITask;
    },
    enabled: !!task_code,
    staleTime: 2 * 60 * 1000,
  });

  return {
    task: query.data ?? null,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}

export function usePendingTasksByRolesQuery() {
  const query = useQuery({
    queryKey: taskKeys.pendingByRoles(),
    queryFn: async () => {
      const result = await listPendingTasksByRoles();
      if (result.code !== "success") {
        throw new Error(result.error ?? "Impossible de récupérer les tâches en attente");
      }
      return result.data.body.items as ITask[];
    },
    staleTime: 2 * 60 * 1000,
  });

  return {
    tasks: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}

export function useTaskTypesQuery() {
  const query = useQuery({
    queryKey: taskKeys.types(),
    queryFn: async () => {
      const result = await listTaskTypes();
      if (result.code !== "success") {
        throw new Error(result.error ?? "Impossible de récupérer les types de tâches");
      }
      return result.data.body;
    },
    staleTime: 5 * 60 * 1000,
  });

  return {
    taskTypes: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}

export function useTaskTypeQuery(task_type_code: string) {
  const query = useQuery({
    queryKey: taskKeys.type(task_type_code),
    queryFn: async () => {
      const result = await getTaskType(task_type_code);
      if (result.code !== "success") {
        throw new Error(result.error ?? "Impossible de récupérer le type de tâche");
      }
      return result.data.body;
    },
    enabled: !!task_type_code,
    staleTime: 5 * 60 * 1000,
  });

  return {
    taskType: query.data ?? null,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}
