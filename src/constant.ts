import type { ComponentType } from "react";
import {
  Archive,
  AlertCircle,
  CheckCircle2,
  Clock,
  UserPlus,
  XCircle,
} from "lucide-react";
import { ApplicationStatus, PlanificationStatus } from "./types/teacherTypes";

export type gender = 'FEMALE' | 'MALE';
export type ACTION = 'CREATE' | 'UPDATE' | 'DELETE' | 'DESACTIVATE' | 'ACTIVATE';

export const MARITAl_STATUS = [
  { label: "Célibataire", value: "SINGLE" },
  { label: "Marié(e)", value: "MARRIED" },
  { label: "Divorcé(e)", value: "DIVORCED" },
  { label: "Veuf(ve)", value: "WIDOWED" },
];


export const APPLICATION_STATUS = [
  { value: ApplicationStatus.PENDING, label: "En attente" },
  { value: ApplicationStatus.INTERVIEW, label: "Entretien" },
  { value: ApplicationStatus.ACCEPTED, label: "Accepté" },
  { value: ApplicationStatus.REJECTED, label: "Refusé" },
  { value: ApplicationStatus.DRAFT, label: "Brouillon" },
  { value: ApplicationStatus.ALL, label: "Tout" }
];

export const PLANIFICATION_FILTER = [
  { value: PlanificationStatus.CURRICULUM, label: "Curriculum" },
  { value: PlanificationStatus.TEACHER, label: "Enseignant" },
  { value: PlanificationStatus.RESSOURCE, label: "Ressource" },
];

export const INSTALLMENT_TYPES_LIST = [
  {
    "value": "INSCRIPTION",
    "title": "Frais d'Inscription",
    order: 1,
  },
  {
    "value": "TRANCHE_1",
    "title": "Première Tranche Scolarité",
    order: 2,
  },
  {
    "value": "TRANCHE_2",
    "title": "Deuxième Tranche Scolarité",
    order: 3,
  }
]


export const USER_ROLE = [
  {
      "role_code": "ADMIN_SUPER",
      "description": "Full system access, including ownership/promoter level decisions.",
      "is_active": 1,
      "title": "Super Administrateur"
  },
  {
      "role_code": "ADMIN_HR",
      "description": "Manages employee lifecycle (hiring, contracts, leave).",
      "is_active": 1,
      "title": "Administrateur RH"
  },
  {
      "role_code": "ADMIN_ACADEMIC",
      "description": "Manages student lifecycle and all curriculum data.",
      "is_active": 1,
      "title": "Administrateur Académique"
  },
  {
      "role_code": "FINANCE",
      "description": "Manages payroll, fees, and financial records.",
      "is_active": 1,
      "title": "Comptable / Service Financier"
  },
  {
      "role_code": "DEPT_HEAD",
      "description": "Managerial role for initiating recruitment and evaluating staff.",
      "is_active": 1,
      "title": "Chef de Département"
  },
  {
      "role_code": "TEACHER",
      "description": "Manages courses, students, and grades.",
      "is_active": 1,
      "title": "Enseignant"
  },
  {
      "role_code": "STUDENT",
      "description": "Access to personal academic dossier and portal.",
      "is_active": 1,
      "title": "Étudiant"
  },
  {
      "role_code": "STAFF",
      "description": "General non-teaching, non-admin employee role.",
      "is_active": 1,
      "title": "Personnel / Collaborateur"
  }
];

export const USER_TABLE_HEADERS = [
  "Utilisateur",
  "Rôles",
  "Statut",
  "Dernière connexion",
  "Actions",
];

export const CALENDAR_COLORS = ["success", "danger", "primary", "warning", "purple", "pink", "teal"];



export enum relationship_types {
    FATHER,
    MOTHER,
    SPOUSE,
    GUARDIAN,
    EMERGENCY_CONTACT
}; 


export enum student_statuses {
    ENROLLED,
    SUSPENDED,
    GRADUATED,
    DROPPED_OUT,
    TRANSFERRED,
    PROMOTED,
    REPEATING
}



export enum teacher_types{
    PERMANENT,
    PART_TIME,
    CONTRACTOR,
    GUEST
}


export enum employment_statuses{
    ACTIVE,
    INACTIVE,
    ON_LEAVE,
    RETIRED,
    RESIGNED
}

