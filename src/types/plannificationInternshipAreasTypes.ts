import { InternshipStatusCodeType } from "@/constant";

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface ICreateInternship {
  academic_year_code: string;
  course_unit_code: string | null;
  curriculum_code: string;
  end_date: string;
  evaluator_code: string;
  internship_type_code: string;
  is_mandatory: number;
  notes: string;
  objectives: string;
  skills_to_acquire: string;
  start_date: string;
  title: string;
  max_grade: number;
}

// UPDATE 
export interface IUpdateInternshipPlanning {
  title: string;
  objectives?: string;
  skills_to_acquire?: string;
  // status_code: InternshipStatusCodeType;
  is_mandatory?: number;
  notes?: string;
  evaluator_code?: string;
  course_unit_code?: string | null;
  curriculum_code?: string;
  academic_year_code?: string;
  start_date?: string;
  end_date?: string;
  internship_type_code?: string;
  [key: string]: any; // Support for additional dynamic properties
}

//  GET INTERNSHIP LIST
export interface AcademicYear {
  academic_year_code: string;
  label: string;
  start_date: string;
  end_date: string;
}
export interface Curriculum {
  curriculum_code: string;
  curriculum_name: string;
  program_code: string;
  study_level: string;
}
export interface InternshipDetails {
  internship_code: string;
  academic_year_code: string;
  course_unit_code: string;
  curriculum_code: string;
  evaluator_code: string | null;
  internship_type_code: string;
  title: string;
  objectives: string;
  skills_to_acquire: string;
  notes: string;
  start_date: string;
  end_date: string;
  is_mandatory: number;
  max_grade: number;
  created_at: string;
  updated_at: string;
}
export interface InternshipStats {
  locations_count: number;
  placements_count: number;
}
export interface CourseUnit {
  course_unit_code: string;
  course_unit_name: string;
}
export interface PlannificationItem {
  academic_year: AcademicYear;
  curriculum: Curriculum;
  evaluator: any | null;
  internship: InternshipDetails;
  stats: InternshipStats;
  ue: CourseUnit;
}
export interface PlannificationListResponse {
  items: PlannificationItem[];
  page: number;
  page_size: number;
  total: number;
}



// GET INTERNSHIP LOCATION(S)
export interface ILocationDetails {
  location_code: string;
  name: string;
  address: string;
  availability: string;
  emails: string;
  default_capacity: number;
  is_active: number;
  [property: string]: any;
}
export interface IAssignedLocation {
  internship_location_code: string;
  internship_code: string;
  location_code: string;
  evaluator_code: string;
  default_capacity: number;
  submitted_at: string;
  location: ILocationDetails;
  [property: string]: any;
}
export interface IInternshipLocationsResponse {
  code: string;
  error_code: string;
  message: string;
  exit: string;
  body: IAssignedLocation[];
  [property: string]: any;
}

//  GET VERIFY INTTERNSHIP SITE
export interface IPartnerPerson {
  person_code: string;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  address: string;
  occupation: string | null;
}
export interface IPartnerLocationDetails {
  location_code: string;
  location_name: string;
  address: string;
  availability: string;
  default_capacity: number;
  emails: string;
  is_active: number;
  notes: string | null;
  primary_person_code: string;
  created_at: string;
}
export interface IPartnerContact {
  entity_contact_code: string;
  relationship_type_code: string;
  person_code: string;
  person: IPartnerPerson;
}
export interface IVerifiedPartnerLocation {
  location: IPartnerLocationDetails;
  primary_person: IPartnerPerson;
  contacts: IPartnerContact[];
}

//  CREATE ASSOCIATE LOCATION TO INTERNSHIP
export interface IAssociateLocationToInternship {
  internship_code: string;
  location_code: string;
  evaluator_code: string;
  default_capacity: number;
}

