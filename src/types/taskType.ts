export interface ICreateTask {
    subject: string;
    content: string;
    type_code: string;
    priority_code: string;
    due_date: string;
    parent_code: string;
    parent_level_code: string;
    source_type: string;
    source_ref: string;
    created_by_user_code: string | null;
}

export interface IGetTaskListQueryParam {
    status?: string;
    type_code?: string;
    priority_code?: string;
    parent_code?: string;
    parent_level_code?: string;
    created_by_user_code?: string;
    claimed_by_user_code?: string;
    due_date_from?: string; // Format attendu : ISO 8601 (ex: "2026-03-31")
    due_date_to?: string;
    q?: string; // Recherche plein texte
    page?: string;
    page_size?: string;
}

export interface IGetTaskDetail {
    task_code: string;
}

export interface IListPendingTasksByRolesQueryParam {
    roles: string[];
}

export interface IUpdateTaskStatus {
    "to_status": TaskStatusCode,
    "note": string
}

export interface IAddLabel {
    "label_code": string,
    "title": string,
    "color": string
}

export interface IAddAssignment {
    user_code: string;
    role: string;
}
export type TaskStatusCode = 
  | 'OPEN'
  | 'IN_PROGRESS'
  | 'SUBMITTED'
  | 'APPROVED'
  | 'REJECTED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'DISABLED';


export type UserRole = 'ADMIN_SUPER' | 'ADMIN_ACADEMIC' | 'FINANCE' | 'TEACHER' | 'STUDENT';

export interface ITaskLabel {
  label_code: string;
  title: string;
  color: string;
}

export interface IDefaultAssignment {
  user_code: string;
  role: string;
}

export interface ICreateFullTask {
  subject: string;
  content: string;
  type_code: string;
  priority_code: string;
  due_date: string;
  parent_code: string;
  parent_level_code: string;
  source_type: string;
  source_ref: string;
  created_by_user_code: string | null;
  role_targets: UserRole[];
  labels: ITaskLabel[];
  default_assignment: IDefaultAssignment;
}

export interface ICreateTaskType {
    type_code: string;
    title: string;
    description: string;
    priority: number; // Ou string, selon votre implémentation SQL/Backend
    is_active: boolean;
}

/** Mise à jour d'un type de tâche (le code est passé dans l'URL) */
export type IUpdateTaskType = Omit<ICreateTaskType, "type_code">;

export interface ITask {
    task_id: number;
    task_code: string;
    task_number: string;
    parent_code: string;
    parent_level_code: string;
    source_type: string;
    source_ref: string;
    type_code: string;
    subject: string;
    content: string;
    status: TaskStatusCode;
    priority_code: string;
    created_by_user_code: string | null;
    claimed_by_user_code: string | null;
    claimed_at: string | null;      
    handle_start_at: string | null;
    handle_end_at: string | null;
    due_date: string;               
    created_at: string;             
    updated_at: string;             
  }