export enum contract_types {
    PERMANENT,
    FIXED_TERM,
    PART_TIME,
    INTERNSHIP
}



export enum application_statuses{
    DRAFT,
    SUBMITTED,
    IN_PROGRESS,
    APPROVED,
    REJECTED,
    CONVERTED,
    CANCELED
}


export enum marital_statuses{
	SINGLE,
	MARRIED,
	DIVORCED,
	WIDOWED
}

export enum account_statuses{
	PENDING,
	ACTIVE,
	SUSPENDED,
	CLOSED
}

export enum USER_ROLES {
	ADMIN_SUPER,
	ADMIN_HR,
	ADMIN_ACADEMIC,
	FINANCE,
	DEPT_HEAD,
	TEACHER,
	STUDENT,
	STAFF
}

 
export enum assignment_statuses{
	PENDING,
	ACTIVE,
	REVOKED,
	INACTIVE
}


export enum object_levels{
	USER,
	STUDENT,
	TEACHER,
	STAFF,
	STUDENT_APPLICATION,
	TEACHER_APPLICATION,
	JOB_OFFER,
	ACADEMIC_PROGRAM,
	PROGRAM_CURRICULUM,
	MODULE,
	COURSE_UNIT,
	ENTRY_REQUEST,
	CANDIDATURE,
	JOB
}

 
export enum approval_statuses{
	DRAFT,
	PENDING,
	APPROVED,
	DECLINED,
	CANCEL,
	ACTIVE,
	ARCHIVED,
	DELETED
}

 

export enum base_statuses{
	ACTIVE,
	PENDING,
	ARCHIVED,
	INACTIVE,
	CANCEL,
	ERROR,
	SENT,
	READ
}

 
export enum content_types {
	DOCUMENT,
	CV,
	CNI_VERSO,
	CNI_RECTO,
	SELFIE,
	BIRTH_CERTIFICATE
}


// Grades Entry Constants
export const GRADES_ENTRY_CONSTANTS = {
  PAGE_TITLE: "Gestion des Notes",
  PAGE_DESCRIPTION: "Saisie et suivi des évaluations de vos étudiants",
  BUTTONS: {
    EXPORT: "Exporter",
    IMPORT: "Importer", 
    SAISIE_UE: "Saisie par UE",
    SAISIR_NOTE: "Saisir note"
  },
  TABS: {
    MATIERES: "Matières",
    SAISIE: "Saisie"
  },
  STATS: {
    TOTAL_GRADES: "Total notes",
    AVERAGE: "Moyenne générale",
    EVALUATED_STUDENTS: "Étudiants évalués", 
    PENDING: "En attente"
  },
  COURSE_LIST_TITLE: "Liste des matières enseignées"
} as const;


export const UESELECTION_CONSTANTS = {
  TITLE: "Saisir des Notes",
  SUBTITLE: "Saisie des notes par unité d'enseignement",
  HEADER: {
    BACK: "Retour",
    RESET: "Réinitialiser",
    SAVE: "Sauvegarder"
  },
  FORM: {
    TITLE: "Sélection de l'Unité d'Enseignement",
    DESCRIPTION: "Choisissez la filière, le niveau et l'UE pour saisir les notes",
    FIELDS: {
      FILIERE: {
        LABEL: "Filière",
        PLACEHOLDER: "Sélectionnez une filière"
      },
      NIVEAU: {
        LABEL: "Niveau",
        PLACEHOLDER: "Sélectionnez un niveau"
      },
      UE: {
        LABEL: "Unité d'Enseignement",
        PLACEHOLDER: "Sélectionnez une UE"
      }
    }
  }
} as const;


export type Variant =
  | "info"
  | "danger"
  | "warning"
  | "success"
  | "neutral"
  | "draft"
  | "pending"
  | "approved"
  | "progress"
  | "special"
  | "canceled"
  | "refunded";


export interface ColorConfig {
  lightBg: string;
  gradient: string;
  hover?: string;
  active?: string;
  dark?: string;
  text: string;
}

