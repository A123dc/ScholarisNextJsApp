// Create partner location or internship site
export interface ICreateInternshipAreas {
    location_name: string;        // Replaces hospital_name/service_name
    location_code: string;        // New field from Apidog
    address: string;
    availability: string;
    default_capacity: number;     // Renamed from capacity
    emails: string;               // General contact emails
    notes?: string;
    is_active: number;            // 1 for active, 0 for inactive
    // Nested object for supervisor/contact person details
    primary_person: PrimaryPerson; 
    
}
export interface PrimaryPerson {
    first_name: string;
    last_name: string;
    email: string;
    phone_number: string;
    occupation: string;
    address: string;
    
}


// Get partner location or internship site
export interface ILocation {
  location_code: string;
  location_name: string;
  default_capacity: number;
  emails: string;
  notes: string;
  availability: string | null;
  address: string;
  is_active: number;
  created_at: string;
  primary_person_code: string;
}
export interface IPrimaryPerson {
  person_code: string;
  first_name: string;
  last_name: string;
  phone_number: string;
  email: string;
  address: string;
  occupation: string;
}
export interface IGetInternshipAreas{
  location: ILocation;
  primary_person: IPrimaryPerson;
}


// update partner location or internship site
export interface IUpdateInternshipAreas{
  location_code: string;
  location_name?: string;
  default_capacity?: number;
  emails?: string;
  notes?: string;
  is_active?: number;
  availability?: string | null;
  address?: string;  
  primary_person?: Partial<IPrimaryPerson>;
}

export interface IFinalizePlacement {
  finalGrade: number;
  comment: string;
}


// Create add New contact
export interface IPerson {
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  address: string;
  occupation: string;
}
export interface IAddContactPayload {
  relationship_type_code: "EMERGENCY_CONTACT" | string;
  person?: IPerson;
}

//  Create add existing contact
 export interface IAddExistingContact{
    relationship_type_code: "EMERGENCY_CONTACT" | string;
    person_code?: string;
  
}

// Get detail internship site/ partner locations
export interface IPerson {
  person_code: string;
  first_name: string;
  last_name: string;
  phone_number: string;
  email: string;
  address: string;
  occupation: string;
}
export interface ILocationDetails {
  location_code: string;
  location_name: string;
  default_capacity: number;
  emails: string;
  notes: string;
  availability: string;
  address: string;
  is_active: number;
  created_at: string;
  primary_person_code: string;
}
export interface IContactLink {
  entity_contact_code: string;
  relationship_type_code: string;
  person_code: string;
  person: IPerson;
}
export interface IInternshipAreaDetailBody {
  location: ILocationDetails;
  primary_person: IPerson;
  contacts: IContactLink[];
}
export interface IInternshipAreaDetailResponse {
  code: string;
  message: string;
  body: IInternshipAreaDetailBody;
}


//  Update new primary person
export interface IPersonPatch {
  first_name: string;
  last_name: string;
  phone_number: string;
  email: string;
  address: string;
  occupation: string;
}
export interface IUpdatePrimaryPersonRequest {
  person: IPersonPatch;
}
export interface IPerson extends IPersonPatch {
  person_code: string;
}

//  Update existing primary person
export interface ILinkExistingPersonRequest {
    person_code: string;
}

// Create internship type
export interface ICreateInternshipType {
  internship_type_code: string;
  title: string;
}

export interface IGetInternshipType {
  internship_type_code: string;
  title: string;
  is_active: number;
}

/**
 * Interface représentant le formulaire d'évaluation de stage
 * basé sur la structure de données fournie.
 */
export interface IGetInternshipEvaluationForm {
  /** Code unique d'identification du formulaire (UUID) */
  form_code: string;

  /** Titre du formulaire d'évaluation */
  title: string;

  /** Description ou instructions pour l'apprenant */
  description: string;

  /** Référence de l'utilisateur (Administrateur) ayant créé le formulaire */
  created_by_user_code: string;

  /** Date de création au format ISO ou string (ex: "2026-02-23 14:56:35") */
  created_at: string;

  /** Niveau cible ou catégorie (ex: "INTERNSHIPS") */
  target_level_code: string;

  /** Indicateur si le formulaire est celui par défaut (0 pour faux, 1 pour vrai) */
  is_default: number;
}