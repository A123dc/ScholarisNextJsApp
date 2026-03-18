// GET CASE_TYPE
export interface ICaseType {
  case_type_code: string;
  title: string;
  description: string;
  is_active: number; // 1 pour actif, 0 pour inactif
  created_at: string;
  updated_at: string;
}
export interface IGetCaseTypeResponse {
  code: string;
  error_code: string;
  message: string;
  exit: string;
  body: ICaseType[];
}

// CREATE CASE_TYPE
export interface ICreateCaseType {
  case_type_code: string;
  title: string;
  description: string;
  is_active: number; 
}
export interface ICreateCaseTypeResponse {
  code: string;       
  error_code: string;
  message: string;  
  exit: string;       
  body: ICreateCaseType;   
}

// GET CASES
export interface IGetCases {
  case_code: string;
  full_name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  case_type_code: string;
  case_type_title: string;
  case_topic_code: string;
  status_code: string; 
  closed_date: string | null;
  closed_by: string | null;
  close_notes: string | null;
  created_at: string;
  updated_at: string;
}
export interface IPagination {
  page: number;
  pageSize: number;
  total: number;
}
export interface ICaseResponseBody {
  items: IGetCases[];
  pagination: IPagination;
}
export interface IGetCasesResponse {
  code: string;
  error_code: string;
  message: string;
  exit: string;
  body: ICaseResponseBody;
}

// PUBLIC CREATE CASES
export interface ICreateCasePayload {
  full_name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  case_type_code: string;
  case_topic_code: string;
}
export interface ICreateCaseResponse {
  code: string;
  error_code: string;
  message: string;
  exit: string;
  body: IGetCases; 
}

// Detail Get Cases
export interface IDetailCase {
  case_code: string;
  full_name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  case_type_code: string;
  case_topic_code: string;
  case_type_title: string;
  status_code: string; 
  closed_date: string | null;
  closed_by: string | null;
  close_notes: string | null;
  created_at: string; 
  updated_at: string;
}
export interface ICaseDetailResponse {
  code: string;
  error_code: string;
  message: string;
  exit: string;
  body: IDetailCase;
}

// UPDATE CASES
export interface IUpdateCase {
  full_name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status_code: string;
  closed_date?: string | null;
  closed_by?: string | null;
  close_notes?: string | null;
}

//  UPDATE CASE_TYPE
export interface IUpdateCaseType{
    title: string;
    description: string;
}