export const colorVariants: Record<Variant, ColorConfig> = {
  info: {
    lightBg: "bg-blue-50",
    gradient: "bg-gradient-to-r from-blue-600 to-blue-500",
    hover: "hover:from-blue-700 hover:to-blue-600",
    active: "active:from-blue-800 active:to-blue-700",
    dark: "dark:from-blue-700 dark:to-blue-600",
    text: "text-blue-600",
  },
  danger: {
    lightBg: "bg-red-50",
    gradient: "bg-gradient-to-r from-red-600 to-red-500",
    hover: "hover:from-red-700 hover:to-red-600",
    active: "active:from-red-800 active:to-red-700",
    dark: "dark:from-red-700 dark:to-red-600",
    text: "text-red-600",
  },
  warning: {
    lightBg: "bg-yellow-50",
    gradient: "bg-gradient-to-r from-yellow-500 to-yellow-400",
    hover: "hover:from-yellow-600 hover:to-yellow-500",
    active: "active:from-yellow-700 active:to-yellow-600",
    dark: "dark:from-yellow-600 dark:to-yellow-500",
    text: "text-yellow-600",
  },
  success: {
    lightBg: "bg-green-50",
    gradient: "bg-gradient-to-r from-green-600 to-green-500",
    hover: "hover:from-green-700 hover:to-green-600",
    active: "active:from-green-800 active:to-green-700",
    dark: "dark:from-green-700 dark:to-green-600",
    text: "text-green-600",
  },
  neutral: {
    lightBg: "bg-gray-50",
    gradient: "bg-gradient-to-r from-gray-600 to-gray-500",
    hover: "hover:from-gray-700 hover:to-gray-600",
    active: "active:from-gray-800 active:to-gray-700",
    dark: "dark:from-gray-700 dark:to-gray-600",
    text: "text-gray-700",
  },

  // Nouveaux variants basés sur tes statuts
  draft: {
    lightBg: "bg-gray-100",
    gradient: "bg-gradient-to-r from-gray-500 to-gray-400",
    hover: "hover:from-gray-600 hover:to-gray-500",
    active: "active:from-gray-700 active:to-gray-600",
    dark: "dark:from-gray-700 dark:to-gray-500",
    text: "text-gray-600",
  },
  pending: {
    lightBg: "bg-yellow-100",
    gradient: "bg-gradient-to-r from-yellow-500 to-yellow-400",
    hover: "hover:from-yellow-600 hover:to-yellow-500",
    active: "active:from-yellow-700 active:to-yellow-600",
    dark: "dark:from-yellow-700 dark:to-yellow-500",
    text: "text-yellow-600",
  },
  approved: {
    lightBg: "bg-green-100",
    gradient: "bg-gradient-to-r from-green-600 to-green-500",
    hover: "hover:from-green-700 hover:to-green-600",
    active: "active:from-green-800 active:to-green-700",
    dark: "dark:from-green-700 dark:to-green-600",
    text: "text-green-600",
  },
  progress: {
    lightBg: "bg-blue-100",
    gradient: "bg-gradient-to-r from-blue-600 to-blue-500",
    hover: "hover:from-blue-700 hover:to-blue-600",
    active: "active:from-blue-800 active:to-blue-700",
    dark: "dark:from-blue-700 dark:to-blue-600",
    text: "text-blue-600",
  },
  special: {
    lightBg: "bg-purple-100",
    gradient: "bg-gradient-to-r from-purple-600 to-purple-500",
    hover: "hover:from-purple-700 hover:to-purple-600",
    active: "active:from-purple-800 active:to-purple-700",
    dark: "dark:from-purple-700 dark:to-purple-600",
    text: "text-purple-700",
  },
  canceled: {
    lightBg: "bg-red-100",
    gradient: "bg-gradient-to-r from-red-600 to-red-500",
    hover: "hover:from-red-700 hover:to-red-600",
    active: "active:from-red-800 active:to-red-700",
    dark: "dark:from-red-700 dark:to-red-600",
    text: "text-red-600",
  },
  refunded: {
    lightBg: "bg-gray-200",
    gradient: "bg-gradient-to-r from-gray-500 to-gray-400",
    hover: "hover:from-gray-600 hover:to-gray-500",
    active: "active:from-gray-700 active:to-gray-600",
    dark: "dark:from-gray-700 dark:to-gray-600",
    text: "text-gray-800",
  },
};

export const RESSOURCE_TYPES_LIST = [
  {
    type_code: "AMPHITHEATER",
    title: "Amphithéâtre / Lecture Hall",
  },
  {
    type_code: "OFFICE",
    title: "Bureau / Office",
  },
  {
    type_code: "LABORATORY",
    title: "Laboratoire / Laboratory",
  },
  {
    type_code: "MEETING_ROOM",
    title: "Salle de Réunion / Meeting Room",
  },
  {
    type_code: "TD_ROOM",
    title: "Salle de TD / Tutorial Room",
  },
];

