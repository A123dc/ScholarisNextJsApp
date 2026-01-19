'use server'

import { verifySession } from "@/lib/session";
import axios from "axios";
import { actionErrorHandler } from "./errorManagement";
// @/actions/plannificationInternshipAreaAction
export async function getListAssignmentList() {
    console.log('-->getListAssignmentList')
    try {
        const session = await verifySession();
        const token = session.accessToken;
        
        const response = await axios.get(`${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/placements`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });
        
        console.log('-->getListAssignmentList.result', response.data);
        
        return {
            code: 'success',
            error: null,
            // CHANGE: Access .body here so 'data' becomes the actual array
            data: response.data.body || [] 
        }
    } catch (error: unknown) {
        console.log('-->getListAssignmentList.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}