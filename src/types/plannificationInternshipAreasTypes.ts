// CREATE A SPECIFIC INSTERNSHIP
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
}

// UPDATE 
export interface IUpdateInternshipPlanning {
  title: string;
  objectives?: string;
  skills_to_acquire?: string;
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

// CREATE AFFECTATION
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
  created_at: string;
  updated_at: string;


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
// 1. Core ITeacherInternship Details
export interface ITeacherInternship {
  internship_code: string;
  internship_type_code: string;
  title: string;
  objectives: string;
  skills_to_acquire: string;
  is_mandatory?: number;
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
// 3. The individual item structure
export interface ITeacherInternshipItem {
  academic_year: IAcademicYear;
  curriculum: ICurriculum;
  internship: IInternship;
  ue: ICourseUnit;
  stats: IInternshipStats;
  evaluator: any | null; // Based on your console, this can be null
}
// 4. The main Response Body (the "Object" in your console)
export interface ITeacherInternshipsResponse {
  items: ITeacherInternshipItem[];
  page: number;
  page_size: number;
  total: number;
}