export const ABSENCE_STATUS_LIST = [
  {
    status_code: "UNJUSTIFIED",
    label: "Non justifiée",
    variant: "danger",
  },
  {
    status_code: "JUSTIFIED",
    label: "Justifiée",
    variant: "success",
  },
  {
    status_code: "PENDING_REVIEW",
    label: "En attente",
    variant: "pending",
  },
] as const;


export const SESSION_STATUS_TERMINATED = "TERMINATED"; 


export const CONTRACT_OPTIONS = [
    { code: "PERMANENT", label: "CDI (Permanent)" },
    { code: "FIXED_TERM", label: "CDD (Fixed Term)" },
    { code: "PART_TIME", label: "Temps Partiel" },
    { code: "INTERNSHIP", label: "Stage (Internship)" },
];

export const STATUS_OPTIONS = [
    { code: "ACTIVE", label: "Active" },
    { code: "INACTIVE", label: "Inactive" },
    {  code: "CLOSED", label: "Closed" },
];

export enum RequiredDocumentCode {
    PASSPORT = 'PASSPORT',
    BIRTH_CERTIFICATE = 'BIRTH_CERTIFICATE',
    HIGHEST_DEGREE_DIPLOMA = 'HIGHEST_DEGREE_DIPLOMA',
    TRANSCRIPTS = 'TRANSCRIPTS',
    TEACHING_CERTIFICATE = 'TEACHING_CERTIFICATE',
    CV_RESUME = 'CV_RESUME',
    REFERENCE_LETTER = 'REFERENCE_LETTER',
    EMPLOYMENT_CERTIFICATE = 'EMPLOYMENT_CERTIFICATE',
    CRIMINAL_RECORD = 'CRIMINAL_RECORD',
    MEDICAL_CLEARANCE = 'MEDICAL_CLEARANCE',
    COVER_LETTER = 'COVER_LETTER',
    PHOTO_PASSPORT = 'PHOTO_PASSPORT',
    CNI_RECTO = 'CNI_RECTO',
    CNI_VERSO = 'CNI_VERSO',
}

export enum Specialty {
  CARDIOLOGY = "Cardiologie",
  PEDIATRICS = "Pédiatrie",
  GENERAL_SURGERY = "Chirurgie Générale",
  MEDICAL_IMAGING = "Imagerie Médicale",
  HOSPITAL_PHARMACY = "Pharmacie Hospitalière",
  NURSING_CARE = "Soins Infirmiers",
  INTERNAL_MEDICINE = "Médecine Interne",
  OBSTETRICS_GYNECOLOGY = "Gynécologie-Obstétrique",
  ANESTHESIA_REANIMATION = "Anesthésie-Réanimation",
  EMERGENCY = "Urgences",
}

export enum Level{
  LEVEL_1 = "Niveau 1",
  LEVEL_2= "Niveau 2",
  LEVEL_3= "Niveau 3",
  LEVEL_4= "Niveau 4",
  LEVEL_5= "Niveau 5",

}
export enum Month{
  JANUARY = "January",
  FEBRUARY = "February",
  MARCH = "March",
  APRIL = "April",
  MAY = "May",
  JUNE = "June",
  JULY = "July",
  AUGUST = "August",
  SEPTEMBER = "September",
  OCTOBER = "October",
  NOVEMBER = "November",
  DECEMBER = "December",

}

export enum REQUEST_TYPES {
  TRANSCRIPT = "Transcript Request",
  ENROLLMENT_CERT = "Enrollment Certificate",
  ID_UPDATE = "ID / Profile Update",
  ADMIN_DOC = "Administrative Document",
  SCHOLARSHIP_ATTESTATION = "Scholarship Attestation",
  FINANCE_PAYMENT_ISSUE = "Finance Payment Issue",
  TECH_ACCESS_ISSUE = "Technical Access Issue",
}

export type request_status = "IN_PROGRESS" | "ARCHIVED" | "AWAITING_STUDENT" | "RESOLVED" | "REJECTED";
export enum RelationshipType {
  EMERGENCY_CONTACT = "EMERGENCY_CONTACT",
  GUARDIAN = "GUARDIAN",
  FATHER = "FATHER",
  MOTHER = "MOTHER",
  SPOUSE = "SPOUSE",
  CONTACT_POINT = "CONTACT_POINT",
  CONTACT = "CONTACT",
}


