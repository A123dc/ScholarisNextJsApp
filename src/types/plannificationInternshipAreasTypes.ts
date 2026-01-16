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