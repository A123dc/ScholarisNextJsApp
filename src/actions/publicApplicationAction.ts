'use server'

import axios from "axios";
import { actionErrorHandler } from "./errorManagement";
import { IGetJobOfferFilters } from "@/types/publicApplicationType";
import { IGetJPublicOfferDetail } from "@/types/publicApplicationType";
import { uploadFile } from "@/lib/fileUpload";
import { IApplicationFormDetail, IApplicationDocument } from "@/types/publicApplicationType";

export async function CreateJobApplication(formData: FormData) {
    try {
        // 1. Extract data from FormData
        const applicationDataJson = formData.get("applicationData") as string;
        const applicationData: IApplicationFormDetail = JSON.parse(applicationDataJson);
        
        // 2. Process and Upload Files
        const uploadedDocuments: IApplicationDocument[] = [];

        for (const doc of applicationData.documents) {
            const file = formData.get(`file_${doc.type_code}`) as File;
            
            if (file) {
                // Sanitize email for the path
                const identifier = applicationData.applicant_email.replace(/[^a-zA-Z0-9]/g, "_");
                const extension = file.name.split('.').pop();

                const safeFileName = file.name.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9._-]/g, '');
                
                // Path: Documents/Jobs/{job_offer_id}/{applier_identifier}/{file_name.extension}
                const filePath = `${process.env.JOB_FILE_NAME_SRC}/${applicationData.job_offer_code}/${identifier}/${safeFileName}`;
                const uploadResult = await uploadFile(file, filePath);
                
                if (uploadResult.error) {
                    throw new Error(`Upload failed for ${doc.type_code}`);
                }

                uploadedDocuments.push({
                    type_code: doc.type_code,
                    title: doc.title,
                    content_url: `${process.env.CLOUDFLARE_FILE_BASE_URL}/${filePath}`
                });
            }
        }

        // 3. Prepare final payload for the Worker
        const finalPayload = {
            ...applicationData,
            documents: uploadedDocuments
        };
        
        // ADD THIS LOG: Check your terminal (not browser console) to see the JSON
console.log("FINAL PAYLOAD TO BACKEND:", JSON.stringify(finalPayload, null, 2));

        // 4. Send to Backend
        const response = await axios.post(
            `${process.env.APPLICATION_WORKER_ENDPOINT}/api/public/teacher-applications`,
            finalPayload,
            {
                headers: {
                    'x-api-key': process.env.PUBLIC_API_KEY,
                    'Content-Type': 'application/json',
                },
            }
        );

        return { code: "success", data: response.data };
    } catch (error: any) {
      if (error.response) {
        console.error("BACKEND VALIDATION ERROR:", error.response.data);
    }
    console.error("Submission Error:", error);
        return { code: "error", error: error.message };
    }
}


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













// 'use server'

// import axios from "axios";
// import { actionErrorHandler } from "./errorManagement";
// import { IGetJobOfferFilters } from "@/types/publicApplicationType";
// import { IGetJPublicOfferDetail } from "@/types/publicApplicationType";
// import { IApplicationFormDetail } from "@/types/publicApplicationType";

// export async function CreateJobApplication(applicationData: IApplicationFormDetail) {
//     console.log("--> CreateJobApplication", applicationData.applicant_email);
//     try {

//         const response = await axios.post(
//             `${process.env.APPLICATION_WORKER_ENDPOINT}/api/public/teacher-applications`,
//             applicationData,

//            {
//                 headers: {
//                 'x-api-key': process.env.PUBLIC_API_KEY,
//                 'Content-Type': 'application/json',
//                 },
//             }
//     );
        
//         console.log("--> CreateJobApplication Success. ID:", response.data?.id || response.data?.body?.id);

//         return {
//             code: "success",
//             error: null,
//             data: response.data, 
//         };
//     } catch (error: unknown) {
//         console.log("--> CreateJobApplication.error");
//         const errResult = actionErrorHandler(error);
//         return errResult
//     }
// }



// export async function getPublicGetJobOfferDetails(params: IGetJPublicOfferDetail) {
//    console.log('-->getPublicGetJobOfferDetails')
//     try {

//     const response = await axios.get(`${ process.env.APPLICATION_WORKER_ENDPOINT}/api/public/job-offers/${params.offer_code}`,
//       {
//         headers: {
//           'x-api-key': process.env.PUBLIC_API_KEY,
//           'Content-Type': 'application/json',
//         }
//       });

//     console.log(`Détails récupérés pour l'offre: ${params.offer_code}`);
//     console.log('-->getPublicGetJobOfferDetails.result', response.data);

//     return {
//       code: "success",
//       error: null,
//       data: response.data, 
//     };

//   } catch (error: unknown) {
//     console.error("--> getPublicGetJobOfferDetails.error", error);
//     const errResult = actionErrorHandler(error);
//     return errResult;
//   }
// }


// export async function getPublicListJobOffers(params?: IGetJobOfferFilters) {
//       console.log('-->getPublicListJobOffers')
//   try {

//     const response = await axios.get(`${process.env.APPLICATION_WORKER_ENDPOINT}/api/public/job-offers`,
//       {
//         headers: {
//           'x-api-key': process.env.PUBLIC_API_KEY,
//           'Content-Type': 'application/json',
//         },
//         params: params, 
//       });

//      console.log('-->getPublicListJobOffers.result', response.data);

//     return {
//       code: "success",
//       error: null,
//       data: response.data, 
//     };

//   } catch (error: unknown) {
//     console.error("--> getPublicListJobOffers.error");
//     const errResult = actionErrorHandler(error);
//     return errResult;
//   }
// }