export const RelationshipLabels: Record<RelationshipType, string> = {
  [RelationshipType.EMERGENCY_CONTACT]: "Contact d'urgence",
  [RelationshipType.GUARDIAN]: "Gardien",
  [RelationshipType.FATHER]: "Père",
  [RelationshipType.MOTHER]: "Mère",
  [RelationshipType.SPOUSE]: "Conjoint(e)",
  [RelationshipType.CONTACT_POINT]: "Point de contact",
  [RelationshipType.CONTACT]: "Contact",
};

export enum InternshipType {
  ACADEMIC = "ACADEMIQUE",
  PROFESSIONAL = "PERFECTIONEMENT"
}
export const InternshipTypeOptions = [
  { label: "Stage Académique", value: InternshipType.ACADEMIC },
  { label: "Stage de Perfectionement", value: InternshipType.PROFESSIONAL },
  { label: "Stage de Passage", value: "PASSAGE" },
];


export enum timesheet_statuses {
    DRAFT = "DRAFT",
    SUBMITTED = "SUBMITTED",
    APPROVED = "APPROVED",
    REJECTED = "REJECTED"
}



export const ACADEMIC_RESULTS_STATUS = [
  { value: "ENROLLED", label: "ENROLLED" },
    { value: "PROMOTED", label: "PROMOTED" },
    { value: "REPEATING", label: "REPEATING" },
];

export const CASE_STATUS_LIST = [
  { value: "ACTIVE", label: "Actif", color: "success" },
  { value: "CLOSED", label: "Clôturé", color: "neutral" },
];

export const APPLICATION_STUDEENT_STATUS = [
  { code: "DRAFT", label: "Brouillon" },
  { code: "SUBMITTED", label: "Soumis" },
  { code: "IN_PROGRESS", label: "En cours" }, 
  { code: "APPROVED", label: "Approuvé" },
  { code: "REJECTED", label: "Rejeté" },
  { code: "PRESELECTED", label: "Présélectionné" },
  { code: "CONVERTED", label: "Converti" },
  { code: "CANCELED", label: "Annulé" },
];

export const ACTUAL_STUDENT_STATUS = [
  { code: "ENROLLED", label: "Inscrit" },
  { code: "SUSPENDED", label: "Suspendu" },
  { code: "DROPPED_OUT", label: "Abandon" },
  { code: "TRANSFERRED", label: "Transféré" },
  { code: "ADMITTED_NOT_ENROLLED", label: "Admis non inscrit" },
  { code: "PROMOTED", label: "Promu" },
  { code: "REPEATED", label: "Redoublant" },
  { code: "DEFERRED", label: "Reporté" },
  { code: "REPORTED", label: "Signalé" },
  { code: "GRADUATED", label: "Diplômé" },
  { code: "EXPELLED", label: "Expulsé" },
  { code: "WITHDRAWN", label: "Retiré" },
];

export const EXPENSES_STATUS = [
  {code: "APPROVED", label: "Approuvé"},
  {code: "REJECTED", label: "Rejeté"},
  {code: "PAID", label: "Payé"},
]

export type VERDICT_CODE = 
  | 'PROMOTED' 
  | 'REPEATING' 
  | 'GRADUATED' 
  | 'EXPELLED' 
  | 'WITHDRAWN'

export type PUBLISH_STATUS = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export type GENDER = 'MALE' | 'FEMALE' | 'OTHER';
export type ENROLLMENT_STATUS = 'ENROLLED' | 'WITHDRAWN' | 'SUSPENDED';


export type PV_STATUS = 'DRAFT' | 'SUBMITTED' | 'ENTRY_COMPLETE';

export type STUDENT_ANNUAL_RESULT_STATUS = 'CALCULATED' | 'JURY_VERIFIED' | 'PUBLISHED' | 'VALIDATED' | 'RETAKE' | 'FAILED';

