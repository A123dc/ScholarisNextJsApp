/* eslint-disable @typescript-eslint/no-explicit-any */
//  CREATE REQUEST
export interface ISubmitRequestType {
    attachments: Attachment[];
    initial_message: string;
    subject: string;
    type_code: string;
}
export interface Attachment {
    file_name?: string;
    file_url?: string;
}

//  UPDATE REQUEST
export interface IUpdateRequest {
    attachments: Attachment[];
    initial_message: string;
    subject: string;
    type_code: string;
}
export interface Attachment {
    file_name?: string;
    file_url?: string;
}


export interface IEnrichRequestType {
    content: string;
    file?: {
        "title": string,
        "content_url": string,
        "type_code": "DOCUMENT"
    };
}

export interface IAuthor {
    user_code: string;
    first_name: string;
    last_name: string;
    email: string;
    created_at: number;    // Timestamp UNIX
    updated_at: number;    // Timestamp UNIX
    last_login_at: number; // Timestamp UNIX
    status_code: "ACTIVE" | "INACTIVE" | string;
  }
  
export interface IGetMessage {
    message_code: string;
    channel_code: string;
    author_user_code: string;
    parent_message_code: string | null; // Pour gérer les fils de discussion (threads)
    content: string;
    sent_at: string;                   // Format "YYYY-MM-DD HH:mm:ss"
    edited_at: string | null;
    status: "SENT" | "DELIVERED" | "READ" | string;
    author: IAuthor;
    contents: IGetContent[];                   // Liste vide dans votre exemple (pour PJ ou formattage riche)
  }

  export interface IGetContent {
    content_code: string;           // ex: "content_bb22..."
    type_code: "DOCUMENT" | "IMAGE" | "VIDEO" | string; 
    title: string;                  // Nom du fichier (ex: "Screenshot...")
    content_url: string;            // URL Cloudflare R2 / S3
    parent_code: string;            // Référence au message_code
    level_code: "INLINE_MESSAGE" | string;
    status_code: "ACTIVE" | "DELETED" | string;
    description: string | null;
    
    // Metadata peut être typé plus précisément si vous recevez des 
    // dimensions d'image ou des tailles de fichier plus tard
    metadata: Record<string, any> | null; 
    
    uploaded_at: string;            // Format ISO Date
    is_active: 1 | 0;               // Format booléen numérique
  }

  export interface IParamPagination {
    status: string,
    offset: number,
    query: string,
    limit: number,
    start_date: string, //Format ISO Date: "2025-01-01"
    end_date: string,
  }

  export interface IParamPaginationInternship {
    search_term: string,
    offset: number,
    limit: number,
    target_level_codes: string,
    include_total: boolean,
  }

export interface IAdminGetPendingRequest {
  request_code: string;
  ticket_number: string;
  student_user_code: string;
  type_code: string;
  subject: string;
  details: string;
  status_code: string;
  assigned_agent_user_code: string | null;
  created_at: string;
  updated_at: string;
}

export interface IStaffGetRequestDashboardStats {
  by_status: IByStatus;
  resolved_percentage: number;
  total: number;
}

export interface IByStatus {
  ARCHIVED: number;
  AWAITING_STUDENT: number;
  IN_PROGRESS: number;
  RESOLVED: number;
  SUBMITTED: number;
}

/** Agent assignable (formulaire admin — requêtes étudiants) */
export interface Agent {
  id: string;
  name: string;
  role: string;
  department: string;
  email: string;
}

/** Réponse prédéfinie (modèles de réponse admin) */
export interface PredefinedResponse {
  id: string;
  title: string;
  category: string;
  content: string;
  createdAt: string;
}

// Staff Leave Dashboard (Congés)
export interface IStaffLeaveDashboardByStatus {
  SUBMITTED: number;
  DEPT_APPROVED: number;
  HR_APPROVED: number;
  REJECTED: number;
  // Allow extra statuses defensively
  [status: string]: number;
}

export interface IStaffLeaveDashboardBody {
  total: number;
  by_status: IStaffLeaveDashboardByStatus;
  approved_percentage: number;
}

export interface IStaffLeaveDashboardResponse {
  code: string;
  error_code: string;
  message: string;
  exit: string;
  body: IStaffLeaveDashboardBody;
}

export interface ICreateStaffLeaveRequest {
  type_code: "ANNUAL" | "SICK" | "UNPAID";
  year_code: "ANNUAL" | "SICK" | "UNPAID";
  start_date: string;
  end_date: string;
  reason: string;
}

export interface IUpdateStaffLeaveRequest {
  type_code: "ANNUAL" | "SICK" | "UNPAID";
  year_code: "ANNUAL" | "SICK" | "UNPAID";
  start_date: string;
  end_date: string;
  reason: string;
}

// Leave Request Types
export interface ILeaveRequestItem {
  leave_code: string;
  user_code: string;
  type_code: "ANNUAL" | "SICK" | "UNPAID";
  start_date: string;
  end_date: string;
  reason: string;
  status_code: "SUBMITTED" | "APPROVED" | "REJECTED" | "CANCELLED" | string;
  dept_comment: string | null;
  hr_user_code: string | null;
  hr_comment: string | null;
  dept_user_code: string | null;
  created_at: string;
  updated_at: string;
  handle_start_time: string | null;
  handle_end_time: string | null;
  submitter: {
    email: string;
    first_name: string;
    last_name: string;
    phone_number: string;
    user_code: string;
  }
}

export interface ILeaveRequestItems {
  items: ILeaveRequestItem[];
  total: number;
}

export interface ILeaveRequestResponse {
  code: string;
  error_code: string;
  message: string;
  exit: string;
  body: {
    items: ILeaveRequestItems;
  };
}

// Response structure from API
export interface ILeaveRequestApiResponse {
  code: string;
  error_code: string;
  message: string;
  exit: string;
  body: {
    items: {
      items: ILeaveRequestItem[];
      total: number;
    };
  };
}

// Generic request type CRUD (utilities/requests-types)
export interface IGetRequestType {
  type_code: string;
  title: string;
  default_assigned_role: string | null;
  is_active: 0 | 1;
}

export interface IRequestType {
  request_type_code: string;
  title: string;
}

// Leave request type CRUD (leave-requests/types)
export interface IGetLeaveRequestType {
  type_code: string;
  title: string;
  max_length_days: number;
  min_length_days: number;
  is_active: 0 | 1;
}

export interface ILeaveRequestType {
  type_code: string;
  title: string;
  max_length_days: number;
  min_length_days: number;
  is_active: 0 | 1;
}

export interface IUpdateLeaveRequestType {
  type_code: string;
  title: string;
  max_length_days: number;
  min_length_days: number;
  is_active: 0 | 1;
}