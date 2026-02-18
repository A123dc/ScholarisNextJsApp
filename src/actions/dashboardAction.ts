'use server'

import { verifySession } from "@/lib/session";
import axios from "axios";
import { actionErrorHandler } from "./errorManagement";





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

export async function getStudentEnrollmentReports(curriculum_code: string, academic_year_code: string) {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.get(
      `${process.env.DASHBOARD_WORKER_ENDPOINT}/api/reports/enrollments/students?curriculum_code=${curriculum_code}&academic_year_code=${academic_year_code}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return {
      code: "success",
      error: null,
      data: response,
    };
  } catch (error: unknown) {
    console.log("-->dashboardAction.getStudentEnrollmentReports.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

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