/** Libellés des codes de type de requête (admin — liste des demandes) */
export const requestTypeLabels: Record<string, string> = {
  ADMIN_DOC: "Document administratif",
  TRANSCRIPT: "Relevé de notes",
  ENROLLMENT_CERT: "Certificat d'inscription",
  DOCUMENT_REQUEST: "Demande de document",
  TECHNICAL_SUPPORT: "Support technique",
  SCHEDULING: "Planification",
  ABSENCE: "Absence",
  EXAM: "Examen",
  INTERNSHIP: "Stage",
  ENROLLMENT: "Inscription",
  SCHOLARSHIP: "Bourse",
  OTHER: "Autre",
};

export type AdminRequestStatusUiConfig = Record<
  string,
  { label: string; color: string; icon: ComponentType<{ className?: string }> }
>;

/** Affichage des statuts de requête (badges, confirmations) */
export const REQUEST_STATUS_CONFIG: AdminRequestStatusUiConfig = {
  SUBMITTED: {
    label: "En attente",
    color:
      "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-700",
    icon: Clock,
  },
  IN_PROGRESS: {
    label: "En cours",
    color:
      "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700",
    icon: AlertCircle,
  },
  AWAITING_STUDENT: {
    label: "En attente de l'étudiant",
    color:
      "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-700",
    icon: UserPlus,
  },
  RESOLVED: {
    label: "Résolue",
    color:
      "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700",
    icon: CheckCircle2,
  },
  REJECTED: {
    label: "Refusée",
    color:
      "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700",
    icon: XCircle,
  },
  ARCHIVED: {
    label: "Archivée",
    color:
      "bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600",
    icon: Archive,
  },
  CLOSED: {
    label: "Fermée",
    color:
      "bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600",
    icon: Archive,
  },
};


export const SESSION_STATUS_LIST = [
  { value: "PLANNED", label: "Planifié" },
  { value: "CONFIRMED", label: "Confirmé" },
  { value: "IN_PROGRESS", label: "En cours" },
  { value: "COMPLETED", label: "Terminé" },
  { value: "CANCELLED", label: "Annulé" },
  { value: "TERMINATED", label: "Terminé" },
];

/** Statuts de session pour lesquels l'annulation depuis la planification n'est pas permise */
export const SESSION_STATUSES_NON_ANNULABLES = [
  "CONFIRMED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
  "TERMINATED",
] as const;


export enum InternshipStatusCode {
  FEBACK_GENERATED = "FEBACK_GENERATED",
  DONE = "DONE",
  PLANNED = "PLANNED",
}

export type InternshipStatusCodeType =  'FEBACK_GENERATED' | 'DONE' | 'PLANNED'

export function isSessionCancellationBlocked(
  statusCode: string | null | undefined,
): boolean {
  if (!statusCode) return false;
  return (SESSION_STATUSES_NON_ANNULABLES as readonly string[]).includes(statusCode);
}

const SESSION_CANCELLATION_BLOCKED_TOAST: Record<
  (typeof SESSION_STATUSES_NON_ANNULABLES)[number],
  { message: string; description: string }
> = {
  CONFIRMED: {
    message: "Annulation refusée",
    description:
      "Cette session est confirmée : elle ne peut plus être annulée depuis la planification.",
  },
  IN_PROGRESS: {
    message: "Annulation refusée",
    description:
      "La session a déjà commencé : l'annulation n'est plus possible depuis le calendrier.",
  },
  COMPLETED: {
    message: "Annulation refusée",
    description:
      "Cette session est terminée : elle ne peut plus être annulée.",
  },
  CANCELLED: {
    message: "Action inutile",
    description: "Cette session est déjà annulée.",
  },
  TERMINATED: {
    message: "Annulation refusée",
    description:
      "Cette session est clôturée (statut terminé côté système) et ne peut plus être annulée.",
  },
};

/** Texte de toast d'erreur lorsque l'annulation est interdite pour ce statut ; null si l'annulation est autorisée. */
export function getSessionCancellationBlockedToast(
  statusCode: string | null | undefined,
): { message: string; description: string } | null {
  if (!statusCode || !isSessionCancellationBlocked(statusCode)) {
    return null;
  }
  const known = SESSION_CANCELLATION_BLOCKED_TOAST[statusCode as (typeof SESSION_STATUSES_NON_ANNULABLES)[number]];
  if (known) return known;
  return {
    message: "Annulation refusée",
    description: `Le statut « ${statusCode} » ne permet pas d'annuler cette session.`,
  };
}


