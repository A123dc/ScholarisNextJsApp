/* eslint-disable @typescript-eslint/no-explicit-any */

import { gender, marital_statuses } from "@/constant";

// Interface pour les types de relation
export interface IRelative {
  relationship_type_code: string;
  person_code: string;
  first_name: string;
  last_name: string;
  phone_number: string;
  address: string;
  occupation: string;
}

// Interface pour le curriculum
export interface ICurriculum {
  curriculum_code: string;
  curriculum_name: string;
  study_level: string;
  program_code: string;
  program_name: string;
}

/**
 * Interface représentant un document téléchargé dans le système (ex: CNI, Acte de Naissance).
 * Ce schéma est basé sur l'objet JSON fourni.
 */
export interface IDocument {
    /** Code unique du contenu, souvent une combinaison de l'entité parente et du type de document. */
    content_code: string;

    /** Code identifiant le type de document (ex: 'CNI_RECTO', 'BIRTH_CERTIFICATE'). */
    type_code: string;

    /** Titre lisible du document pour l'affichage (ex: 'CNI Recto'). */
    title: string;

    /** URL où le document est stocké et peut être consulté. */
    content_url: string;

    /** Code de l'entité parente à laquelle ce document est lié (ex: le code de l'étudiant). */
    parent_code: string;

    /** Niveau ou contexte d'application du document (ex: 'STUDENT_APPLICATION'). */
    level_code: string;

    /** Statut actuel du document (ex: 'PENDING', 'VALIDATED', 'REFUSED'). */
    status_code: string;

    /** Description ou notes supplémentaires. Est null si non défini. */
    description: string | null;

    /** Métadonnées additionnelles sous forme d'objet JSON. Est null si non défini. */
    metadata: Record<string, any> | null;

    /** Date et heure de l'upload du document. */
    uploaded_at: string;

    /** Indicateur d'activité du document (1 pour actif, 0 pour inactif). */
    is_active: 1 | 0; // Utilisation de l'union type pour les booléens numériques
}

// Interface principale pour le détail de l'application
export interface IGetApplicationDetail {
  application_code: string;
  curriculum_code: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  place_of_birth: string;
  email: string;
  gender: string;
  region_code: string | null;
  department_code: string | null;
  arrondissement_code: string | null;
  village: string;
  education_level_code: string;
  ethnicity_code: string | null;
  marital_status_code: string | null;
  country: string | null;
  city: string | null;
  street: string | null;
  address_details: string | null;
  cni_number: string;
  cni_issue_date: string;
  cni_issue_location: string;
  application_status_code: string;
  submitted_at: string;
  processed_at: string;
  rejection_reason: string;
  phone_number: string;
  converted_to_user_code: string;
  processed_user_code: string;
  cirriculum: ICurriculum;
  relatives: IRelative[];
  documents: IDocument[];
}


interface IStudentCurriculum {
  curriculum_code: string;
  curriculum_name: string;
  study_level: string;
  program_code: string;
  program_name: string;
}

export interface IGetStudentDetail {
  user_code: string;
  curriculum_code: string;
  student_status_code: string;
  student_number: string;
  status_code: string;
  enrollment_date: string;
  education_level_code: string;
  financial_status: string;
  academic_year_code: string;
  user_name: string;
  email: string;
  first_name: string;
  gender: string;
  last_name: string;
  other_email: string | null;
  other_phone: string | null;
  phone_number: string;
  country: string | null;
  city: string | null;
  street: string | null;
  address_details: string | null;
  avatar_url: string | null;
  place_of_birth: string | null;
  date_of_birth: string | null;
  ethnicity_code: string | null;
  marital_status_code: string | null;
  cni_number: string | null;
  cni_issue_date: string | null;
  cni_issue_location: string | null;
  is_verified: number;
  created_at: number;
  updated_at: number;
  last_login_at: number;
  cirriculum: IStudentCurriculum;
}

export type Role = {
  name: string;
  description: string;
  users: number;
  permissions: string[];
};


export interface EnrollmentHistory {
  enrollment_code: string;
  student_user_code: string;
  academic_year_code: string;
  curriculum_code: string;
  status_code: string;
  enrollment_date: string;
  notes: string;
  financial_status?: string;
  academic_year?: {
    academic_year_code: string;
    year_code: string;
    start_date: string;
    end_date: string;
    status_code: string;
  };
  cirriculum?: {
    curriculum_code: string;
    curriculum_name: string;
    study_level: string;
    program_code: string;
    program_name: string;
  };
  curriculum_name?: string;
  program_name?: string;
  program_code?: string;
  study_level?: string;
}

export interface ReenrollmentEligibility {
  isEligible: boolean;
  message: string;
  loading: boolean;
  error: string | null;
  lastEnrollment?: {
    academic_year_code: string;
    curriculum_code: string;
    status: string;
  };
  requirements: {
    hasOutstandingFees: boolean;
    hasCompletedPreviousYear: boolean;
    isAccountActive: boolean;
  };
}

/**
 * Représente la structure d'une candidature d'étudiant pour une importation en masse.
 */
export interface IImportStudentApplicationInBulkJSON {
  /** Code du cursus ou programme auquel l'étudiant postule (requis). */
  curriculum_code: string;

  /** Nom de famille de l'étudiant (requis). */
  last_name: string;

  /** Numéro matricule ou numéro d'identification de l'étudiant (requis). */
  student_number: string;

  /** Sexe de l'étudiant (requis). */
  gender: 'MALE' | 'FEMALE' | string;

  /** Date de naissance au format AAAA-MM-JJ (requis). */
  date_of_birth: string;

