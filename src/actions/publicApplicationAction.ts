'use server'

import axios from "axios";
import { actionErrorHandler } from "./errorManagement";
import { IGetJobOfferFilters } from "@/types/publicApplicationType";
import { IGetJPublicOfferDetail } from "@/types/publicApplicationType";
import { IApplicationFormDetail } from "@/types/publicApplicationType";


export async function getPublicGetJobOfferDetails(params: IGetJPublicOfferDetail) {
   console.log('-->getPublicGetJobOfferDetails')
    try {

    const response = await axios.get(`${ process.env.APPLICATION_WORKER_ENDPOINT}/api/public/job-offers/${params.offer_code}`,
      {
        headers: {
          'x-api-key': process.env.PUBLIC_API_KEY,
          'Content-Type': 'application/json',
        }
      });

    console.log(`Détails récupérés pour l'offre: ${params.offer_code}`);
    console.log('-->getPublicGetJobOfferDetails.result', response.data);

    return {
      code: "success",
      error: null,
      data: response.data, 
    };

  } catch (error: unknown) {
    console.error("--> getPublicGetJobOfferDetails.error", error);
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}


export async function getPublicListJobOffers(params?: IGetJobOfferFilters) {
      console.log('-->getPublicListJobOffers')
  try {

    const response = await axios.get(`${process.env.APPLICATION_WORKER_ENDPOINT}/api/public/job-offers`,
      {
        headers: {
          'x-api-key': process.env.PUBLIC_API_KEY,
          'Content-Type': 'application/json',
        },
        params: params, 
      });

     console.log('-->getPublicListJobOffers.result', response.data);

    return {
      code: "success",
      error: null,
      data: response.data, 
    };

  } catch (error: unknown) {
    console.error("--> getPublicListJobOffers.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}


export async function CreateJobApplication(applicationData: IApplicationFormDetail) {
    console.log("--> CreateJobApplication", applicationData.applicant_email);
    try {

        const response = await axios.post(
            `${process.env.APPLICATION_WORKER_ENDPOINT}/api/public/teacher-applications`,
            applicationData,

           {
                headers: {
                'x-api-key': process.env.PUBLIC_API_KEY,
                'Content-Type': 'application/json',
                },
            }
    );
        
        console.log("--> CreateJobApplication Success. ID:", response.data?.id || response.data?.body?.id);

        return {
            code: "success",
            error: null,
            data: response.data, 
        };
    } catch (error: unknown) {
        console.log("--> CreateJobApplication.error");
        const errResult = actionErrorHandler(error);
        return errResult
    }
}
