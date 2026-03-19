/* eslint-disable @typescript-eslint/no-explicit-any */
// Real Data

// Success-rate
export interface PerformanceMetricBody {
  name: string;
  value: number;
  previousYear: number;
  trend: number;
  description: string;
}
export interface ApiResponse<T> {
  code: string;
  error_code: string;
  message: string;
  exit: string;
  body: T;
}
export type SuccessRateResponse = ApiResponse<PerformanceMetricBody>;

// Average-grade
export interface GeneralAverageBody {
  name: string;
  value: number;
  distribution: number[]; 
  description: string;
}
export type GeneralAverageResponse = ApiResponse<GeneralAverageBody>;

// Dropout-rate
export interface AttritionRateBody {
  name: string;
  value: number;
  threshold: number;
  // generation of breakdown (eg: { L1: 12, L2: 7 })
  breakdown: Record<string, number>; 
  description: string;
}
export type AttritionRateResponse = ApiResponse<AttritionRateBody>;

// Difficult-courses
// Creaed the interface for the details myself
export interface DifficultUeDetail {
  code: string;       
  label: string;  
  failureRate: number;
}
export interface DifficultUeBody {
  name: string;
  value: number;      
  details: DifficultUeDetail[]; 
  description: string;
}
export type DifficultUeResponse = ApiResponse<DifficultUeBody>;

// Absence-rate
export interface AbsenceRateBody {
  name: string;
  value: number;
  studentsExceedingThreshold: number;
  description: string;
}
export type AbsenceRateResponse = ApiResponse<AbsenceRateBody>;

// Student-at-risk
export interface AtRiskStudentsBody {
  name: string;
  value: number; 
}
export type AtRiskStudentsResponse = ApiResponse<AtRiskStudentsBody>;

// Director data
export interface EnrollmentEvolution {
  year: string;
  effectif: number;
}
export interface GeographicDistribution {
  region: string;
  nombre: number;
}
export interface Effectifs {
  total_etudiants_inscrits: number;
  taux_remplissage: number;
  evolution_5_ans: EnrollmentEvolution[];
  repartition_geographique: GeographicDistribution[];
}
export interface AcademicPerformance {
  taux_reussite_moyen_annee_precedente: number;
}
export interface HumanResources {
  ratio_etudiants_enseignant_permanent: number;
}
export interface FinancialHealth {
  taux_recouvrement_global: number;
}
export interface GlobalAuditBody {
  effectifs: Effectifs;
  performance_academique: AcademicPerformance;
  ressources_humaines: HumanResources;
  sante_financiere: FinancialHealth;
}
export type GlobalAuditResponse = ApiResponse<GlobalAuditBody>;

// Financial-data
export interface Collections {
  today: number;
  thisWeek: number;
  thisMonth: number;
}
export interface Debtor {
  student_name: string;
  debt: number;
}
export interface MonthlyFinancials {
  month: string;
  revenue: number;
  expenses: number;
}
export interface FinancialAuditBody {
  collections: Collections;
  revenueBreakdown: any[];
  unpaidAmount: number;
  topDebtors: Debtor[];
  revenueVsExpenses: MonthlyFinancials[];
  pendingBankTransfers: number;
}
export type FinancialAuditResponse = ApiResponse<FinancialAuditBody>;

//  Teacher-data
export interface ITodoStats {
  evaluations_to_grade: number;
  unread_forum_messages: number;
}

export interface IEvaluationStats {
  class_average: number | null;
  min: number | null;
  max: number | null;
}
//  Created this mysself sinc the array is empty
export interface IDailySchedule {
  id: string;
  subject: string;
  start_time: string;
  end_time: string;
  class_name: string;
}

export interface TeacherDashboardBody {
  teacher_user_code: string;
  teacher_name: string;
  my_day: IDailySchedule[]; 
  todo: ITodoStats;
  last_evaluation_stats: IEvaluationStats;
}
export type TeacherDashboardResponse = ApiResponse<TeacherDashboardBody>;

// Student-data
export interface IStudentFinancial {
  nextPaymentDue: string;
  nextPaymentAmount: number;
  totalBalance: number;
}
export interface IStudentAttendance {
  totalAbsenceHours: number;
  absencePercentage: number;
}
export interface IStudentDashboardBody {
  student_user_code: string;
  student_name: string;
  financial: IStudentFinancial;
  recentGrades: any[]; 
  attendance: IStudentAttendance;
  notifications: any[]; 
}
export type IStudentDashboardResponse = ApiResponse<IStudentDashboardBody>;

// academic-data
export interface IAcademicPerformanceBody {
  successRateByProgram: any[]; 
  lowestPerformingCourses: any[]; 
  absenteeismRate: number;
  studentsExceedingAbsenceThreshold: number;
  gradeCompletionRate: number;
  pendentStudentRequests: number;
}
export type IAcademicPerformanceResponse = ApiResponse<IAcademicPerformanceBody>;




//  Mock Data

export interface IDirectorDataFromManagementDashboard {
  effectifs: {
    total_etudiants_inscrits: number;
    enregistrement_total_etudiants: number;
    taux_remplissage: number;
    evolution_5_ans: {
      year: string;
      effectif: number;
    }[];
    repartition_geographique: {
      region: string;
      nombre: number;
    }[];
  };
  performance_academique: {
    taux_reussite_moyen_annee_precedente: number;
  };
  sante_financiere: {
    taux_recouvrement_global: number;
  };
  ressources_humaines: {
    ratio_etudiants_enseignant_permanent: number;
  };
}

export interface UEDifficile {
  rang: number;
  code: string;
  intitule: string;
  enseignant: string;
  tauxEchec: number;
  etudiants: number;
}

export interface AtRiskStudent {
  id: number;
  etudiant: string;
  niveau: string;
  absences: number;
  taux: number;
}

export interface KPIData {
  tauxReussite: {
    value: number;
    trend: number;
    previous: number;
  };
  moyenneGenerale: {
    value: number;
    distribution: number[];
  };
  tauxAbandon: {
    value: number;
    seuil: number;
    parNiveau: {
      L1: number;
      L2: number;
      L3: number;
    };
  };
  ueDifficulte: {
    count: number;
  };
}

export interface FiliereData {
  name: string;
  taux: number;
  objectif: number;
  etudiants: number;
}

export interface UEDifficile {
  rang: number;
  code: string;
  intitule: string;
  enseignant: string;
  tauxEchec: number;
  etudiants: number;
}