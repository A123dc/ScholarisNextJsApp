import { DateRange } from "react-day-picker";

export interface InternshipSupervisor {
  name: string;
  email: string;
  phone: string;
}

export interface InternshipSite {
  id: string;
  hospitalName: string;
  service: string;
  specialty: string;
  capacity: number;
  currentOccupancy: number;
  status: "active" | "full" | "inactive";
  supervisor: InternshipSupervisor;
  address: string;
  availabilityPeriods: DateRange[];
  notes?: string;
  createdAt: string;
}

export interface InternshipSiteFormData extends Partial<Omit<InternshipSite, "supervisor">> {
  supervisor: InternshipSupervisor;
}



export interface ICreateInternshipAreas {
    availability: string;
    capacity: number;
    contact: string;
    created_at: string;
    location_id: string;
    name: string;
    [property: string]: any;
}

export interface IGetInternshipAreas {
    availability: string;
    capacity: number;
    contact: string;
    created_at: string;
    location_id: string;
    name: string;
    [property: string]: any;
}

export interface IUpdateInternshipAreas {
    availability: string;
    capacity: number;
    contact: string;
    location_id: string;
    name: string;
    [property: string]: any;
}