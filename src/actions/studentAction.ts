/* eslint-disable @typescript-eslint/no-explicit-any */
'use server'

import { verifySession } from "@/lib/session";
import { IDeliberationDashboardDataParams, IInitiateStudentApplication, IUpdateStudentApplication } from "@/types/staffType";
import axios from "axios";
import { actionErrorHandler } from "./errorManagement";
import { IImportStudentApplicationInBulkJSON } from "@/types/userType";

export async function initiateStudentApplication(applicationData: IInitiateStudentApplication) {
    console.log('-->initiateStudentApplication', applicationData)
    try {
        const session = await verifySession();

        const token = session.accessToken;

        const response = await axios.post(`${process.env.APPLICATION_WORKER_ENDPOINT}/api/admin/student-applications/initiate`, {
            ...applicationData
        }, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });
        console.log('-->initiateStudentApplication.result', response.data);

        return {
            code: 'success',
            error: null,
            data: response.data
        }
    } catch (error: unknown) {
        console.log('-->initiateStudentApplication.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function updateStudentApplication(payload: IUpdateStudentApplication, application_code: string) {
    try {
        const session = await verifySession();
        const token = session.accessToken;

        const response = await axios.put(
            `${process.env.APPLICATION_WORKER_ENDPOINT}/api/admin/student-applications/${application_code}`,
            payload,
            { headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } }
        );

        return { code: "success", error: null, data: response.data };
    } catch (error: unknown) {
        console.log('-->updateStudentApplication.error')
        return actionErrorHandler(error);
    }
}
export async function getStudentApplication(applicationCode: string) {
    console.log('-->getStudentApplication', applicationCode)
    try {
        const session = await verifySession();

        const token = session.accessToken;
        const response = await axios.get(`${process.env.APPLICATION_WORKER_ENDPOINT}/api/admin/student-applications/${applicationCode}`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });
        console.log('-->getStudentApplication.result', response.data);

        return {
            code: 'success',
            error: null,
            data: response.data
        }
    } catch (error: unknown) {
        console.log('-->getStudentApplication.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function getStudentApplicationList(params?: {
    limit?: number;
    offset?: number;
    keyword?: string;
    status_code?: string;
}) {
    console.log('-->getStudentApplicationList')
    try {
        const session = await verifySession();

        const token = session.accessToken;

        const response = await axios.get(`${process.env.APPLICATION_WORKER_ENDPOINT}/api/admin/student-applications`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            params: {
                ...params,
                page_size: params?.limit,
                page: params?.offset,
            },
        });
        console.log('-->getStudentApplicationList.result', response.data);

        return {
            code: 'success',
            error: null,
            data: response.data
        }
    } catch (error: unknown) {
        console.log('-->getStudentApplicationList.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function reviewStudentApplication(applicationCode: string, status: 'APPROVED' | 'REJECTED', rejectionReason?: string) {
    console.log('-->reviewStudentApplication', applicationCode, status)
    try {
        const session = await verifySession();

        const token = session.accessToken;

        const requestBody: any = { status };
        if (status === 'REJECTED' && rejectionReason) {
            requestBody.reason = rejectionReason;
        }

        const response = await axios.post(`${process.env.APPLICATION_WORKER_ENDPOINT}/api/admin/student-applications/${applicationCode}/review`, requestBody, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });
        console.log('-->reviewStudentApplication.result', response.data);

        return {
            code: 'success',
            error: null,
            data: response.data
        }
    } catch (error: unknown) {
        console.log('-->reviewStudentApplication.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function convertStudentApplication(applicationCode: string) {
    console.log('-->convertStudentApplication', applicationCode)
    try {
        const session = await verifySession();

        const token = session.accessToken;

        const response = await axios.post(`${process.env.APPLICATION_WORKER_ENDPOINT}/api/admin/student-applications/${applicationCode}/convert`, {}, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });
        console.log('-->convertStudentApplication.result', response.data);

        return {
            code: 'success',
            error: null,
            data: response.data
        }
    } catch (error: unknown) {
        console.log('-->convertStudentApplication.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function getStudentDetails(userCode: string) {
    console.log('-->getStudentDetails', userCode);
    try {
        const session = await verifySession();
        const token = session.accessToken;

        const response = await axios.get(`${process.env.STUDENT_WORKER_ENDPOINT}/api/students/${userCode}`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });

        console.log('-->getStudentDetails.result', response.data);

        return {
            code: 'success',
            error: null,
            data: response.data
        };
    } catch (error: unknown) {
        console.error('-->getStudentDetails.error', error);
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function importStudentsInBulkJSON(payload: IImportStudentApplicationInBulkJSON[]) {
    try {
        // console.log('-->payload', payload);
        const session = await verifySession();

        const token = session.accessToken;

        const response = await axios.post(`${process.env.APPLICATION_WORKER_ENDPOINT}/api/admin/student-applications/initiate-bulk`, payload, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });

        return {
            code: 'success',
            error: null,
            data: response.data
        }
    } catch (error: unknown) {
        console.log('-->importStudentsInBulkJSON.error', error)
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function createNewAnnualEnrollment(student_code: string, academic_year_code: string, curriculum_code: string) {
    try {
        const session = await verifySession();

        const token = session.accessToken;

        const response = await axios.post(`${process.env.STUDENT_WORKER_ENDPOINT}/api/students/${student_code}/enrollments`, {
            "academic_year_code": academic_year_code,
            "curriculum_code": curriculum_code,
            "notes": "RAS"
        }, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });

        return {
            code: 'success',
            error: null,
            data: response.data
        }
    } catch (error: unknown) {
        console.log('-->createNewAnnualEnrollment.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function downloadDocument(documentUrl: string) {
    console.log('-->downloadDocument', documentUrl);
    try {
        const response = await axios.get(documentUrl, {
            responseType: 'arraybuffer',
        });

        const contentType = response.headers['content-type'] || 'application/octet-stream';
        const base64 = Buffer.from(response.data).toString('base64');

        return {
            code: 'success',
            error: null,
            data: {
                content: base64,
                contentType: contentType
            }
        };
    } catch (error: unknown) {
        console.log('-->downloadDocument.error', error);
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function getCurriculumnEnrollments(curriculum_code: string, academic_year_code: string) {
    try {
        const session = await verifySession();

        const token = session.accessToken;
        const response = await axios.get(`${process.env.STUDENT_WORKER_ENDPOINT}/api/students/enrollments/${curriculum_code}/years/${academic_year_code}`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });

        return {
            code: 'success',
            error: null,
            data: response.data
        }
    } catch (error: unknown) {
        console.log('-->getCurriculumnEnrollments.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}


//  STUDENT REPORTs
export interface StudentCertificatePathParam {
    academicYear: string;
    studentCode: string;
    lang: string;
}

export async function getScholarshipCertificate(params: StudentCertificatePathParam) {
    const { studentCode, academicYear, lang } = params;

    console.log('--> Fetching PDF for:', studentCode, academicYear, lang);

    try {
        const session = await verifySession();
        const token = session.accessToken;

        const response = await axios.get(
            `${process.env.REPORT_WORKER_ENDPONT}/pdf/students/certificate/${studentCode}/${academicYear}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                params: {
                    lang: lang,
                },
                // CRITICAL: Tells Axios not to parse as JSON
                responseType: 'arraybuffer',
                // responseType: 'blob',

            }
        );

        // Convert binary buffer to Base64 string
        const base64 = Buffer.from(response.data).toString('base64');

        return {
            code: 'success',
            error: null,
            data: base64,
            //    data: response.data,

        };

    } catch (error: unknown) {
        console.error('--> getScholarshipCertificate.error');
        const errResult = actionErrorHandler(error);
        return errResult
    }
}

export interface StudentsListbyCurriculumParams {
    curriculumCode: string;
    academicYear: string;
    lang: string;
}
export async function getStudentsListbyCurriculum(params: StudentsListbyCurriculumParams) {
    const { curriculumCode, academicYear, lang } = params;

    console.log('--> Fetching PDF for:', curriculumCode, academicYear, lang);

    try {
        const session = await verifySession();
        const token = session.accessToken;

        const response = await axios.get(
            `${process.env.REPORT_WORKER_ENDPONT}/pdf/students/curriculum/${curriculumCode}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                params: {
                    lang: lang,
                    academicYear:academicYear,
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
        console.error('--> getStudentsListbyCurriculum.error');
        const errResult = actionErrorHandler(error);
        return errResult
    }
}


export interface StudentFinancialReportParams
 {
    studentCode: string;
    academicYear: string;
    lang: string;
}
export async function getStudentFinancialReport(params: StudentFinancialReportParams) {
    const { studentCode, academicYear, lang } = params;

    console.log('--> Fetching PDF for:', studentCode, academicYear, lang);

    try {
        const session = await verifySession();
        const token = session.accessToken;

        const response = await axios.get(
            `${process.env.REPORT_WORKER_ENDPONT}/pdf/students/financial-report/${studentCode}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                params: {
                    lang: lang,
                    academicYear:academicYear,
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
        console.error('--> getStudentFinancialReport.error');
        const errResult = actionErrorHandler(error);
        return errResult
    }
}


export async function getDeliberationDashboardData(params: IDeliberationDashboardDataParams) {
    try {
        const session = await verifySession();

        const token = session.accessToken;
        const response = await axios.get(`${process.env.GRADE_WORKER_ENDPOINT}/api/deliberations`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            params,
        });
        console.log('-->getDeliberationDashboardData.result', response.data);

        return {
            code: 'success',
            error: null,
            data: response.data
        }
    } catch (error: unknown) {
        console.log('-->getDeliberationDashboardData.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}


export interface StudentsListByDemeographyParams {
    academicYear: string;
}
export async function StudentsListByDemography(params: StudentsListByDemeographyParams) {
    const { academicYear} = params;

    console.log('--> Fetching PDF for:', academicYear);

    try {
        const session = await verifySession();
        const token = session.accessToken;

        const response = await axios.get(
            `${process.env.REPORT_WORKER_ENDPONT}/pdf/students/demography-report`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                params: {
                    academicYear:academicYear,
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
        console.error('--> StudentsListByDemeography.error');
        const errResult = actionErrorHandler(error);
        return errResult
    }
}



export interface StudentsListDemeographyByCurriculumParams {
    academicYear: string;
    curriculumCode: string;

}
export async function StudentsListDemeographyByCurriculuuum(params: StudentsListDemeographyByCurriculumParams) {
    const { academicYear, curriculumCode} = params;

    console.log('--> Fetching PDF for:', academicYear);

    try {
        const session = await verifySession();
        const token = session.accessToken;

        const response = await axios.get(
            `${process.env.REPORT_WORKER_ENDPONT}/pdf/students/demography-report/${curriculumCode}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                params: {
                    academicYear:academicYear,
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
        console.error('--> StudentsListByDemeography.error');
        const errResult = actionErrorHandler(error);
        return errResult
    }
}



//  Admin get student internship

export interface QueryIntternshipParams {
    year_code?: string;
    [property: string]: any;
}

export async function getStudentListInternships(params: QueryIntternshipParams, student_user_code: string) {
    console.log('-->getListInternships')
    try {
        const session = await verifySession();
        const token = session.accessToken;

        const response = await axios.get(`${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/model/internships/students/${student_user_code}`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            params: params
        });

        console.log('-->getListInternships.result', response.data);

        return {
            code: 'success',
            error: null,
            data: response.data.body
        }
    } catch (error: unknown) {
        const err = error as any
        console.log("student internship", err.response.data.body)
        console.log('-->getListInternships.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}