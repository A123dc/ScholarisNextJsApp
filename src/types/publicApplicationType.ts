/* eslint-disable @typescript-eslint/no-explicit-any */
export interface IGetJobOfferFilters {
    status?: string; 
    [property: string]: any; // Permet d'ajouter d'autres filtres (ex: titre, date)
}

export interface IGetJPublicOfferDetail {
    offer_code: string;
}




export interface IApplicationFormDetail {
  job_offer_code: string;
  applicant_email: string;
  applicant_first_name: string;
  applicant_last_name: string;
  phone_number: string;
  gender: string;
  is_from_previous_institution: boolean;

  documents: IApplicationDocument[];
  relatives: IApplicationRelative[];
}

export interface IApplicationDocument {
  type_code: string;
  title: string;
  content_url: string;
}
export interface IApplicationRelative {
  first_name?: string;
  last_name?: string;
  phone_number?: string;
  relationship_type?: string;
}
