// MOCK INTERFACES
export interface Student {
  id: string;
  name: string;
  level: string;
  email: string;
  completedInternships: string[];
  isAssigned: boolean;
  gpa?: number;
}
export interface InternshipSite {
  id: string;
  name: string;
  hospital: string;
  specialty: string;
  capacity: number;
  currentOccupancy: number;
  assignedStudents: string[];
  supervisor: string;
  location: string;
}
export interface Assignment {
  id: string;
  studentId: string;
  studentName: string;
  level: string;
  internshipType: string;
  siteId: string;
  siteName: string;
  startDate: string;
  endDate: string;
  status: "planned" | "ongoing" | "completed" | "validated";
  evaluation?: number;
}
export interface TimelineBlock {
  id: string;
  level: string;
  internshipType: string;
  startMonth: number;
  endMonth: number;
  studentsCount: number;
  sitesCount: number;
  color: string;
}





// REAL INTERFACES

// Get the student List in the Affectation tab 2.
export interface ICurriculum {
  curriculum_code: string;
  curriculum_name: string;
  program_code: string;
  program_name: string;
  study_level: string;
}
export interface IPlannificationStudent {
  user_code: string;
  student_number: string;

  first_name: string;
  last_name: string;
  avatar_url: string | null;

  email: string;
  other_email: string;
  phone_number: string;
  other_phone: string;

  date_of_birth: string;
  place_of_birth: string;

  marital_status_code: string | null;
  ethnicity_code: string | null;

  cni_number: string;
  cni_issue_date: string;
  cni_issue_location: string;

  address_details: string;
  city: string;
  country: string;

  curriculum_code: string;
  cirriculum: ICurriculum;

  status_code: string;

  created_at: number;
  updated_at: number;
  last_login_at: number | null;
}

// Get the list of student affectation tab 4

export interface IAffectationPlannificationInternshipArea {
  created_at: string;
  start_date: string;
  end_date: string;
  final_grade: number | null;

  inscription_id: number;
  ue_id: number;

  location_id: string;
  placement_id: string;
  student_user_code: string;

  status: string;
}

