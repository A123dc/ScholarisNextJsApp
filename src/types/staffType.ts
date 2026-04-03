import { ENROLLMENT_STATUS, GENDER, PV_STATUS, VERDICT_CODE } from "@/constant";

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface ILoginForm {
  username: string,
  password: string,
}
export interface IUpdateEnrollment {
    status_code: string;
    curriculum_code: string;
    note: string;
    [property: string]: any;
}

export interface IEnrollmentRequest {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  filiere: string;
  niveau: string;
  datedemande: string;
  statut: "en_attente" | "approuve" | "rejete";
  documents: string[];
  commentaire?: string;
}

export interface IGetEnrollmentRequest {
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
  submitted_at: string | null;
  processed_at: string | null;
  rejection_reason: string;
  application_data: any | null;
  phone_number: string;
  converted_to_user_code: string;
  processed_user_code: string;
  cirriculum: {
    curriculum_code: string;
    curriculum_name: string;
    study_level: string;
    program_code: string;
    program_name: string;
  };
}


/**
 * Définit la structure d'une permission individuelle associée à un rôle.
 */
interface IPermissionDetail {
  /** Code unique de la permission (ex: "dossier:read:own"). */
  permission_code: string;
  
  /** Titre lisible de la permission (ex: "Read Own Dossier"). */
  permission_title: string;
}

/**
 * Définit la structure complète d'un rôle dans le système.
 */
export interface IGetRole {
  /** Code unique du rôle (ex: "STUDENT", "ADMIN", "FACULTY"). */
  role_code: string;
  
  /** Titre lisible du rôle (ex: "Étudiant"). */
  title: string;
  
  /** Description du rôle et de ses fonctions principales. */
  description: string;
  
  /** Nombre total d'utilisateurs assignés à ce rôle. */
  user_count: number;
  
  /** Liste des permissions spécifiques attribuées à ce rôle. */
  permissions: IPermissionDetail[];
}


export interface IStudent {
  id: string;
  numeroEtudiant: string;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  filiere: string;
  niveau: string;
  statut: "actif" | "suspendu" | "diplome" | "abandonne" | "transfere";
  moyenne?: number;
  absences?: number;
  retards?: number;
  promotion?: string;
  dateInscription: string;
  dateObtention?: string;
  mention?: string;
  moyenneFinale?: number;
  statutFinancier?: "a_jour" | "en_retard" | "bourseuse" | "exoneree";
  montantDu?: number;
}

export interface ICreateStudent {
  "password_plaintext": string,
  "email": string,
  "first_name": string,
  "last_name": string,
  "gender": gender,
  "phone_number": string,
  "curriculum_code": string,
  "student_number": string,
  "education_level_code": string,
  "user_code"?: string
}

export interface IInitiateStudentApplication {
  first_name: string;
  last_name: string;
  place_of_birth: string;
  date_of_birth: string;

  curriculum_code?: string;
  phone_number?: string;
  student_number?: string;
  gender?: gender;
}


export interface IUpdateStudentApplication {
  first_name: string;
  last_name: string;
  place_of_birth: string;
  date_of_birth: string;

  curriculum_code?: string;
  phone_number?: string;
  student_number?: string;
  gender?: gender;
}

export interface StudentCertificatePathParam {
  academicYear: string;
  studentCode: string;
  lang: string;
}

export interface StudentsListbyCurriculumParams {
  curriculumCode: string;
  academicYear: string;
}

export interface IDeliberationDashboardDataParams {
  curriculum_code: string;
  academic_year_code: string;
}

export interface StudentFinancialReportParams {
  studentCode: string;
  academicYear: string;
  lang: string;
}


export type gender = 'FEMALE' | 'MALE';

export interface ICurriculum {
  curriculum_code: string;
  curriculum_name: string;
  study_level: string;
  program_code: string;
  program_name: string;
}

