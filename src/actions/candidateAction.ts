'use server'

import { verifySession } from "@/lib/session";
import axios from "axios";
import { actionErrorHandler } from "./errorManagement";
import { ICloseOfferConfirmation, IJobOfferCreate, RecruitmentResponse } from "@/types/recrutementTypes";
import { ApidogModel, GetJobOffersListResult, IUpdateJobOfferBody, IUpdateJobOfferResponse } from "@/types/recrutementTypes"; 
import { ICandidatureResponse, ICandidatureItem, ReviewTeacherApplicationPayload, TeacherApplicationDetail,ConvertTeacherApplicationPayload, ConvertToTeacherResponse, UpdateApplicationStatePayload} from "@/types/candidateTypes";


export type GetCandidateListResult = {
  code: "success";
  error: null;
  data: ICandidatureResponse;
} | {
  code: "error";
  error: any; // Use 'any' or a specific error string type depending on your actionErrorHandler
  data: null;
};

// 2. Assign the type to the function
export async function getCandidateList(): Promise<GetCandidateListResult> {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    // Use the specific ICandidatureResponse interface here
    const response = await axios.get<ICandidatureResponse>( 
      `${process.env.APPLICATION_WORKER_ENDPOINT}/api/admin/teacher-applications`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    // Validate the structure
    if (!response.data || !response.data.body) {
      throw new Error("Réponse de l'API mal structurée ou vide.");
    }
    // Log for debugging during development
    console.log(`API Response: ${response.data.message} (${response.data.body.items.length} items)`); 

    return {
      code: "success",
      error: null,
      data: response.data, 
    };
    
  } catch (error: unknown) {
    console.error("--> getCandidateList server action error:", error);
    const errResult = actionErrorHandler(error);
    
    return {
        code: "error",
        error: errResult,
        data: null
    };
  }
}

// Review action function

export async function reviewTeacherApplication(
  application_code: string,
  reviewData: ReviewTeacherApplicationPayload
) {
  console.log("--> reviewTeacherApplication", application_code);
  
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.post(
      `${process.env.APPLICATION_WORKER_ENDPOINT}/api/admin/teacher-applications/${application_code}/review`,
      reviewData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log("--> reviewTeacherApplication.success", response.data?.message);

    return {
      code: "success",
      error: null,
      data: response.data,
    };
  } catch (error: unknown) {
    console.error("--> reviewTeacherApplication.error", error);
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}


// View more detail
export async function getTeacherApplicationDetail(application_code: string) {
  try {
    const session = await verifySession();
    const url = `${process.env.APPLICATION_WORKER_ENDPOINT}/api/admin/teacher-applications/${application_code}`;
    
    console.log("Full Request URL:", url); // <--- Debug here

    const response = await axios.get(url, {
        headers: {
        Authorization: `Bearer ${session.accessToken}`,
        'Content-Type': 'application/json',
      }
    });
    
    return {
      code: 'success',
      error: null,
      data: response.data.body as TeacherApplicationDetail,
    };
    
  } catch (error: any) {
    // This will show you if the backend is returning the 404
    console.error('API Error Response:', error.response?.data); 
    return actionErrorHandler(error);
  }
}

// Update application state
export async function updateTeacherApplicationState(
  application_code: string,
  payload: UpdateApplicationStatePayload
) {
  console.log('-->updateTeacherApplicationState', application_code, payload);

  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.put(
      `${process.env.APPLICATION_WORKER_ENDPOINT}/api/admin/teacher-applications/${application_code}/state`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );

    console.log('-->updateTeacherApplicationState.result', response.data);

    return {
      code: 'success',
      error: null,
      data: response.data,
    };
  } catch (error: unknown) {
    console.error('-->updateTeacherApplicationState.error', error);
    return actionErrorHandler(error);
  }
}


// convert to a teacher
export async function convertTeacherApplication(
    applicationCode: string, 
    payload: ConvertTeacherApplicationPayload = {}
) {
    console.log('-->convertTeacherApplication', applicationCode, payload);
    try {
        const session = await verifySession();
        const token = session.accessToken;

        const response = await axios.post(
            `${process.env.APPLICATION_WORKER_ENDPOINT}/api/admin/teacher-applications/${applicationCode}/convert`,
            payload, // Sending the teacher details here
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            }
        );

        console.log('-->convertTeacherApplication.result', response.data);

        return {
            code: 'success',
            error: null,
            data: response.data
        };
    } catch (error: unknown) {
        console.error('-->convertTeacherApplication.error', error);
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}