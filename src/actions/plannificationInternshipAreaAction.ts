'use server'

import { verifySession } from "@/lib/session";
import axios from "axios";
import { actionErrorHandler } from "./errorManagement";
import { IAssociateLocationToInternship, ICreateInternship, 
    IFeedbackResponse, IGenerateFeedback, IUpdateInternshipPlanning, ICreateAffectation 
} from "@/types/plannificationInternshipAreasTypes";


export async function createInternship(internshipData: ICreateInternship) {
    console.log("--> createInternship", internshipData.title);
    try {
        const session = await verifySession();
        const token = session.accessToken;

        const response = await axios.post(
            `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/internships`,
            internshipData,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            }
        );

        console.log("--> createInternship.result.id", response.data?.id);

        return {
            code: "success",
            error: null,
            data: response.data, 
        };
    } catch (error: unknown) {
        console.error("--> createInternship.error", error);
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function associateLocationToInternship(data: IAssociateLocationToInternship) {
    const { internship_code, ...body } = data;
    console.log("--> associateLocationToInternship", internship_code);
    
    try {
        const session = await verifySession();
        const token = session.accessToken;

        const response = await axios.post(
            `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/internships/${internship_code}/locations`,
            body,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            }
        );

        console.log("--> associateLocation.success", response.data);

        return {
            code: "success",
            error: null,
            data: response.data,
        };
    } catch (error: unknown) {
        console.error("--> associateLocation.error", error);
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function getListInternships() {
    console.log('-->getListInternships')
    try {
        const session = await verifySession();
        const token = session.accessToken;
        
        const response = await axios.get(`${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/internships`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });
        
        console.log('-->getListInternships.result', response.data);
        
        return {
            code: 'success',
            error: null,
            data: response.data.body || [] 
        }
    } catch (error: unknown) {
        console.log('-->getListInternships.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function verifyPartnerLocation(location_code: string) {
    console.log(`-->verifyPartnerLocation for: ${location_code}`)
    try {
        const session = await verifySession();
        const token = session.accessToken;
        
        const response = await axios.get(`${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/partner-locations/${encodeURIComponent(location_code)}`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });
        
        console.log('-->verifyPartnerLocation.result', response.data);
        
        return {
            code: 'success',
            error: null,
            data: response.data.body || [] 
        }
    } catch (error: unknown) {
        console.log('-->verifyPartnerLocation.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function getInternshipPlanningDetails(internship_code: string) {
    console.log('--> getInternshipPlanningDetails for:', internship_code);
    try {
        const session = await verifySession();
        const token = session.accessToken;

        const response = await axios.get(
            `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/internships/${internship_code}`, 
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            }
        );

        console.log('--> getInternshipPlanningDetails.success');

        return {
            code: 'success',
            error: null,
            data: response.data
        };
    } catch (error: unknown) {
        console.log('--> getInternshipPlanningDetails.error');
        return actionErrorHandler(error);
    }
}

export async function updateInternshipPlanning(
  internshipCode: string,
  data: IUpdateInternshipPlanning
) {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    if (!token) {
      throw new Error("Session expirée ou non autorisée.");
    }

    // Construct the payload. We spread the data to allow the [property: string]: any
    const payload = { ...data };

    // Clean up undefined values to avoid sending empty fields to the API
    Object.keys(payload).forEach((key) => {
      if (payload[key] === undefined) {
        delete payload[key];
      }
    });

    const url = `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/internships/${internshipCode}`;

    console.log("--- STARTING UPDATE REQUEST ---");
    console.log("URL:", url);
    console.log("PAYLOAD:", JSON.stringify(payload, null, 2));

    const response = await axios.put(url, payload, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    return {
      code: "success",
      error: null,
      data: response.data,
    };
  } catch (error: any) {
    const errorData = error.response?.data;
    console.error("--> UPDATE_PLANNING_ERROR:", errorData || error.message);

    return {
      code: "error",
      error: errorData?.message || "Une erreur est survenue lors de la mise à jour de la planification.",
    };
  }
}

export async function deleteInternshipPlanning (internship_code: string) {
    console.log('-->deleteInternshipPlanning', internship_code)
    try {
        const session = await verifySession();
        
        const token = session.accessToken;
        
        const response = await axios.delete(`${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/internships/${internship_code}`, {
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

export async function generateInternshipFeedback({ internship_code, form_code }: IGenerateFeedback) {
    try {
        const session = await verifySession();
        const token = session.accessToken;

        // URL without the query parameter
        const url = `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/internships/${internship_code}/feedback/generate`;

        const response = await axios.post(
            url,
            { form_code: form_code }, // Pass it here as a JSON object
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            }
        );

        return {
            code: "success",
            data: response.data as IFeedbackResponse,
        };
    } catch (error: any) {
        console.error("--> Backend Message:", error.response?.data);
        return actionErrorHandler(error);
    }
}

export async function getInternshipAssignedLocations(internship_code: string) {
    console.log('--> getInternshipAssignedLocations for:', internship_code);
    try {
        const session = await verifySession();
        const token = session.accessToken;

        const url = `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/internships/${internship_code}/locations`;

        const response = await axios.get(url, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });

        console.log('--> getInternshipAssignedLocations.success', response.data.body?.length || 0, 'locations found');

        return {
            code: 'success',
            error: null,
            // Assuming your backend follows the common structure: { body: [...] }
            data: response.data.body 
        };
    } catch (error: unknown) {
        console.error('--> getInternshipAssignedLocations.error:', error);
        return actionErrorHandler(error);
    }
}

export async function getListInternshipCandidates(internship_code: string){
    console.log('--> getListInternshipCandidates for:', internship_code);
    try {
        const session = await verifySession();
        const token = session.accessToken;

        const response = await axios.get(
            `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/internships/${internship_code}/candidates`, 
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            }
        );

        console.log('--> getListInternshipCandidates.success', response.data.body?.length || 0, 'locations found');
        console.log('FULL API RESPONSE:', JSON.stringify(response.data, null, 2));

        return {
            code: 'success',
            error: null,
            data: response.data
        };
    } catch (error: unknown) {
        console.log('--> getListInternshipCandidates.error');
        return actionErrorHandler(error);
    }
}

export async function CreateAffectationInternshipLocation(affectationData: ICreateAffectation) {
    console.log("--> createInternshipPlacement logic started for:", affectationData.enrollment_code);
    try {
        const session = await verifySession();
        const token = session.accessToken;

        const response = await axios.post(
            `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/placements`,
          affectationData,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            }
        );

      console.log("--> createInternshipPlacement.success ID:", response.data?.id);
        return {
            code: "success",
            error: null,
            data: response.data, 
        };
    } catch (error: unknown) {
        console.error("--> CreateAffectationInternshipLocation.error", error);
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

//  STUDENT LOGIN ACTION
export async function getStudentListInternships() {
    console.log('-->getListInternships')
    try {
        const session = await verifySession();
        const token = session.accessToken;
        
        const response = await axios.get(`${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/my-internships/mine`, {
            headers: {
 Authorization: `Bearer ${token}`,
 },
        });
        
        console.log('-->getListInternships.result', response.data);
        
        return {
            code: 'success',
            error: null,
            data: response.data.body
        }
    } catch (error: unknown) {
        console.log('-->getListInternships.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

// TEACHER LOGIN ACTION
export async function getTeacherListInternships() {
    console.log('-->getTeacherListInternships')
    try {
        const session = await verifySession();
        const token = session.accessToken;
        
        const response = await axios.get(`${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/my-internships/assigned`, {
            headers: {
 Authorization: `Bearer ${token}`,
 },
        });
        
        console.log('-->getTeacherListInternships.result', response.data);
        
        return {
            code: 'success',
            error: null,
            data: response.data.body
        }
    } catch (error: unknown) {
        console.log('-->getTeacherListInternships.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}
