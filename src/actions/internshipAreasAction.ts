'use server'

import { verifySession } from "@/lib/session";
import axios from "axios";
import { actionErrorHandler } from "./errorManagement";
import { ICreateInternshipAreas, IUpdateInternshipAreas } from "@/types/internshipAreaType";

// export async function updateInternshipSites(areas: IUpdateInternshipAreas, id: string) {
  
//   try {
//     const session = await verifySession();
//     const token = session.accessToken;

//     const response = await axios.put(
//       `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/internships/locations/${id}`,
//       { ...areas },
//       {
//         headers: {
//           Authorization: `Bearer ${token}`,
//           "Content-Type": "application/json",
//         },
//       }
//     );

//     console.log("-->updateInternshipSites.result", response.data);

//     return {
//       code: "success",
//       error: null,
//       data: response.data,
//     };
//   } catch (error: unknown) {
//     console.log("-->updateInternshipSites.error");
//     const errResult = actionErrorHandler(error);
//     return errResult;
//   }
// }

export async function updateInternshipSites(areas: IUpdateInternshipAreas, id: string) {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    // Clean the base URL to prevent double slashes
    const baseUrl = process.env.ADMINISTRATIVE_WORKER_ENDPOINT?.replace(/\/$/, "");
    const url = `${baseUrl}/internships/locations/${id}`;

    // IMPORTANT: Log this to your terminal to see the EXACT URL being called
    console.log("DEBUG: Calling PUT URL ->", url);

    const response = await axios.put(
      url,
      {
        name: areas.name,
        capacity: areas.capacity,
        contact: areas.contact,
        availability: areas.availability,
        // Include any other fields your API requires in the body
      },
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
  } catch (error: any) {
    console.error("--> updateInternshipSites.error:", error.response?.status, error.response?.data);
    return actionErrorHandler(error);
  }
}

export async function getInternshipAreasList() {
    console.log('-->getInternshipAreasList')
    try {
        const session = await verifySession();
        
        const token = session.accessToken;
        
        const response = await axios.get(`${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/locations`, {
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
    console.log("--> createInternshipSites", internshipData.name);
    try {
        const session = await verifySession();
        const token = session.accessToken;

        const response = await axios.post(
            `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/internships/locations`,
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