export interface IListStudent {
  user_code: string;
  first_name: string;
  last_name: string;
  email: string;
  created_at: number; // timestamp
  updated_at: number; // timestamp
  last_login_at: number | null; // peut être null
  phone_number: string;
  student_number: string;
  curriculum_code: string;
  status_code: string;
  financial_status?: 'PAID' | 'PENDING' | 'PARTIALLY_PAID' | 'OVERDUE' | 'EXEMPTED' | 'UNPAID' | 'REFUNDED' | string;
  cirriculum: ICurriculum;
}

/** Ligne renvoyée par l'API de liste des étudiants (filtres search + résultats enrichis). */
export interface IGetStudentListItem extends IListStudent {
  academic_year_code: string;
  other_email: string | null;
  other_phone: string | null;
  country: string | null;
  city: string | null;
  address_details: string | null;
  avatar_url: string | null;
  place_of_birth: string | null;
  date_of_birth: string | null;
  ethnicity_code: string | null;
  marital_status_code: string | null;
  cni_number: string | null;
  cni_issue_date: string | null;
  cni_issue_location: string | null;
  user_code: string;
}

/*

{
    "user_code": "usr_42290409-7685-4c9e-ae8f-6fb3f662cedb",
    "first_name": "",
    "last_name": "",
    "email": "lea@yopmail.com",
    "created_at": 1759241322,
    "updated_at": 1775125781,
    "last_login_at": 1775134373,
    "status_code": "ENROLLED",
    "phone_number": "677998845",
    "other_email": "lea@yopmail.com",
    "other_phone": null,
    "country": "Cameroun",
    "city": "Yaounde",
    "address_details": "Streat123\nMaison Damas",
    "avatar_url": "https://pub-4500e27e0e6f4abc88f2d3ba69afcc06.r2.dev/Avatars/usr_42290409-7685-4c9e-ae8f-6fb3f662cedb/1775125775217-image.jpg",
    "place_of_birth": "",
    "date_of_birth": "",
    "ethnicity_code": null,
    "marital_status_code": null,
    "cni_number": null,
    "cni_issue_date": null,
    "cni_issue_location": null,
    "student_number": "23IDE-0143",
    "curriculum_code": "CURR_IDE_Y3",
    "academic_year_code": "ay-2025-2026",
    "cirriculum": {
        "curriculum_code": "CURR_IDE_Y3",
        "curriculum_name": "Programme de Troisième Année - IDE",
        "study_level": "Année 3",
        "program_code": "IDE",
        "program_name": "Infirmiers Principaux"
    }
}
*/

export interface IGetStudentList {
  search: {
    total: number;
    offset: number;
    limit: number;
    page: number;
  };
  results: IGetStudentListItem[];
}

export interface IPaginationParams {
  limit?: number;
  keyword?: string;
  offset?: number;
  status?: string;
}

export interface IGetStudentListParams extends IPaginationParams {
  status?: string;
  academic_year_code?: string;
  curriculum_code?: string;
}

export interface IUserProfile {
  profile_code: string;
  role_code: string;
  role_title: string;
}

export interface IGetUser {          // added id property for user identifier
  user_code: string;
  first_name: string;
  last_name: string;
  email: string;
  created_at: number;
  updated_at: number;
  last_login_at: number | null;
  status_code: string;
  profiles: {
      "profile_code": string,
      "role_code": string,
      "role_title": string
  }[];
}

export interface ICreateUser {
  user_code?: string; 
  password_plaintext?: string;
  email: string;
  first_name: string;
  last_name: string;
  gender: gender;
  phone_number: string;

  staff_number?: string;
  job_title?: string;
  department?: string;
  hiring_date?: string;
  salary?: number;

  profiles?: string[]; 
}



export type CreateUserType = {
    "firstname": string;
    "lastname": string;
    "gender": string;
    "email": string;
    "userId": string;
    "phone": string;
    "password": string;
    "addressData": AddressDataType;
};


export interface ICreateUserParam {
    "email":string,
    "phone":string,
    "gender":string,
    "lastname":string,
    "firstname":string,
    "password": string,
    "role":string,
    "addressData": AddressDataType
}

export interface IUpdateUser {
  "userId": string,
  "lastname": string,
  "firstname": string,
  "phone": string,
  "avatarUrl": string,
}

