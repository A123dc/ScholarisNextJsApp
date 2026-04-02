import { IGetTaskListQueryParam } from "@/types/taskType";

export const taskKeys = {
  all: ['tasks'] as const,

  // Tasks
  lists: () => [...taskKeys.all, 'list'] as const,
  list: (params: IGetTaskListQueryParam) => [...taskKeys.lists(), params] as const,
  toDo: (params: IGetTaskListQueryParam) => [...taskKeys.all, 'to-do', params] as const,
  ongoing: (params: IGetTaskListQueryParam) => [...taskKeys.all, 'ongoing', params] as const,
  completed: (params: IGetTaskListQueryParam) => [...taskKeys.all, 'completed', params] as const,
  details: () => [...taskKeys.all, 'detail'] as const,
  detail: (task_code: string) => [...taskKeys.details(), task_code] as const,
  pendingByRoles: () => [...taskKeys.all, 'pending-by-roles'] as const,

  // Task Types
  types: () => [...taskKeys.all, 'types'] as const,
  type: (task_type_code: string) => [...taskKeys.types(), task_type_code] as const,
};
