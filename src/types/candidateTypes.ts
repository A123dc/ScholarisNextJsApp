/* eslint-disable @typescript-eslint/no-explicit-any */
export interface IJobOfferShort {
  offer_code: string;
  job_title: string;
  contract_type_code: string;
  deadline: string; 
  offer_status: string;
}

export interface ICandidatureItem {
  application_code: string;
  applicant_email: string;
  applicant_last_name: string;
  applicant_first_name: string;
  job_offer_code: string;
  application_status_code: string;
  submitted_at: string;
  processed_at: string | null;
  rejection_reason: string | null;
  is_from_previous_institution: number; // 0 or 1
  application_data: any | null; // Placeholder as it is null in your example
  phone_number: string | null;
  gender: 'MALE' | 'FEMALE';
  job_offer: IJobOfferShort;
}

export interface IPagination {
  page: number;
  pageSize: number;
  total: number;
}

export interface ICandidatureResponseBody {
  items: ICandidatureItem[];
  pagination: IPagination;
}

/**
 * Main Interface for the API Response
 */
export interface ICandidatureResponse {
  code: string;
  error_code: string;
  message: string;
  exit: string;
  body: ICandidatureResponseBody;
}



// Review attribute

export interface ReviewTeacherApplicationPayload {
  note: number;                 // Score given by reviewer (e.g. 0–100)
  comment?: string;             // Reviewer observation
  reason?: string;              // Optional (mainly for rejection)
  status?: string;
}

// ViewDetail

export interface TeacherApplicationDetail {
  application_code: string;

  applicant_first_name: string;
  applicant_last_name: string;
  applicant_email: string;
  phone_number: string | null;
  gender: 'MALE' | 'FEMALE' | string;

  application_status_code: string;
  submitted_at: string;           // YYYY-MM-DD HH:mm:ss
  processed_at: string | null;
  rejection_reason: string | null;

  is_from_previous_institution: 0 | 1;
  application_data: unknown | null;

  job_offer_code: string;
  job_offer: JobOffer;

  documents: ApplicationDocument[];
  evaluations: Evaluation[];
  relatives: Relative[];
}
export interface ApplicationDocument {
  type_code: string;
  title: string;

  content_code: string;
  content_url: string;

  level_code: string;
  parent_code: string;
  status_code: string;

  is_active: 0 | 1;
  uploaded_at: string;

  description: string | null;
  metadata: unknown | null;
}
export interface Evaluation {
  evaluation_code: string;
  application_code: string;

  note: number;
  comment: string;

  created_at: string;

  evaluator_user_code: string;
  evaluator_user: EvaluatorUser;
}
export interface EvaluatorUser {
  user_code: string;
  user_name: string;

  first_name: string;
  last_name: string;
  email: string;
  phone_number: string | null;
  gender: 'MALE' | 'FEMALE' | string;
}
export interface JobOffer {
  offer_code: string;
  job_title: string;
  job_description: string;

  contract_type_code: string;
  remuneration: number;

  deadline: string;               // YYYY-MM-DD
  published_at: string;

  offer_status: string;
  status_code: string;

  required_document_codes: string;
  requirements: string;
}
export interface Relative {
  person_code?: string;
  entity_contact_code?: string;

  first_name?: string;
  last_name?: string;
  phone_number?: string;

  relationship_type_code?: string;
  occupation?: string | null;
  address?: string | null;
}

// Update appl state
export interface UpdateApplicationStatePayload {
  status: string;        // e.g. "APPROVED" | "REJECTED" | "IN_PROGRESS"
  reason?: string;       // Optional depending on status
  comment?: string;      // Optional
  note?: number;         // Optional
}


// convert to a teacher
export interface ConvertTeacherApplicationPayload {
    remuneration?: number;
    qualifications?: string;
    specialty?: string;
}

export interface ConvertToTeacherResponse {
  success: boolean;
  message?: string;
  data?: any;
}

