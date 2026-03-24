'use server'

import { verifySession } from "@/lib/session";
import axios from "axios";
import { actionErrorHandler } from "./errorManagement";
import {
    IAssociateLocationToInternship, ICreateInternship,
    IFeedbackResponse, IGenerateFeedback, IUpdateInternshipPlanning, ICreateAffectation,
    FeedbackGenerationResponse,
    ICreateMultipleAffectation,
    IUpdateAffectation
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

export async function deletePartnerLocation(id: string) {
    console.log('-->deletePartnerLocation', id)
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
        console.log('-->deletePartnerLocation.error');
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

        // 1. Construct and clean payload
        const payload = { ...data };

        // 2. IMPORTANT: Convert empty strings to null for Foreign Keys
        // SQLite requires NULL instead of "" for FK constraints to pass when optional.
        const relationalFields = ["course_unit_code", "evaluator_code", "curriculum_code"];

        Object.keys(payload).forEach((key) => {
            // If the value is an empty string and it's a relational field, set to null
            if (relationalFields.includes(key) && payload[key] === "") {
                payload[key] = null;
            }

            // Remove undefined to keep payload clean
            if (payload[key] === undefined) {
                delete payload[key];
            }
        });

        const url = `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/internships/${internshipCode}`;

        console.log("--- STARTING UPDATE REQUEST ---");
        console.log("PAYLOAD:", JSON.stringify(payload, null, 2));

        const response = await axios.put(url, payload, {
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
        });

        return { code: "success", error: null, data: response.data };
    } catch (error: unknown) {
        let errorMessage = "Erreur de mise à jour.";
        let errorData = null;

        if (axios.isAxiosError(error)) {
            // TypeScript sait maintenant que 'error' est de type AxiosError
            errorData = error.response?.data;
            errorMessage = errorData?.message || error.message;
            console.error("--> UPDATE_PLANNING_ERROR (Axios):", errorData || error.message);
        } else if (error instanceof Error) {
            // Pour les erreurs JS classiques (Network error, syntax, etc.)
            errorMessage = error.message;
            console.error("--> UPDATE_PLANNING_ERROR (Native):", error.message);
        } else {
            console.error("--> UPDATE_PLANNING_ERROR (Unknown):", error);
        }

        return {
            code: "error",
            error: errorMessage,
        };
    }
}

