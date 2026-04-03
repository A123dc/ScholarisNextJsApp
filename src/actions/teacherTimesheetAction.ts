'use server'

import { verifySession } from "@/lib/session";
import axios from "axios";
import { actionErrorHandler } from "./errorManagement";
import { getPeriodDates } from "@/lib/utils";
import { IUpdateTimesheetEntry } from "@/types/teacherTimesheetTypes";
import { timesheet_statuses } from "@/constant";

export interface TimesheetQueryParams {
    start_date: string;
    end_date: string;
    year_code: string;
}

export async function getTeacherListTimesheet(year_code: string, period: "THIS_MONTH" | "LAST_THREE_MONTH" | "LAST_SIX_MONTH") {

    try {
        const session = await verifySession();
        const token = session.accessToken;
        const startDate = getPeriodDates(period);
        const endDate = new Date().toISOString().split('T')[0];

        const response = await axios.get(`${process.env.TIMETABLE_WORKER_ENDPOINT}/api/timesheets/mine`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            params: {
                start_date: startDate,
                end_date: endDate,
                year_code: year_code
            }
        });

        console.log('-->getTeacherListTimesheet.result', response.data);

        return {
            code: 'success',
            error: null,
            data: response.data.body
        }
    } catch (error: unknown) {
        console.error('-->getTeacherListTimesheet.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

//  ADMIN LOGIN

export interface AdminTimesheetQueryParams {
    academic_year_code: string;
}

export async function getUserListTimesheet(params: AdminTimesheetQueryParams) {
    console.log('--> getUserListTimesheet for user:', params.academic_year_code);

    try {
        const session = await verifySession();
        const token = session.accessToken;

        const response = await axios.get(
            `${process.env.TIMETABLE_WORKER_ENDPOINT}/api/timesheets/admin`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                params: {
                    academic_year_code: params.academic_year_code,
                }
            }
        );

        console.log('--> getUserListTimesheet.result success');

        return {
            code: 'success',
            error: null,
            data: response.data.body?.items || []
        };

    } catch (error: unknown) {
        console.error('--> getUserListTimesheet.error');
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function updateTimesheetEntry(
    entry_code: string,
    data: IUpdateTimesheetEntry
) {
    console.log("--> updateTimesheetEntry", data);

    try {
        const session = await verifySession();
        const token = session.accessToken;

        if (!token) {
            throw new Error("Session expirée ou non autorisée.");
        }
        // 1. Construct payload
        // We spread the data to ensure we don't mutate the original object
        const payload = { ...data };
        // 2. Clean Payload
        // Standard practice: the identifier (entry_code) is in the URL, 
        // so we remove it from the body to avoid potential 400 Bad Request errors.


        // if (payload.entry_code) {
        //     delete (payload as any).entry_code;
        // }
        if (payload.entry_code) {
            delete (payload as Partial<typeof payload>).entry_code;
        }
        const response = await axios.put(
            `${process.env.TIMETABLE_WORKER_ENDPOINT}/api/timesheets/entries/${entry_code}`,
            payload,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            }
        );

        console.log("--> updateTimesheetEntry.result", response.data);

        return {
            code: "success",
            error: null,
            data: response.data,
        };
    } catch (error: unknown) {
        console.error("--> updateTimesheetEntry.error", error);
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function updateTimesheetStatus(
    timesheet_code: string,
    status: timesheet_statuses
) {
    console.log("--> Updating Timesheet:", timesheet_code, "to", status);

    try {
        const session = await verifySession();
        const token = session.accessToken;

        const response = await axios.put(
            `${process.env.TIMETABLE_WORKER_ENDPOINT}/api/timesheets/${timesheet_code}/status`,
            {
                status_code: status
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            }
        );

        console.log("--> timesheetStatus.success", response.data);

        return {
            code: "success",
            error: null,
            data: response.data,
        };
    } catch (error: unknown) {
        console.error("--> timesheetStatus.error", error);
        return actionErrorHandler(error);
    }
}

export async function getTimesheetDetails(timesheet_code: string) {
    console.log('--> getTimesheetDetails for user:', timesheet_code);

    try {
        const session = await verifySession();
        const token = session.accessToken;

        const response = await axios.get(
            `${process.env.TIMETABLE_WORKER_ENDPOINT}/api/timesheets/${timesheet_code}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            }
        );

        console.log('--> getTimesheetDetails.result success');
        const item = response.data.body?.item;

        return {
            code: 'success',
            error: null,
            data: item ? [item] : []
        };

    } catch (error: unknown) {
        console.error('--> getUserListTimesheet.error');
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}