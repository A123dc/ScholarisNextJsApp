export interface ICreateInternshipAreas {
    // availability: string; remove important in stage creation
    // capacity: number; 
    // contact: string;
    // created_at: string; remove
    // location_id: string;
    // name: string;

    hospital_name: string;
    service_name: string;
    capacity: number;
    contact: string;
    availability: string;
    supervisor_name: string;
    supervisor_email: string;
    supervisor_phone: string;
    address: string;
    city: string;
    region: string;
    notes?: string;
    is_active: number;
    location_id: string;
    [property: string]: any;
}

export interface IGetInternshipAreas {
    // availability: string;
    // capacity: number;
    // contact: string;
    // created_at: string;
    // location_id: string;
    // name: string;

    location_id: string;
    capacity: number;
    contact: string | null;
    availability: string | null;
    hospital_name: string;
    service_name: string;
    supervisor_name: string | null;
    supervisor_email: string | null;
    supervisor_phone: string | null;
    address: string | null;
    city: string;
    region: string;
    notes: string | null;
    is_active: number; // 1 for active, 0 for inactive
    created_at: string;
    [property: string]: any;
}


export interface IUpdateInternshipAreas {
  location_id: string;
  capacity: number;
  contact: string | null;
  availability: string | null;
  hospital_name: string;
  service_name: string;
  supervisor_name: string | null;
  supervisor_email: string | null;
  supervisor_phone: string | null;
  address: string | null;
  city: string;
  region: string;
  notes: string | null;
  [property: string]: any;
}