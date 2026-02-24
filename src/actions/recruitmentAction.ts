/* eslint-disable @typescript-eslint/no-explicit-any */
'use server'

import { verifySession } from "@/lib/session";
import axios from "axios";
import { actionErrorHandler } from "./errorManagement";
import { ICloseOfferConfirmation, IJobOfferCreate, RecruitmentResponse } from "@/types/recrutementTypes";
import { ApidogModel, GetJobOffersListResult, IUpdateJobOfferBody} from "@/types/recrutementTypes"; 


export async function deleteJobOffers( offer_code: string) {
  console.log("-->deleteJobOffer",  offer_code);
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.delete(
      `${process.env.APPLICATION_WORKER_ENDPOINT}/api/admin/job-offers/${offer_code}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    console.log("-->deleteJobOffer.result", response.data);

    return {
      code: "success",
      error: null,
      data: response.data,
    };
  } catch (error: unknown) {
    console.log("-->deleteJobOffer.error");
    console.error("Erreur complète :", error);
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

export async function GetJobOffersList():Promise<GetJobOffersListResult> {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.get<ApidogModel>( 
      `${process.env.APPLICATION_WORKER_ENDPOINT}/api/admin/job-offers`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.data || !response.data.body) {
         throw new Error("Réponse de l'API mal structurée ou vide.");
    }
    
    console.log(`API Response Data for Job Offers List:`, response.data); 

    return {
      code: "success",
      error: null,
      data: response.data, 
    };
    
  } catch (error: unknown) {
    console.log("-->GetJobOffersList.error");
    const errResult = actionErrorHandler(error);
    
    return {
        code: "error",
        error: (errResult.error as string) || "Erreur de connexion inconnue",
        data: null
    };
  }
}

export async function createJobOffer(jobData: IJobOfferCreate) {
    console.log("--> createJobOffer", jobData.title);
    try {
        const session = await verifySession();
        const token = session.accessToken;

        const response = await axios.post(
            `${process.env.APPLICATION_WORKER_ENDPOINT}/api/admin/job-offers`,
            jobData,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            }
        );

        console.log("--> createJobOffer.result.id", response.data?.id);

        return {
            code: "success",
            error: null,
            data: response.data, 
        };
    } catch (error: unknown) {
        console.log("--> createJobOffer.error");
        const errResult = actionErrorHandler(error);
        return errResult
    }
}

export async function updateJobOffer(jobOffer: IUpdateJobOfferBody) {
    console.log("-->updateJobOffer", jobOffer);
    //  Ajout : Récupérer le code de l'offre
    const offerCode = jobOffer.offer_code;

    // Vous pouvez même retirer le offer_code du body si l'API l'exige uniquement dans l'URL
    // Mais pour l'instant, laissons-le dans le body car c'est un Upsert.
    try {
        const session = await verifySession(); 
        const token = session.accessToken;

        // const apiUrl = `${process.env.APPLICATION_WORKER_ENDPOINT}/api/admin/job-offers/${offerCode}`;
        console.log(`Sending PUT request to: ${ `${process.env.APPLICATION_WORKER_ENDPOINT}/api/admin/job-offers/${offerCode}`}`); // Debug
        
        const response = await axios.put<IUpdateJobOfferBody>(
            `${process.env.APPLICATION_WORKER_ENDPOINT}/api/admin/job-offers/${offerCode}`,
            jobOffer, // Le corps de la requête reste le même
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json", 
                },
            }
        );

       console.log("-->updateJobOffer.result", response.data);

        return {
            code: "success",
            error: null,
            data: response.data,
        };
    } catch (error: unknown) {
        console.log("-->updateJobOffer.error");
        const errResult = actionErrorHandler(error); 
        return errResult;
    }
}

export async function getRecrutementDetail(offer_code: string) {
  try {
    // 1. Session and Security Check
    const session = await verifySession();
    const token = session.accessToken;
    
    // 2. Environment Validation
    const endpoint = process.env.APPLICATION_WORKER_ENDPOINT;
    if (!endpoint) {
      console.error('APPLICATION_WORKER_ENDPOINT is not defined');
      throw new Error('Server configuration error: Missing API endpoint');
    }

    const url = `${endpoint}/api/admin/job-offers/${offer_code}`;
    console.log(`[Fetching Recruitment]: ${url}`);

    // 3. API Request with Type Mapping
    // We tell axios that the expected return type is RecruitmentResponse
    const response = await axios.get<RecruitmentResponse>(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    // 4. Return formatted result
    return {
      code: 'success',
      error: null,
      data: response.data, // This matches RecruitmentResponse structure
    };
    
  } catch (error: unknown) {
  // On utilise axios.isAxiosError pour "réveiller" le typage d'Axios
  if (axios.isAxiosError(error)) {
    console.error('--> getRecrutementDetail.error:', error.response?.data || error.message);
  } else if (error instanceof Error) {
    console.error('--> getRecrutementDetail.error:', error.message);
  } else {
    console.error('--> getRecrutementDetail.error: An unknown error occurred');
  }

  // actionErrorHandler doit également accepter le type 'unknown' 
  // ou vous pouvez forcer le cast ici si nécessaire
  const errResult = actionErrorHandler(error as any); 

  return {
    code: 'error',
    error: errResult,
    data: null,
  };
}
}

export async function CloseJobOffer(payload: ICloseOfferConfirmation) {
    console.log("-->CloseJobOffer", payload);
   
    try {
        const session = await verifySession(); 
        const token = session.accessToken;

        const response = await axios.put<ICloseOfferConfirmation>(
            `${process.env.APPLICATION_WORKER_ENDPOINT}/api/admin/job-offers/${payload.offer_code}`,
            payload,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json", 
                },
            }
        );

       console.log("-->CloseJobOffer.result", response.data);

        return {
            code: "success",
            error: null,
            data: response.data,
        };
    } catch (error: unknown) {
        console.log("-->CloseJobOffer.error");
        const errResult = actionErrorHandler(error); 
        return errResult;
    }
}