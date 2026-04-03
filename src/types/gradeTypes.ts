import { VERDICT_CODE } from "@/constant";

export type EvaluationKind = 'TP' | 'CC' | 'SN';

export interface TeacherCourse {
  id: string;
  name: string;
  code: string;
  filiere: string;
  niveau: string;
  studentsCount: number;
}

export interface Student {
  id: string;
  matricule: string;
  firstName: string;
  lastName: string;
}

export interface GradeEntry {
  id: string;
  courseId: string;
  studentId: string;
  matricule: string; // Added matricule field
  evaluation: EvaluationKind;
  value: number; // value on 20
  max: number;   // default 20
  date: string;  // ISO date
  comment?: string;
  studentName?: string; // For display purposes
}

export interface GradesStats {
  totalGrades: number;
  averageOn20: number;
  distinctStudents: number;
  pendingCount: number;
}


export interface IVerdict {
  enrollment_code: string;
  verdict_code: VERDICT_CODE;
  mention?: string;    // Optionnel car absent du deuxième objet
  jury_notes?: string; // Optionnel car absent du premier objet
}

export interface IAcademicCurriculumVerdicts {
  academic_year_code: string;
  curriculum_code: string;
  status: string;
  verdicts: IVerdict[];
}