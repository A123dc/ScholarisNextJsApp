'use server'

import { ICreateFeedbackForm, IUpdateFeedbackForm, IAddQuestionsToForm, IUpdateFeedbackQuestion, ISubmitResponse } from "@/types/feedbackTypes";
import { actionErrorHandler } from "./errorManagement";
import { verifySession } from "@/lib/session";
import axios from "axios";





export async function getFeedbackFormList(academic_year_code: string) {
  try {
    const session = await verifySession();
    const token = session.accessToken;
    console.log('@@@URL', `${process.env.COMMUNICATION_WORKER_ENDPOINT}/api/feedback/forms`);
    console.log('@@@token', token);
    const response = await axios.get(`${process.env.COMMUNICATION_WORKER_ENDPOINT}/api/feedback/forms`, {
      headers: { Authorization: `Bearer ${token}` },
      params: { academic_year_code }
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

export async function getSingleFeedbackForms(form_code: string) {
  try {
    const session = await verifySession();
    const token = session.accessToken;
    const response = await axios.get(`${process.env.COMMUNICATION_WORKER_ENDPOINT}/api/feedback/forms/${form_code}`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    // // Simulation d'un délai réseau
    // await new Promise(resolve => setTimeout(resolve, 300));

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

export async function createFeedbackForm(formData: ICreateFeedbackForm) {
  try {
    const session = await verifySession();
    const token = session.accessToken;
    const response = await axios.post(
      `${process.env.COMMUNICATION_WORKER_ENDPOINT}/api/feedback/forms`,
      formData,
      { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } }
    );

    return {
      code: 'success' as const,
      error: null,
      data: response.data
    };
  } catch (error: unknown) {
    console.error('-->createFeedbackForm.error', error);
    return actionErrorHandler(error);
  }
}

export async function duplicateFeedbackForm(form_code: string) {
  try {
    const session = await verifySession();
    const token = session.accessToken;
    const response = await axios.post(
      `${process.env.COMMUNICATION_WORKER_ENDPOINT}/api/feedback/forms/${form_code}/duplicate`,
      {
        deepClone:  true
      },
      { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } }
    );

    return {
      code: 'success' as const,
      error: null,
      data: response.data
    };
  } catch (error: unknown) {
    console.error('-->duplicateFeedbackForm.error', error);
    return actionErrorHandler(error);
  }
}



export async function updateFeedbackForm(formData: IUpdateFeedbackForm, form_code: string) {
  try {
    const session = await verifySession();
    const token = session.accessToken;
    const response = await axios.put(
      `${process.env.COMMUNICATION_WORKER_ENDPOINT}/api/feedback/forms/${form_code}`,
      formData,
      { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } }
    );

    return {
      code: 'success' as const,
      error: null,
      data: response.data
    };
  } catch (error: unknown) {
    console.error('-->updateFeedbackForm.error', error);
    return actionErrorHandler(error);
  }
}
export async function upsertQuestionsToForm (form_code: string, formData: IUpdateFeedbackQuestion[]) {
  try {
    const session = await verifySession();
    const token = session.accessToken;
    const response = await axios.patch(
      `${process.env.COMMUNICATION_WORKER_ENDPOINT}/api/feedback/forms/${form_code}/questions`,
      {'questions': formData},
      { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } }
    );

    return {
      code: 'success' as const,
      error: null,
      data: response.data
    };
  } catch (error: unknown) {
    console.error('-->upsertQuestionsToForm.error', error);
    return actionErrorHandler(error);
  }
}

export async function addQuestionsToForm (form_code: string, formData: IAddQuestionsToForm[]) {
  try {
    const session = await verifySession();
    const token = session.accessToken;
    const response = await axios.post(
      `${process.env.COMMUNICATION_WORKER_ENDPOINT}/api/feedback/forms/${form_code}/questions`,
      {'questions': formData},
      { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } }
    );

    return {
      code: 'success' as const,
      error: null,
      data: response.data
    };
  } catch (error: unknown) {
    console.error('-->addQuestionsToForm.error', error);
    return actionErrorHandler(error);
  }
}

export async function deleteQuestion (form_code: string, question_code: string) {
  try {
    const session = await verifySession();
    const token = session.accessToken;
    const response = await axios.delete(`${process.env.COMMUNICATION_WORKER_ENDPOINT}/api/feedback/forms/${form_code}/questions/${question_code}`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    return {
      code: 'success' as const,
      error: null,
      data: response.data
    };
  } catch (error: unknown) {
    console.error('-->deleteQuestion.error', error);
    return actionErrorHandler(error);
  }
}

export async function updateQuestion (form_code: string, question_code: string, formData: IUpdateFeedbackQuestion) {
  try {
    const session = await verifySession();
    const token = session.accessToken;
    const response = await axios.put(
      `${process.env.COMMUNICATION_WORKER_ENDPOINT}/api/feedback/forms/${form_code}/questions/${question_code}`,
      formData,
      { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } }
    );


    return {
      code: 'success' as const,
      error: null,
      data: response.data
    };
  } catch (error: unknown) {
    console.error('-->updateQuestion.error', error);
    return actionErrorHandler(error);
  }
}


export async function getFeedBackTargetLevel(academic_year_code: string) {
  try {
    const session = await verifySession();
    const token = session.accessToken;
    const response = await axios.get(`${process.env.COMMUNICATION_WORKER_ENDPOINT}/api/feedback/target-levels`, {
      headers: { Authorization: `Bearer ${token}` },
      params: { academic_year_code }
    });

    return {
      code: 'success' as const,
      error: null,
      data: response.data
    };
  } catch (error: unknown) {
    console.error('-->getFeedBackTargetLevel.error', error);
    return actionErrorHandler(error);
  }
}


export async function getAvailableFeedbackForStudent () {
  try {
    const session = await verifySession();
    const token = session.accessToken;
    const response = await axios.get(`${process.env.COMMUNICATION_WORKER_ENDPOINT}/api/feedback/responses/pending`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    return {
      code: 'success' as const,
      error: null,
      data: response.data
    };
  } catch (error: unknown) {
    console.error('-->getAvailableFeedbackForStudent.error', error);
    return actionErrorHandler(error);
  }
}

export async function getFeedbackFormFromResponse (response_code: string) {
  try {
    const session = await verifySession();
    const token = session.accessToken;
    const response = await axios.get(`${process.env.COMMUNICATION_WORKER_ENDPOINT}/api/feedback/responses/${response_code}/form`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    return {
      code: 'success' as const,
      error: null,
      data: response.data
    };
  } catch (error: unknown) {
    console.error('-->getFeedbackFormFromResponse.error', error);
    return actionErrorHandler(error);
  }
}

export async function submitResponse(response_code: string, formData: ISubmitResponse[]) {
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



export async function listFeedbackCampaigns (academic_year_code: string) {
  try {
    const session = await verifySession();
    const token = session.accessToken;
    console.log('@@@URL', `${process.env.COMMUNICATION_WORKER_ENDPOINT}/api/feedback/campaigns`);
    console.log('@@@token', token);
    const response = await axios.get(`${process.env.COMMUNICATION_WORKER_ENDPOINT}/api/feedback/campaigns`, {
      headers: { Authorization: `Bearer ${token}` },
      params: { academic_year_code }
    });

    return {
      code: 'success' as const,
      error: null,
      data: response.data
    };
  } catch (error: unknown) {
    console.error('-->listFeedbackCampaigns.error', error);
    return actionErrorHandler(error);
  }
}



export async function getCampaignReport (campaign_code: string) {
  try {
    const session = await verifySession();
    const token = session.accessToken;
    const response = await axios.get(`${process.env.COMMUNICATION_WORKER_ENDPOINT}/api/feedback/reports/campaigns/${campaign_code}`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    return {
      code: 'success' as const,
      error: null,
      data: response.data
    };
  } catch (error: unknown) {
    console.error('-->getCampaignReport.error', error);
    return actionErrorHandler(error);
  }
}





export async function deleteFeedbackForm(formId: string) {
  try {
    const session = await verifySession();
    const token = session.accessToken;
    await axios.delete(
      `${process.env.COMMUNICATION_WORKER_ENDPOINT}/api/feedback/forms/${formId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    return {
      code: 'success' as const,
      error: null,
      data: { id: formId }
    };
  } catch (error: unknown) {
    console.error('-->deleteFeedbackForm.error', error);
    return actionErrorHandler(error);
  }
}