export type AddressDataType = {
    "street": string;
    "city": string;
    "country": string;
}

// types/user.ts

export type UserAuthorisation = {
    resource: string;
    permissions: string[];
};
  
export type UserProfile = {
    id: string;
    name: string;
    role: string;
};
  
export interface UserState {
    // État utilisateur
    email: string | null;
    firstName: string | null;
    lastName: string | null;
    profiles: UserProfile[];
    authorisations: UserAuthorisation[];
    isAuthenticated: boolean;
    
    // Actions
    setUser: (userData: {
      email: string;
      firstName: string;
      lastName: string;
      profiles: UserProfile[];
      authorisations: UserAuthorisation[];
    }) => void;
    clearUser: () => void;
    updateUserProfile: (profile: UserProfile) => void;
    updateAuthorisations: (authorisations: UserAuthorisation[]) => void;
}

export interface SeachUserParams {
  orderBy?: string;
  term?: string;
  orderMode?: 'asc' | 'desc';
  offset?: number;
  limit?: number;
  page?: number;
  role?: string;
}

export type ManagerRole = "ADMIN" | "SUPPORT";
export type AllRole = "ALL" | "ADMIN" | "SUPPORT" | "LANDLORD" | "MANAGER" | "RENTER"

export type FormValues = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  gender: string;
  city: string;
  street: string;
  country: string;
  password: string;
  role: string;
};

export interface IUser {
  id: string;
  profileId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  profile: string[];
  gender: string;
  city: string;
  street: string;
  name?: string;
  country: string;
  avatarUrl: string;
  status: string;
  NIU: string;
  permissions?: string []
  createdAt?: string;
}

export interface IGetUserDetail {
    // Informations d'identification
    user_code: string;
    user_name: string;
    email: string;
    
    // Informations personnelles de base
    first_name: string;
    last_name: string;
    gender: 'MALE' | 'FEMALE' | 'OTHER' | string; // Utilisation d'une union pour le genre
    phone_number: string | null;
    other_email: string | null;
    other_phone: string | null;
    
    // Informations de localisation (peuvent être null)
    country: string | null;
    city: string | null;
    street: string | null;
    address_details: string | null;
    
    // État et vérification
    status_code: 'ACTIVE' | 'INACTIVE' | string; // Utilisation d'une union pour le statut
    is_verified: 0 | 1; // 0 pour non vérifié, 1 pour vérifié
    avatar_url: string | null;
    
    // Informations biographiques étendues
    place_of_birth: string | null;
    date_of_birth: number | null; // Assumant que c'est un timestamp ou un format de date
    ethnicity_code: string | null;
    marital_status_code: string | null;
    
    // Informations d'identité (CNI - Carte Nationale d'Identité)
    cni_number: string | null;
    cni_issue_date: number | null; // Assumant un timestamp
    cni_issue_location: string | null;
    
    // Horodatages (timestamps en secondes)
    created_at: number;
    updated_at: number;
    last_login_at: number | null;
}

export interface IUpdateUserForm {
  email?: string;
  first_name?: string;
  last_name?: string;
  phone_number?: string;
  other_email?: string;
  other_phone?: string;
  country?: string;
  city?: string;
  address_details?: string;
  avatar_url?: string;
  place_of_birth?: string;
  date_of_birth?: string;
  ethnicity_code?: string;
  marital_status_code?: string;
  cni_number?: string;
  cni_issue_date?: string;
  cni_issue_location?: string;
}

export interface IUserPermission {
  "Code": string,
  "Title": string,
  "Description": string,
  "IsActive": number
}

export interface IInviteManagerRequest {
  "profilCode": string,
  "managerCode": string,
  "assetCode": string,
  "title":string,
  "body": {
    [key: string]: boolean;
  },
  "notes": string
}

export interface IProfileDetails {
  Code: string,
  Status: string,
  RoleCode: string,
  CreatedAt: string,
  IsActive: number,
  UserCode: string
}
export type UserStatus = 'ACTIVE' | 'PENDING' | 'INACTIVE' | 'ALL'




