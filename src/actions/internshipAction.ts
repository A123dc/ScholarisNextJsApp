'use server'

import { verifySession } from "@/lib/session";
import axios from "axios";
import { actionErrorHandler } from "./errorManagement";
import { IAddContactPayload, IAddExistingContact, ICreateInternshipAreas, ICreateInternshipType, IFinalizePlacement, ILinkExistingPersonRequest, IUpdateInternshipAreas, IUpdatePrimaryPersonRequest } from "@/types/internshipAreaType";
import { IParamPaginationInternship } from "@/types/requestType";
import { ISubmitResponse } from "@/types/feedbackTypes";

export async function updateInternshipSites(areas: IUpdateInternshipAreas, id: string) {
  console.log("--> updateInternshipSites", id);
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.put(
      `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/partner-locations/${id}`,
      areas,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log("--> updateInternshipSites.result", response.data);

    return {
      code: "success",
      error: null,
      data: response.data,
    };
  } catch (error: unknown) {
    console.log("--> updateInternshipSites.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

export async function finalizePlacement(placement_code: string, payload: IFinalizePlacement) {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.put(
      `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/placements/${placement_code}/finalize`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log("--> finalizePlacement.result", response.data);

    return {
      code: "success",
      error: null,
      data: response.data,
    };
  } catch (error: unknown) {
    console.log("--> finalizePlacement.error");
    const errResult = actionErrorHandler(error);
    return errResult;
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
        console.log('-->deleteInternshipSie.error');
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
) {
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
  } catch (error: unknown) {
    console.log("--> updatePrimaryPerson.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

export async function linkExistingPrimaryPerson(
  locationCode: string, 
  data: ILinkExistingPersonRequest
) {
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
  } catch (error: unknown) {
    console.log("--> linkExistingPrimaryPerson.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}


/* INTERNSHIP CONFIGURATION */

export async function getInternshipFormList(params: IParamPaginationInternship) {
  try {
    const session = await verifySession();
    const token = session.accessToken;
    console.log('@@@URL', `${process.env.COMMUNICATION_WORKER_ENDPOINT}/api/feedback/forms`);
    console.log('@@@token', token);
    const response = await axios.get(`${process.env.COMMUNICATION_WORKER_ENDPOINT}/api/feedback/forms`, {
      headers: { Authorization: `Bearer ${token}` },
      params: { ...params },
    });

    return {
      code: 'success' as const,
      error: null,
      data: response.data
    };
  } catch (error: unknown) {
    console.error('-->getFeedbackForms.error', error);
    return actionErrorHandler(error);
  }
}

/* INTERNSHIP TYPES */
export async function createInternshipType(internshipData: ICreateInternshipType) {
  try {
      const session = await verifySession();
      const token = session.accessToken;

      const response = await axios.post(
          `${process.env.CURRICULUM_WORKER_ENDPOINT}/api/utilities/internship-types`,
          internshipData,
          {
              headers: {
                  Authorization: `Bearer ${token}`,
                  "Content-Type": "application/json",
              },
          }
      );

      console.log("--> createInternshipType.result.id", response.data?.id);

      return {
          code: "success",
          error: null,
          data: response.data, 
      };
  } catch (error: unknown) {
      console.log("--> createInternshipType.error");
      const errResult = actionErrorHandler(error);
      return errResult
  }
}

export async function getInternshipTypeList() {
  try {
    const session = await verifySession();
    const token = session.accessToken;
    const response = await axios.get(`${process.env.CURRICULUM_WORKER_ENDPOINT}/api/utilities/internship-types`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return {
      code: 'success',
      error: null,
      data: response.data
    }
  } catch (error: unknown) {
    console.log("--> getInternshipTypeList.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

export async function updateInternshipType(title: string, type_code: string) {
  try {
    const session = await verifySession();
    const token = session.accessToken;
    const response = await axios.put(
      `${process.env.CURRICULUM_WORKER_ENDPOINT}/api/utilities/internship-types/${type_code}`,
      { title },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return {
      code: "success",
      error: null,
      data: response.data,
    };
  } catch (error: unknown) {
    console.log("--> updateInternshipType.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

export async function deleteInternshipType(type_code: string) {
  try {
    const session = await verifySession();
    const token = session.accessToken;
    const response = await axios.delete(`${process.env.CURRICULUM_WORKER_ENDPOINT}/api/utilities/internship-types/${type_code}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return {
      code: 'success',
      error: null,
      data: response.data
    }
  } catch (error: unknown) {
    console.log("--> deleteInternshipType.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}



/* INTERNSHIP EVALUATION FORMS */
export async function getInternshipPlacementForEvaluations(internship_code: string, evaluator_user_code: string) {
  try {
    const session = await verifySession();
    const token = session.accessToken;
    const response = await axios.get(`${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/internships/${internship_code}/placements/evaluate`, {
      headers: { Authorization: `Bearer ${token}` },
      params: {
        evaluator_user_code,
      },
    });
    return {
      code: "success",
      error: null,
      data: response.data,
    };
  } catch (error: unknown) {
    console.log("--> getInternshipPlacementForEvaluations.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}


export async function SubmitResponseForEvaluation(response_code: string, formData: ISubmitResponse[]) {
  try {
    const session = await verifySession();
    const token = session.accessToken;
    const response = await axios.post(
      `${process.env.COMMUNICATION_WORKER_ENDPOINT}/api/feedback/responses/${response_code}/submit`,
      {
        answers: formData
      },
      { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } }
    );

    return {
      code: 'success' as const,
      error: null,
      data: response.data
    };
  } catch (error: unknown) {
    console.error('-->submitResponse.error', error);
    return actionErrorHandler(error);
  }
}