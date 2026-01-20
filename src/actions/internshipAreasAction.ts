'use server'

import { verifySession } from "@/lib/session";
import axios from "axios";
import { actionErrorHandler } from "./errorManagement";
import { ICreateInternshipAreas, IUpdateInternshipAreas } from "@/types/internshipAreaType";

export async function updateInternshipSites(areas: IUpdateInternshipAreas, id: string) {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    // Helper: Ensure empty form fields are sent as null, not ""
    const sanitize = (val: any) => (val === "" || val === undefined || val === null ? "" : val);
    // Explicitly construct the body. 
    // IMPORTANT: Do NOT include location_id here if the API expects it only in the URL.
   const payload = {
    capacity: Number(areas.capacity),
    contact: sanitize(areas.contact),
    availability: sanitize(areas.availability),
    hospital_name: areas.hospital_name,
    service_name: areas.service_name, 
    supervisor_name: sanitize(areas.supervisor_name),
    supervisor_email: sanitize(areas.supervisor_email),
    supervisor_phone: sanitize(areas.supervisor_phone),
    address: sanitize(areas.address), // Will now be "" instead of null
    city: areas.city,
    region: areas.region,
    notes: sanitize(areas.notes), // Will now be "" instead of null
    };
    // DEBUG: Look at your VS Code terminal to see this output!
    console.log("--- OUTGOING API REQUEST ---");
    console.log("URL:", `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/locations/${id}`);
    console.log("BODY:", JSON.stringify(payload, null, 2));

    const response = await axios.put(
      `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/locations/${id}`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    return {
      code: "success",
      error: null,
      data: response.data,
    };
  } catch (error: any) {
    // This will print the specific validation error message from your backend
    console.error("--> API_VALIDATION_ERROR:", error.response?.data);
    
    return {
      code: "error",
      error: error.response?.data?.message || "Donnée invalide : vérifiez le format des champs."
    };
  }
}

export async function getInternshipAreasList() {
    console.log('-->getInternshipAreasList')
    try {
        const session = await verifySession();
        
        const token = session.accessToken;
        
        const response = await axios.get(`${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/locations`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });
        console.log('-->getInternshipAreasList.result', response.data);
        
        return {
            code: 'success',
            error: null,
            data: response.data
        }
    } catch (error: unknown) {
        console.log('-->getInternshipAreasList.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function createInternshipSites(internshipData: Partial<ICreateInternshipAreas>) {
    console.log("--> createInternshipSites", internshipData.name);
    try {
        const session = await verifySession();
        const token = session.accessToken;

        const response = await axios.post(
            `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/locations`,
            internshipData,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            }
        );

        console.log("--> createInternshipSites.result.id", response.data?.id);

        return {
            code: "success",
            error: null,
            data: response.data, 
        };
    } catch (error: unknown) {
        console.log("--> createInternshipSites.error");
        const errResult = actionErrorHandler(error);
        return errResult
    }
}


export async function deleteInternshipSie (id: string) {
    console.log('-->deleteInternshipSie', id)
    try {
        const session = await verifySession();
        
        const token = session.accessToken;
        
        const response = await axios.delete(`${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/locations/${id}`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
        
        return {
            code: 'success',
            error: null,
            data: response.data
        }
    } catch (error: unknown) {
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

