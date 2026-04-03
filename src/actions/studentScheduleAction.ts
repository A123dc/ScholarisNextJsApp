'use server'

import { verifySession } from "@/lib/session";
import axios from "axios";
import { actionErrorHandler } from "./errorManagement";

export interface MyFinancialSummaryParam {
    academicYear: string;
}

export async function getMyFinancialSummary(params: MyFinancialSummaryParam) {
    const { academicYear } = params;
    
    try {
        const session = await verifySession();
        const token = session.accessToken;

        const response = await axios.get(`${process.env.FINANCIAL_WORKER_ENDPOINT}/api/students/financial-summary`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            params: {
                // Change 'academicYear' to 'academic_year_code' to match the API
                academic_year_code: academicYear, 
            },
        });

        console.log('-->getMyFinancialSummary.result', response.data);

        return {
            code: 'success',
            error: null,
            data: response.data.body
        }
    } catch (error: unknown) {
        console.error('--> getScholarshipCertificate.error');
        const errResult = actionErrorHandler(error);
        return errResult
    }
}


// TIMESHEET REPORT.

export interface WeeklyTimetableQueryParam {
    academic_year_code: string;
    student_code: string;
    end_date: string;
    lang: string;
    start_date: string;
}

export async function getMyWeeklyTimetable(params: WeeklyTimetableQueryParam) {
    const { student_code, academic_year_code, end_date, start_date, lang } = params;

    console.log('--> Fetching PDF for:', student_code, academic_year_code, start_date, end_date, lang);

    try {
        const session = await verifySession();
        const token = session.accessToken;

        const response = await axios.get(
            `${process.env.REPORT_WORKER_ENDPONT}/pdf/students/weekly-timetable/${student_code}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                params: {
                    lang: lang,
                    academic_year_code: academic_year_code,
                    start_date: start_date,
                    end_date: end_date,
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
        console.error('--> getWeeklyTimetable.error');
        const errResult = actionErrorHandler(error);
        return errResult
    }
}