  /** Lieu de naissance de l'étudiant (requis). */
  place_of_birth: string;

  // --- Champs Optionnels ---

  /** Prénom de l'étudiant (optionnel). */
  first_name?: string;

  /** Adresse e-mail de l'étudiant (optionnel). */
  email?: string;

  /** Numéro de téléphone, format international recommandé (optionnel). */
  phone_number?: string;
}


export interface IGetEnrolledStudent {
  enrollment_code: string;
  student_user_code: string;
  academic_year_code: string;
  curriculum_code: string;
  status_code: string;
  enrollment_date: string; // format ISO (ex: "2025-09-01")
  notes: string | null;
  user_code: string;
  first_name: string;
  last_name: string;
  place_of_birth: string | null;
  date_of_birth: string | null;
  gender: 'MALE' | 'FEMALE' | string; // selon les valeurs possibles dans ton système
  student_number: string;
  inscription_paid: boolean;
}


export interface IHireExistingStaff {
  password_plaintext: string;       // mot de passe en clair (gérer avec prudence)
  email: string;
  other_email?: string | null;

  first_name: string;
  last_name: string;
  gender?: gender;
  phone_number: string;
  other_phone?: string | null;

  job_title: string;
  department?: string | null;
  hiring_date: string; 
  staff_number: string;             // ISO date string, ex: "2023-08-15"

  salary?: number | null;

  country?: string | null;
  city?: string | null;
  address_details?: string | null;

  avatar_url?: string | null;

  place_of_birth?: string | null;
  date_of_birth?: string | null;    // ISO date string

  ethnicity_code?: string | null;
  marital_status_code?: marital_statuses | string | null;

  cni_number?: string | null;
  cni_issue_date?: string | null;   // ISO date string
  cni_issue_location?: string | null;
}

export interface ICreatedStaffUser {
  email: string;
  first_name: string;
  last_name: string;
  gender: gender | string;
  phone_number: string;
  job_title: string;
  hiring_date: string;
  salary: number;
  password_plaintext: string;
  user_name: string;
  user_code: string;
  secret: string;
}

export interface IUserDetailedInfo {
  user_code: string;
  roles: string[];
  user_name: string;
  email: string;
  first_name: string;
  gender: "MALE" | "FEMALE" | string;
  last_name: string;
  other_email?: string | null;
  other_phone?: string | null;
  phone_number?: string | null;
  country?: string | null;
  city?: string | null;
  street?: string | null;
  address_details?: string | null;
  status_code: "ACTIVE" | "INACTIVE" | string;
  avatar_url?: string | null;
  place_of_birth?: string | null;
  date_of_birth?: string | null;
  ethnicity_code?: string | null;
  marital_status_code?: "SINGLE" | "MARRIED" | string;
  cni_number?: string | null;
  cni_issue_date?: string | null;
  cni_issue_location?: string | null;
  is_verified: number;
  created_at: number;
  updated_at: number;
  last_login_at?: number | null;
  job_title?: string | null;
  department?: string | null;
  hiring_date?: string | null;
  salary?: number | null;
  data: {
    profiles: string[];
    student?: {
      user_code: string;
      curriculum_code: string;
      student_number: string;
      status_code: string;
      enrollment_date: string;
      education_level_code: string;
      financial_status: string;
      academic_year_code: string;
    };
  };
}





export interface IGetStudentReport {
  student: {
    user_code: string;
  };
  enrollment_details: {
    enrollment_code: string;
    student_user_code: string;
    academic_year_code: string;
    curriculum_code: string;
    status_code: string;
    enrollment_date: string;
    notes?: string | null;
    start_date?: string | null;
    end_date?: string | null;
  };
  annual_result: {
    enrollment_code: string;
    verdict_code: string;
    mention?: string | null;
    jury_notes?: string | null;
    status_code?: string | null;
    recorded_by_user_code?: string | null;
    academic_year_code: string;
    curriculum_code: string;
    published_at?: string | null;
    result_code?: string | null;
  };
  grades_by_schedule: IGradesBySchedule[];
}

export interface IGradesBySchedule {
  schedule_code: string;
  academic_year_code: string;
  sequence_code: string;
  unique_code: string;
  start_date: string;
  end_date: string;
  status_code: string;
  sequence_name: string;
  curriculum_code: string;
  grades_by_module: IGradesByModule[];
}

export interface IGradesByModule {
  module_name: string;
  schedule_code: string;
  result: string | null;
  details: IGradeDetail[];
}

export interface IGradeDetail {
  score: number;
  grade_status: string;
  comments?: string | null;
  evaluation_title: string;
  evaluation_date: string;
  max_score: number;
  coefficient: number;
  evaluation_type: string;
  evaluation_type_code: string;
  course_unit_name: string;
  course_unit_code: string;
  schedule_code: string;
  module_name: string;
  module_code: string;
  graded_by_first_name?: string | null;
  graded_by_last_name?: string | null;
  graded_by_phone_number?: string | null;
}

export interface ISelfUpdate {
  // Champs optionnels ou obligatoires selon ton besoin
  last_name: string;
  phone_number: string;
  other_email?: string;
  other_phone?: string;
  country: string;
  city: string;
  address_details?: string;
  avatar_url?: string;
  place_of_birth?: string;
  date_of_birth?: string; // format "YYYY-MM-DD"
  ethnicity_code?: string;

  // Champs facultatifs actuellement commentés
  marital_status_code?: string;
  cni_number?: string;
  cni_issue_date?: string; // format "YYYY-MM-DD"
  cni_issue_location?: string;
}


export interface IResetPassword {
  "email": string,
  "otp": string,
  "newPassword": string
}