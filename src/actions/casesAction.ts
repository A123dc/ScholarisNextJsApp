'use server'

import { verifySession } from "@/lib/session";
import axios from "axios";
import { actionErrorHandler } from "./errorManagement";
import { ICreateCasePayload, ICreateCaseType, IUpdateCase, IUpdateCaseType } from "@/types/caseType";


// Get CaseType
export async function getListCasesType() {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.get(
      `${process.env.APPLICATION_WORKER_ENDPOINT}/api/case-types`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );


    return {
      code: "success",
      error: null,
      data: response.data,
    };
  } catch (error: unknown) {
    console.log("-->getListCasesType.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

// Get Cases
export async function getListCases(academic_year_code: string) {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.get(
      `${process.env.APPLICATION_WORKER_ENDPOINT}/api/cases`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: {
          academic_year_code: academic_year_code,
        },
      }
    );


    return {
      code: "success",
      error: null,
      data: response.data,
    };
  } catch (error: unknown) {
    console.log("-->getListCases.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}


// Create CaseType
export async function CreateCasesType(data: ICreateCaseType) {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.post(
      `${process.env.APPLICATION_WORKER_ENDPOINT}/api/case-types`, data,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );


    return {
      code: "success",
      error: null,
      data: response.data,
    };
  } catch (error: unknown) {
    console.log("-->CreateCasesType.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

//  Create Cases
export async function CreateCases(data: ICreateCasePayload) {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.post(
      `${process.env.APPLICATION_WORKER_ENDPOINT}/api/public/cases`, data,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          'x-api-key': process.env.PUBLIC_API_KEY,
        },
      }
    );


    return {
      code: "success",
      error: null,
      data: response.data,
    };
  } catch (error: unknown) {
    console.log("-->CreateCases.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

// Get Detail Cases
export async function getDetailCase(case_code: string) {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.get(
      `${process.env.APPLICATION_WORKER_ENDPOINT}/api/cases/${case_code}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );


    return {
      code: "success",
      error: null,
      data: response.data,
    };
  } catch (error: unknown) {
    console.log("-->getDetailCase.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

// Update Cases
export async function updateCase(case_code: string, data: Partial<IUpdateCase>) {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    // Create a clean payload: only include keys that have actual values
    // This avoids sending "closed_date: null" which might trigger validation errors
    const payload = Object.fromEntries(
      Object.entries(data).filter(([, value]) => value !== null && value !== undefined)
    );

    const response = await axios.put(
      `${process.env.APPLICATION_WORKER_ENDPOINT}/api/cases/${case_code}`,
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
    console.error("-->updateCase.error", error);
    return actionErrorHandler(error);
  }
}

// Delete cases
export async function deleteCases(case_code: string) {
  console.log("-->deleteClassroom", case_code);
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.delete(
      `${process.env.APPLICATION_WORKER_ENDPOINT}/api/cases/${case_code}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    console.log("-->deleteCases.result", response.data);

    return {
      code: "success",
      error: null,
      data: response.data,
    };
  } catch (error: unknown) {
    console.log("-->deleteCases.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

// Delete Case_type
export async function deleteCaseType(case_type_code: string) {
  console.log("-->deleteClassroom", case_type_code);
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.delete(
      `${process.env.APPLICATION_WORKER_ENDPOINT}/api/case-types/${case_type_code}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    console.log("-->deleteCaseType.result", response.data);

    return {
      code: "success",
      error: null,
      data: response.data,
    };
  } catch (error: unknown) {
    console.log("-->deleteCaseType.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

// Update Case_type
export async function updateCaseType(
  case_type_code: string, 
  data: Partial<IUpdateCaseType>
) {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    // Create a clean payload to avoid JSON parsing issues
    const payload = Object.fromEntries(
      Object.entries(data).filter(([, value]) => value !== null && value !== undefined)
    );

    const response = await axios.put(
      `${process.env.APPLICATION_WORKER_ENDPOINT}/api/case-types/${case_type_code}`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log("-->updateCaseType.success", response.data);

    return {
      code: "success",
      error: null,
      data: response.data,
    };
  } catch (error: unknown) {
    console.error("-->updateCaseType.error", error);
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}