// GET VIEW DETAIL PAGE
export interface IInternship {
  internship_code: string;
  internship_type_code: string;
  title: string;
  objectives: string;
  skills_to_acquire: string;
  is_mandatory: number;
  notes: string;
  evaluator_code: string;
  course_unit_code: string;
  curriculum_code: string;
  academic_year_code: string;
  start_date: string;
  end_date: string;
  status_code: InternshipStatusCodeType;
  max_grade: number;
  created_at: string;
  updated_at: string;
}
export interface IAssignment {
  availability: string;
  start_date: string;
  end_date: string;
  placement_date: string;
  status: "PLANNED" | "ACTIVE" | "COMPLETED" | "CANCELLED";
  internship_location_code: string;
  internship_placement_code: string;
  partner_location_code: string;
  location_name: string;
  location_address: string;
  final_notes: string | null;
}
export interface ICurriculum {
  curriculum_code: string;
  curriculum_name: string;
  study_level: string;
  program_code: string;
}
export interface IAcademicYear {
  academic_year_code: string;
  label: string;
  start_date: string;
  end_date: string;
}
export interface ICourseUnit {
  course_unit_code: string;
  course_unit_name: string;
}
export interface IEvaluator {
  user_code: string;
  first_name: string;
  last_name: string;
  email: string;
}
export interface IInternshipStats {
  locations_count: number;
  placements_count: number;
}
export interface IInternshipPlanningBody {
  internship: IInternship;
  curriculum: ICurriculum;
  academic_year: IAcademicYear;
  assignment: IAssignment[];
  ue: ICourseUnit;
  evaluator: IEvaluator;
  stats: IInternshipStats;
}

// CREATE GENERATE INTERNSHIP FEEDBACK
export interface IGenerateFeedback {
  internship_code: string;
  form_code?: string;
}
export interface IFeedbackResponse {
  message: string;
}

// GET THE LIST OF ALL STUDENTS BY CURRICULUM
export interface CandidateStudent {
  user_code: string;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  student_number: string;
}
export interface CandidateEnrollment {
  enrollment_code: string;
  academic_year_code: string;
  curriculum_code: string;
  status_code: string;
  enrollment_date: string;
  education_level_code: string;
  financial_status: string;
}
export interface InternshipCandidate {
  student: CandidateStudent;
  enrollment: CandidateEnrollment;
  assigned: boolean;
  assignment: any | null;
}
export interface GetCandidatesResponse {
  code: string;
  error_code: string;
  message: string;
  exit: string;
  body: InternshipCandidate[];
}

/** Un placement retourné par getInternshipPlacementForEvaluations (body item). */
export interface IPlacementForEvaluation {
  placement_code: string;
  placement_start_date: string;
  placement_end_date: string;
  response_code: string;
  max_grade: number;
  final_grade: number | null;
  final_notes: string | null;
  campaign_code: string;
  response_status: string;
  evaluator_code: string;
  student_first_name: string;
  student_last_name: string;
  student_number: string;
  student_email: string;
  placement_status: string;
}

/** Réponse API placements pour évaluations. */
export interface IGetPlacementsForEvaluationResponse {
  code: string;
  error_code: string;
  message: string;
  exit: string;
  body: IPlacementForEvaluation[];
}

// CREATE SINGLE AFFECTATION
export interface ICreateAffectation {
  end_date: string;
  enrollment_code: string;
  final_notes: string | null;
  internship_location_code: string;
  placement_date: string;
  start_date: string;
  status: string;
  [property: string]: any;
}

// CREATE MULTIPLE AFFECTATIOM
export interface ICreateMultipleAffectation {
  enrollment_codes: string[]; 
  placement_date: string;
  start_date: string;
  end_date: string;
  status: "PLANNED" | "PUBLISHED" | string;
  final_notes: string | null;
}

// UPDATE STUDENT INTERNSHIP AFFECTATION. 
// type.ts
export interface IUpdateAffectation {
    internship_location_code: string; // Changed from ccode to code
}


//  STUDENT LOGIN GET AFFECTATION Table
export interface InternshipDetails {
  internship_code: string;
  internship_type_code: string;
  title: string;
  objectives: string;
  skills_to_acquire: string;
  is_mandatory: number;
  notes: string;
  evaluator_code: string | null;
  course_unit_code: string;
  curriculum_code: string;
  academic_year_code: string;
  start_date: string; // ISO Date string
  end_date: string;
  max_grade: number;
  created_at: string;
  updated_at: string;
  status_code: InternshipStatusCodeType;


