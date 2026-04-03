'use server'

import { verifySession } from "@/lib/session";
import axios from "axios";
import { actionErrorHandler } from "./errorManagement";




// Director-data
export async function directorDataFromManagementDashboard() {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.get(
      `${process.env.DASHBOARD_WORKER_ENDPOINT}/api/dashboards/director`,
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
    console.log("-->directorDataFromManagementDashboard.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

// Financial-data
export async function financialDataFromManagementDashboard() {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.get(
      `${process.env.DASHBOARD_WORKER_ENDPOINT}/api/dashboards/financial`,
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
    console.log("-->financialDataFromManagementDashboard.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

// Teacher-data
export async function teacherDataFromManagementDashboard() {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.get(
      `${process.env.DASHBOARD_WORKER_ENDPOINT}/api/dashboards/teacher`,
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
    console.log("-->teacherDataFromManagementDashboard.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

// Student-data
export async function studentDataFromManagementDashboard() {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.get(
      `${process.env.DASHBOARD_WORKER_ENDPOINT}/api/dashboards/student`,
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
    console.log("-->studentDataFromManagementDashboard.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

// Academic-data
export async function academicDataFromManagementDashboard() {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.get(
      `${process.env.DASHBOARD_WORKER_ENDPOINT}/api/dashboards/academic`,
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
    console.log("-->academicDataFromManagementDashboard.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

//  Report
export interface StudentQueryParam {
    curriculum_code: string;
    academic_year_code: string;
}

export async function getStudentEnrollmentReports(params: StudentQueryParam) {
    const { curriculum_code, academic_year_code } = params;

    console.log('--> Fetching PDF for:', curriculum_code, academic_year_code);

    try {
        const session = await verifySession();
        const token = session.accessToken;

        const response = await axios.get(
            `${process.env.DASHBOARD_WORKER_ENDPOINT}/api/reports/enrollments/students`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                params: {
                  curriculum_code: curriculum_code,
                  academic_year_code: academic_year_code,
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
        console.error('--> getStudentEnrollmentReports.error');
        const errResult = actionErrorHandler(error);
        return errResult
    }
}


//  StatCards

// Success-rate
export async function getSuccessRate() {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.get(
      `${process.env.DASHBOARD_WORKER_ENDPOINT}/api/dashboards/academic/cards/success-rate`,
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
    console.log("-->getSuccessRate.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

// Average-rate
export async function getAverageGrade() {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.get(
      `${process.env.DASHBOARD_WORKER_ENDPOINT}/api/dashboards/academic/cards/average-grade`,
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
    console.log("-->getAverageGrade.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

// Dropout-rate
export async function getDropoutGrade() {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.get(
      `${process.env.DASHBOARD_WORKER_ENDPOINT}/api/dashboards/academic/cards/dropout-rate`,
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
    console.log("-->getDropoutGrade.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

// Difficult-courses
export async function getDifficultCourses() {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.get(
      `${process.env.DASHBOARD_WORKER_ENDPOINT}/api/dashboards/academic/cards/difficult-courses`,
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
    console.log("-->getDifficultCourses.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

// Absence-rate
export async function getAbsenceRate() {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.get(
      `${process.env.DASHBOARD_WORKER_ENDPOINT}/api/dashboards/academic/cards/absence-rate`,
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
    console.log("-->getAbsenceRate.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

// Student-at-risk
export async function getAtRiskStudent() {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.get(
      `${process.env.DASHBOARD_WORKER_ENDPOINT}/api/dashboards/academic/cards/students-at-risk`,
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
    console.log("-->getAtRiskStudent.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

