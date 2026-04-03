/* eslint-disable @typescript-eslint/no-explicit-any */
export interface IJobOfferCreate {
  contract_type_code: string;
  deadline: string;
  job_description: string;
  job_title: string;
//   offer_code: string;
  offer_status: string;
  remuneration: number;
  required_document_codes: string[];
  requirements: string;
// Allows extra dynamic properties
  [property: string]: any;
}




export interface ApidogModel {
    body: Body;
    code: string;
    error_code: string;
    exit: string;
    message: string;
    [property: string]: any;
}
export interface Body {
    items: IGetJobOffer[];
    pagination: Pagination;
    [property: string]: any;
}
export interface IGetJobOffer {
    applications_by_status: { [key: string]: any };
    applications_total: number;
    contract_type_code: string;
    deadline: string;
    job_description: string;
    job_title: string;
    offer_code: string;
    offer_status: string;
    published_at: string;
    remuneration: number;
    required_document_codes: string;
    requirements: string;
    status_code: string;
    [property: string]: any;
}
export interface Pagination {
    page: number;
    pageSize: number;
    total: number;
    [property: string]: any;
}
// (Vos interfaces ApidogModel, Body, Item, Pagination sont déjà définies)
// Type de retour de l'Action en cas de succès
interface ActionSuccess {
    code: "success";
    error: null;
    data: ApidogModel; // L'objet complet de l'API
}
// Type de retour de l'Action en cas d'échec
interface ActionFailure {
    code: "error";
    error: string; 
    data: null;
}
// Union Discriminée pour le résultat de la fonction
export type GetJobOffersListResult = ActionSuccess | ActionFailure;





export interface IUpdateJobOfferBody {
 contract_type_code: string;
  deadline: string;
  job_description: string;
  job_title: string;
  offer_code: string;
  offer_status: string;
  remuneration: number;
  required_document_codes: string[];
  requirements: string;
// Allows extra dynamic properties
  [property: string]: any;
}
// Interface pour la réponse (basée sur une réponse typique de succès)
export interface IUpdateJobOfferResponse {
    code: 'success' | 'error';
    error: string | null;
    data: IUpdateJobOfferBody | null; // Peut retourner l'offre mise à jour
}







/**
 * Main API Response Wrapper
 */
export interface RecruitmentResponse {
  code: string;
  message: string;
  error_code: string;
  exit: string;
  body: RecruitmentPayload;
}

/**
 * The core data containing the job details and stats
 */
export interface RecruitmentPayload {
  offer: IGetJobOfferDetail;
  applications: ApplicationStats;
  evaluations: EvaluationMetrics;
  required_documents: RequiredDocument[];
}

/**
 * Details regarding the job posting
 */
export interface IGetJobOfferDetail {
  offer_code: string;
  job_title: string;
  job_description: string;
  requirements: string;
  contract_type_code: string; // e.g., 'CDI', 'CDD'
  offer_status: string;       // e.g., 'OPEN', 'CLOSED'
  status_code: string;
  remuneration: number;
  published_at: string;      // ISO Date string
  deadline: string;          // ISO Date string
  required_document_codes: string; 
}

export interface IRequiredDocumentInfo {
    type_code: string;
    title: string;
}

export interface IJobOffer {
    offer_code: string;
    job_title: string;
    job_description: string;
    contract_type_code: string;
    published_at: string;
    deadline: string;
    offer_status: string;
    requirements: string;
    remuneration: number;
    required_document_codes: string; 
    status_code: string;
}

export interface IPublicJobDetailResponse {
    offer: IJobOffer;
    required_documents: IRequiredDocumentInfo[];
}

/**
 * Statistics for applicants
 */
export interface ApplicationStats {
  total: number;
  latest_submitted_at: string;
  by_status: ApplicationStatusCount;
}

export interface ApplicationStatusCount {
  IN_PROGRESS: number;
  [status: string]: number; // Allows for other statuses like 'REJECTED' or 'HIRED'
}

/**
 * Interview and evaluation scores
 */
export interface EvaluationMetrics {
  average_score: number;
  count: number;
}

/**
 * Documents required for the application
 */
export interface RequiredDocument {
  title: string;
  type_code: string;
}






export interface ICloseOfferConfirmation {
  job_title: string;
  deadline: string;
  offer_status: string;
  requirements: string;
  [property: string]: any;
}