export interface IUserData {
  Code: string;
  AddressCode: string;
  Email: string;
  Firstname: string;
  Gender: "MALE" | "FEMALE" | string;
  Lastname: string;
  NIU: string;
  OtherEmail: string | null;
  OtherPhone: string | null;
  Phone: string;
  Status: string;
  AvatarUrl: string;
  Profiles: IUserProfile[];
  Address: IUserAddress;
  Subscriptions: ISubscription[];
}

export interface IUserProfile {
  Code: string;
  Status: string;
  RoleCode: "RENTER" | "LANDLORD" | string;
  CreatedAt: string; // format: "YYYY-MM-DD"
  IsActive: number;
  UserCode: string;
}

export interface IUserAddress {
  Code: string;
  City: string;
  Country: string;
  Street: string;
  Details: string | null;
}

export interface ISubscription {
  Code: string;
  Quantity: string;
  StartDate: string; // ISO date string
  EndDate: string; // ISO date string
  StatusCode: string;
  Notes: string;
  IsActive: number;
  UserCode: string;
  PlanCode: string;
  Consumptions: IConsumption[];
  Plan: IPlan;
}

export interface IConsumption {
  Code: string;
  Quantity: number;
  CreatedAt: string; // "YYYY-MM-DD HH:mm:ss"
  CompoCode: string;
  IsActive: number;
  Remaining: number;
  SubCode: string;
}

export interface IPlan {
  Code: string;
  Title: string;
  Price: number;
  Currency: string;
  CreatedAt: string; // "YYYY-MM-DD HH:mm:ss"
  Description: string;
  IsActive: number;
}


export interface IPublishResultHeader {
  publish_code: string;
  academic_year_code: string;
  curriculum_code: string;
  status_code: PV_STATUS;
  published_at: string | null;
  created_by_user_code: string;
  updated_by_user_code: string;
  created_at: string;
}

export interface IStudentEnrollmentItem {
  enrollment_code: string;
  curriculum_code: string;
  user_code: string;
  enrollment_status: ENROLLMENT_STATUS;
  first_name: string;
  last_name: string;
  place_of_birth: string | null;
  date_of_birth: string | null;
  gender: GENDER;
  student_number: string;
  annual_result: IAnnualResult | null; 
}

export interface IGetAcademicPublishResponse {
  publishResult: IPublishResultHeader;
  items: IStudentEnrollmentItem[];
}

export interface IAnnualResult {
  result_code: string;
  enrollment_code: string;
  verdict_code: VERDICT_CODE;
  academic_year_code: string;
  curriculum_code: string;
  
  // Peut être null si l'étudiant redouble ou n'a pas de mention spécifique
  mention: string | null;
  
  // Statut du processus de validation
  status_code: string;
  
  // Notes facultatives du jury (souvent vide "" ou null)
  jury_notes: string;
  
  // Dates au format string (ISO ou YYYY-MM-DD HH:mm:ss)
  published_at: string | null;
  created_at: string;
  
  // Référence à l'administrateur/utilisateur ayant fait la saisie
  recorded_by_user_code: string;
}

//  Teacher/Evaluator Internship Item
export interface ITeacherInternshipItem {
  internship: ITeacherInternship;
  curriculum: ICurriculum;
  academic_year: IAcademicYear;
  ue: ICourseUnit | null;
  evaluator: IEvaluator | null; 
  stats: IInternshipStats;
}
export interface ITeacherInternship {
  internship_code: string;
  internship_type_code: string;
  title: string;
  objectives: string;
  skills_to_acquire: string;
  is_mandatory: number; // 1 for Oui, 0 for Non
  notes: string;
  evaluator_code: string;
  course_unit_code: string | null;
  curriculum_code: string;
  academic_year_code: string;
  start_date: string; 
  end_date: string;
  created_at: string;
  updated_at: string;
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
export interface IInternshipStats {
  locations_count: number;
  placements_count: number;
}
export interface IEvaluator {
  user_code: string;
  first_name: string;
  last_name: string;
  email: string;
}