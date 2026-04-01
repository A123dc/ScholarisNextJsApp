import { IGetTaskListQueryParam } from "@/types/taskType";

export const taskKeys = {
  all: ['tasks'] as const,

  // Tasks
  lists: () => [...taskKeys.all, 'list'] as const,
  list: (params: IGetTaskListQueryParam) => [...taskKeys.lists(), params] as const,
  details: () => [...taskKeys.all, 'detail'] as const,
  detail: (task_code: string) => [...taskKeys.details(), task_code] as const,
  pendingByRoles: () => [...taskKeys.all, 'pending-by-roles'] as const,

  // Task Types
  types: () => [...taskKeys.all, 'types'] as const,
  type: (task_type_code: string) => [...taskKeys.types(), task_type_code] as const,
};