  status?: string;
}
export interface IAssignment {
  availability: string;
  start_date: string;
  end_date: string;
  placement_date: string;
  status: "PLANNED" | "ACTIVE" | "COMPLETED" | "CANCELLED";
  internship_location_code: string;
  internship_placement_code: string;
  partner_location_code: string;
  location_name: string;
  location_address: string;
  final_notes: string | null;
}
export interface IEvaluator {
  user_code: string;
  first_name: string;
  last_name: string;
  email: string;
}
export interface CurriculumInfo {
  curriculum_code: string;
  curriculum_name: string;
  study_level: string;
  program_code: string;
}
export interface AcademicYearInfo {
  academic_year_code: string;
  label: string;
  start_date: string;
  end_date: string;
}
export interface CourseUnitInfo {
  course_unit_code: string;
  course_unit_name: string;
}
export interface InternshipStats {
  locations_count: number;
  placements_count: number;
}
export interface StudentInternshipItem {
  internship: InternshipDetails;
  curriculum: CurriculumInfo;
  academic_year: AcademicYearInfo;
  ue: CourseUnitInfo;
  evaluator: any | null;
  stats: InternshipStats;
}
export interface InternshipApiResponse {
  items: StudentInternshipItem[];
  page: number;
  page_size: number;
  total: number;
}

//  TEACHER LOGIN GET AFFECTATION Table
export interface ITeacherInternship {
  internship_code: string;
  internship_type_code: string;
  title: string;
  objectives: string;
  skills_to_acquire: string;
  is_mandatory?: number;
  // status_code: InternshipStatusCodeType;
  notes?: string;
  evaluator_code?: string;
  course_unit_code: string;
  curriculum_code: string;
  academic_year_code: string;
  start_date: string;
  end_date: string;
  created_at?: string;
  updated_at?: string;
}
export interface IAcademicYear {
  academic_year_code: string;
  label: string;
  start_date: string;
  end_date: string;
}
export interface ICurriculum {
  curriculum_code: string;
  curriculum_name: string;
  study_level: string;
  program_code: string;
}
export interface ICourseUnit {
  course_unit_code: string;
  course_unit_name: string;
}
export interface IInternshipStats {
  locations_count: number;
  placements_count: number;
}
export interface ITeacherInternshipItem {
  academic_year: IAcademicYear;
  curriculum: ICurriculum;
  internship: ITeacherInternship;
  ue: ICourseUnit;
  stats: IInternshipStats;
  evaluator: any | null;
}
export interface ITeacherInternshipsResponse {
  items: ITeacherInternshipItem[];
  page: number;
  page_size: number;
  total: number;
}

// TEACHER EVALUATION FEEDBACK
export interface FeedbackGenerationResponse {
  code: string;
  error_code: string;
  message: string;
  exit: string;
  body: FeedbackBody;
}

export interface FeedbackBody {
  createdCampaigns: number;
  reusedCampaigns: number;
  createdResponses: number;
  totalPlacements: number;
  form_code: string;
  result_batch: FeedbackBatchItem[];
}
export interface FeedbackBatchItem {
  success: boolean;
  meta: FeedbackMeta;
  results: FeedbackResult[];
}
export interface FeedbackMeta {
  served_by: string;
  served_by_region: string;
  served_by_colo: string;
  served_by_primary: boolean;
  timings: {
    sql_duration_ms: number;
  };
  duration: number;
  changes: number;
  last_row_id: number;
  changed_db: boolean;
  size_after: number;
  rows_read: number;
  rows_written: number;
  total_attempts: number;
}

// Union type car le résultat peut être soit une Campagne, soit une Réponse
export interface FeedbackResult {
  // Propriétés pour une Campagne (Campaign)
  campaign_code?: string;
  form_code?: string;
  title?: string;
  start_date?: string;
  end_date?: string;
  audience_filter_json?: null | string;
  target_code?: string;
  target_level_code?: "INTERNSHIPS" | string;

  // Propriétés pour une Réponse (Response)
  response_code?: string;
  user_code?: string;
  status?: "OPEN" | "SUBMITTED" | string;
  submitted_at?: null | string;
}

/**
 * Interface utilitaire pour faciliter l'usage dans votre tableau
 * Sert à mapper un étudiant à sa réponse
 */
export interface StudentFeedbackMap {
  studentId: string;     // correspond au target_code
  responseCode: string;  // le code resp_... à utiliser pour l'évaluation
  campaignCode: string;  // le code camp_...
  status: string;        // OPEN ou SUBMITTED
}