// @/constants/paymentConstants.ts
export const PAYMENT_METHODS = [
  // { value: "CASH", label: "Espèces" },
  { value: "OM", label: "Orange Money (OM)" },
  { value: "MOMO", label: "MTN Mobile Money (MoMo)" },
  // { value: "BANK_TRANSFER", label: "Virement Bancaire" },
  // { value: "CHECK", label: "Chèque" },
] as const;

export const TEACHER_CONTRAT_CODE = [
  {value: "PERMANENT", label: "permanent(e)"}
]

export const TEACHER_STATUT = [
  {value: "ACTIVE", label: "Actif"}
]

export type PaymentMethodValue = typeof PAYMENT_METHODS[number]["value"];

export enum UserRole {
  ADMIN_SUPER = 'ADMIN_SUPER',
  ADMIN_HR = 'ADMIN_HR',
  ADMIN_ACADEMIC = 'ADMIN_ACADEMIC',
  FINANCE = 'FINANCE',
  DEPT_HEAD = 'DEPT_HEAD',
  TEACHER = 'TEACHER',
  STUDENT = 'STUDENT',
  STAFF = 'STAFF',
  FINANCIAL_AGENT = 'FINANCIAL_AGENT',
  FINANCIAL_MANAGER = 'FINANCIAL_MANAGER',
  ATTENDANCE_ADMIN = 'ATTENDANCE_ADMIN',
  TIMESHEET_ADMIN = 'TIMESHEET_ADMIN',
  GRADES_MANAGER = 'GRADES_MANAGER',
  GRADES_AGENT = 'GRADES_AGENT',
  ACADEMIC_AGENT = 'ACADEMIC_AGENT',
  STUDENT_APPLICATION_MANAGER = 'STUDENT_APPLICATION_MANAGER'
}

export type UserRoleCode = keyof typeof UserRole;

export interface IRoleDefinition {
  title: string;
  description: string;
}

export const ROLE_DETAILS: Record<UserRole, IRoleDefinition> = {
  [UserRole.ADMIN_SUPER]: {
    title: "Super Administrateur",
    description: "Full system access, including ownership/promoter level decisions."
  },
  [UserRole.ADMIN_HR]: {
    title: "Administrateur RH",
    description: "Manages employee lifecycle (hiring, contracts, leave)."
  },
  [UserRole.ADMIN_ACADEMIC]: {
    title: "Administrateur Académique",
    description: "Manages student lifecycle and all curriculum data."
  },
  [UserRole.FINANCE]: {
    title: "Comptable / Service Financier",
    description: "Manages payroll, fees, and financial records."
  },
  [UserRole.DEPT_HEAD]: {
    title: "Chef de Département",
    description: "Managerial role for initiating recruitment and evaluating staff."
  },
  [UserRole.TEACHER]: {
    title: "Enseignant",
    description: "Manages courses, students, and grades."
  },
  [UserRole.STUDENT]: {
    title: "Étudiant",
    description: "Access to personal academic dossier and portal."
  },
  [UserRole.STAFF]: {
    title: "Personnel / Collaborateur",
    description: "General non-teaching, non-admin employee role."
  },
  [UserRole.FINANCIAL_AGENT]: {
    title: "Agent Financier",
    description: "Handles daily financial transactions and fee collection."
  },
  [UserRole.FINANCIAL_MANAGER]: {
    title: "Responsable Financier",
    description: "Oversees financial operations, budgeting, and reporting."
  },
  [UserRole.ATTENDANCE_ADMIN]: {
    title: "Administrateur des Présences",
    description: "Manages and audits student and staff attendance records."
  },
  [UserRole.TIMESHEET_ADMIN]: {
    title: "Gestionnaire des Feuilles de Temps",
    description: "Manages staff working hours and timesheet validations."
  },
  [UserRole.GRADES_MANAGER]: {
    title: "Responsable des Notes",
    description: "High-level oversight of academic results and grade validation."
  },
  [UserRole.GRADES_AGENT]: {
    title: "Agent de Saisie des Notes",
    description: "Data entry and processing of student marks and transcripts."
  },
  [UserRole.ACADEMIC_AGENT]: {
    title: "Agent Académique",
    description: "Assists in academic administration and curriculum support."
  },
  [UserRole.STUDENT_APPLICATION_MANAGER]: {
    title: "Responsable des Admissions",
    description: "Oversees the admissions pipeline and enrollment decisions."
  }
};