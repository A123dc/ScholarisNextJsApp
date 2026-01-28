'use server'

import { verifySession } from "@/lib/session";
import axios from "axios";
import { actionErrorHandler } from "./errorManagement";
import { IActionResponse, IAddContactPayload, IAddExistingContact, ICreateInternshipAreas, ILinkExistingPersonRequest, IUpdateInternshipAreas, IUpdatePrimaryPersonRequest } from "@/types/internshipAreaType";

export async function updateInternshipSites(areas: IUpdateInternshipAreas, id: string) {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    // Based on your cURL, the API expects these specific fields in the body.
    // We only send what's provided to support partial updates.
    const payload = {
      location_name: areas.location_name,
      default_capacity: areas.default_capacity ? Number(areas.default_capacity) : undefined,
      availability: areas.availability, // "S1 2026" or similar string
      notes: areas.notes,
      emails: areas.emails,
      address: areas.address,
      is_active: areas.is_active,
      // If your API also allows updating the primary person via this same endpoint:
      // primary_person: areas.primary_person 
    };

    // Remove undefined fields so we don't overwrite data with nulls unintentionally
    Object.keys(payload).forEach(key => 
      (payload as any)[key] === undefined && delete (payload as any)[key]
    );

    console.log("--- OUTGOING UPDATE REQUEST ---");
    console.log("URL:", `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/partner-locations/${id}`);
    console.log("BODY:", JSON.stringify(payload, null, 2));

    const response = await axios.put(
      `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/partner-locations/${id}`,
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
    console.error("--> UPDATE_API_ERROR:", error.response?.data || error.message);
    
    return {
      code: "error",
      error: error.response?.data?.message || "Erreur lors de la mise à jour du terrain."
    };
  }
}

export async function getInternshipAreasList() {
    console.log('-->getInternshipAreasList')
    try {
        const session = await verifySession();
        
        const token = session.accessToken;
        
        const response = await axios.get(`${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/partner-locations`, {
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
            `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/partner-locations`,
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
        
        const response = await axios.delete(`${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/partner-locations/${id}`, {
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

export async function addInternshipContact(location_code: string, contactData: IAddContactPayload) {
    console.log("--> addInternshipContact to:", location_code);
    try {
        const session = await verifySession();
        const token = session.accessToken;

        const response = await axios.post(
            `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/partner-locations/${location_code}/contacts`,
            contactData,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            }
        );

        console.log("--> addInternshipContact.success");

        return {
            code: "success",
            error: null,
            data: response.data,
        };
    } catch (error: unknown) {
        console.log("--> addInternshipContact.error");
        return actionErrorHandler(error);
    }
}


export async function addExistingInternshipContact(location_code: string, contactData: IAddExistingContact) {
    console.log("--> addExistingInternshipContact to:", location_code);
    try {
        const session = await verifySession();
        const token = session.accessToken;

        const response = await axios.post(
            `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/partner-locations/${location_code}/contacts`,
            contactData,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            }
        );

        console.log("--> addExistingInternshipContact.success");

        return {
            code: "success",
            error: null,
            data: response.data,
        };
    } catch (error: unknown) {
        console.log("--> addExistingInternshipContact.error");
        return actionErrorHandler(error);
    }
}

export async function getInternshipAreaDetails(locationCode: string) {
    console.log('--> getInternshipAreaDetails for:', locationCode);
    try {
        const session = await verifySession();
        const token = session.accessToken;

        const response = await axios.get(
            `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/partner-locations/${locationCode}`, 
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            }
        );

        console.log('--> getInternshipAreaDetails.success');

        return {
            code: 'success',
            error: null,
            data: response.data
        };
    } catch (error: unknown) {
        console.log('--> getInternshipAreaDetails.error');
        return actionErrorHandler(error);
    }
}

export async function updatePrimaryPerson(
  locationCode: string, 
  data: IUpdatePrimaryPersonRequest
): Promise<IActionResponse> {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    
    // We send exactly the structure shown in your cURL: { "person": { ... } }
    const payload: IUpdatePrimaryPersonRequest = {
      person: {
        first_name: data.person.first_name,
        last_name: data.person.last_name,
        phone_number: data.person.phone_number,
        email: data.person.email,
        address: data.person.address,
        occupation: data.person.occupation,
      }
    };

    console.log("--- PATCH PRIMARY PERSON REQUEST ---");
    console.log("URL:", `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/partner-locations/${locationCode}/primary-person`);
    console.log("BODY:", JSON.stringify(payload, null, 2));

    const response = await axios.patch(
      `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/partner-locations/${locationCode}/primary-person`,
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
    console.error("--> PATCH_PRIMARY_PERSON_ERROR:", error.response?.data || error.message);
    
    return {
      code: "error",
      error: error.response?.data?.message || "Erreur lors du changement du superviseur principal."
    };
  }
}

export async function linkExistingPrimaryPerson(
  locationCode: string, 
  data: ILinkExistingPersonRequest
): Promise<IActionResponse> {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    // Based on your new cURL, the API expects a flat object with only the person_code.
    const payload: ILinkExistingPersonRequest = {
      person_code: data.person_code
    };

    console.log("--- PATCH LINK EXISTING PERSON REQUEST ---");
    console.log("URL:", `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/partner-locations/${locationCode}/primary-person`);
    console.log("BODY:", JSON.stringify(payload, null, 2));

    const response = await axios.patch(
      `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/partner-locations/${locationCode}/primary-person`,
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
    console.error("--> LINK_PRIMARY_PERSON_ERROR:", error.response?.data || error.message);
    
    return {
      code: "error",
      error: error.response?.data?.message || "Erreur lors de l'assignation du superviseur existant."
    };
  }
}