export async function deleteInternshipPlanning(internship_code: string) {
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
        const url = `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/internships/${internship_code}/feedback/generate?form_code=${form_code}`;
        const response = await axios.post<IFeedbackResponse>(
            url,
            { form_code: form_code } as IGenerateFeedback, // Optionnel : typer le corps de la requête
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            }
        );

        // Maintenant, response.data est typé :
        console.log(response.data.message); // TypeScript reconnaît 'message'

        return {
            code: "success",
            data: response.data as IFeedbackResponse,
        };
    } catch (error: unknown) {
        console.error("--> Backend Message:", error);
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

export async function getListInternshipCandidates(internship_code: string) {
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

export async function createMultipleAffectationInternshipLocation(
    internship_location_code: string,
    payload: ICreateMultipleAffectation
) {
    try {
        const session = await verifySession();
        const token = session.accessToken;

        const response = await axios.post(
            `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/placements/location/${internship_location_code}`,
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
    } catch (error: unknown) {
        console.error("--> createMultipleAffectationInternshipLocation.error", error);
        return actionErrorHandler(error);
    }
}

// UPDATE AFFECTATION STTUDENT.
export async function updatePlacementLocation(
    payload: IUpdateAffectation,
    placement_code: string
) {
    // If placement_code is null, undefined, or an empty string, abort immediately
    if (!placement_code || placement_code === "undefined") {
        return {
            code: "error",
            error: "Le placement_code fourni est invalide ou inexistant.",
            data: null
        };
    }

    try {
        const session = await verifySession();

        const cleanPayload = {
            internship_location_code: payload.inteadrnship_location_code.trim()
        };

        const response = await axios.put(
        `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/placements/${placement_code}/location`,
         cleanPayload, {
            
            headers: {
                Authorization: `Bearer ${session.accessToken}`,
                "Content-Type": "application/json"
            }
        });

        return {
            code: "success",
            error: null,
            data: response.data
        };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
        console.error('--> updatePlacementLocation.error', error.response?.status, error.config?.url);
        console.error("Backend Error Data:", error.response?.data);
        console.error("Backend Status:", error.response?.status);

        console.error("Failed Payload:", payload);
        console.error("Failed Placement Code:", placement_code);
        return actionErrorHandler(error);
    }
}
// export async function updatePlacementLocation(
//     payload: IUpdateAffectation,
//     placement_code: string
// ) {
//     if (!placement_code || placement_code === "undefined") {
//         return { code: "error", error: "Code invalide.", data: null };
//     }

//     try {
//         const session = await verifySession();
        
//         // EXPLICIT PAYLOAD: Ensure only the string is sent
//         const body = {
//             internship_location_code: String(payload.internship_location_code).trim()
//         };

//         const response = await axios.put(
//             `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/placements/${placement_code}/location`,
//             body, // Use the explicit body here
//             {
//                 headers: {
//                     Authorization: `Bearer ${session.accessToken}`,
//                     "Content-Type": "application/json"
//                 }
//             }
//         );

//         return { code: "success", error: null, data: response.data };
//     } catch (error: any) {
//         // Log the exact data sent to see if it matches the curl
//          console.error('--> updatePlacementLocation.error', error.response?.status, error.config?.url);
// //         // This will tell us if the backend sent a specific message like "Placement not found"
//         console.error("Backend Error Data:", error.response?.data);
//         console.error("Backend Status:", error.response?.status);
//         console.error("Payload sent was:", payload); 
//         return actionErrorHandler(error);
//     }
// }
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

// STUDENT REPORTS
export interface StudentQueryParam {
    placementCode: string;
    academicYear: string;
    lang: string;
}

export async function getStudentInternshipReports(params: StudentQueryParam) {
    const { placementCode, academicYear, lang } = params;

    console.log('--> Fetching PDF for:', academicYear, lang);

    try {
        const session = await verifySession();
        const token = session.accessToken;

        const response = await axios.get(
            `${process.env.REPORT_WORKER_ENDPONT}/pdf/students/internship-conventions/placement/${placementCode}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                params: {
                    academicYear: academicYear,
                    lang: lang,
                },
                responseType: 'arraybuffer',

            }
        );

        const base64 = Buffer.from(response.data).toString('base64');
        return {
            code: 'success',
            error: null,
            data: base64,

        };

    } catch (error: unknown) {
        console.error('--> getStudentInternshipReports.error');
        const errResult = actionErrorHandler(error);
        return errResult
    }
}

export interface StudentAllQueryParam {
    studentCode: string;
    academicYear: string;
    lang: string;
}
export async function getAllStudentInternshipReports(params: StudentAllQueryParam) {
    const { studentCode, academicYear, lang } = params;

    console.log('--> Fetching PDF for:', academicYear, lang);

    try {
        const session = await verifySession();
        const token = session.accessToken;

        const response = await axios.get(
            `${process.env.REPORT_WORKER_ENDPONT}/pdf/students/internship-conventions/${studentCode}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                params: {
                    academicYear: academicYear,
                    lang: lang,
                },
                responseType: 'arraybuffer',

            }
        );

        const base64 = Buffer.from(response.data).toString('base64');
        return {
            code: 'success',
            error: null,
            data: base64,

        };

    } catch (error: unknown) {
        console.error('--> getAllStudentInternshipReports.error');
        const errResult = actionErrorHandler(error);
        return errResult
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


export async function generatesInternshipFeedback(internship_code: string) {
    console.log('--> generateInternshipFeedback,  ID:', internship_code);

    try {
        const session = await verifySession();
        const token = session.accessToken;

        const url = `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/internships/${internship_code}/feedback/generate`;

        const response = await axios.post<FeedbackGenerationResponse>(
            url,
            {},
            {
                params: {
                    form_code: ''
                },
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        console.log('--> generateInternshipFeedback.success');

        return {
            code: 'success',
            error: null,
            data: response.data.body
        };

    } catch (error: unknown) {
        console.error('--> generateInternshipFeedback.error');
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}