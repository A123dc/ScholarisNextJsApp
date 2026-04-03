'use server'

import { verifySession } from "@/lib/session";
import axios from "axios";
import { actionErrorHandler } from "./errorManagement";
import { CreateTeacherRequest, IUpdateTeacherPayload } from "@/types/teacherTypes";
import { IPaginationParams } from "@/types/staffType";

export async function getTeachers(param?: IPaginationParams){
    try {
        const session = await verifySession();
        
        const token = session.accessToken;
        
        const response = await axios.get(`${process.env.AIM_WORKER_ENDPOINT}/api/users/profiles/teachers`,{
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: param,
        });
        
        return {
            code: 'success',
            error: null,
            data: response.data
        }
    } catch (error: unknown) {
        console.log('-->teacherActions.getTeachers.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}


export async function getStaffs(){
    return getTeachers();
}

export async function createTeacher(teacherData: CreateTeacherRequest) {
    console.log('-->createTeacher', teacherData)
    try {
        const session = await verifySession();
        
        const token = session.accessToken;
        

        const response = await axios.post(`${process.env.AIM_WORKER_ENDPOINT}/api/teachers/hire-existing`,
            {...teacherData},
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            }
        );
        
        return {
            code: 'success',
            error: null,
            data: response.data
        }
    } catch (error: unknown) {
        console.log('-->teacherActions.createTeacher.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

// update teacher

export async function updateTeacher(teacher: IUpdateTeacherPayload, userCode: string) {
  console.log('teacher', teacher)
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.put(
      `${process.env.AIM_WORKER_ENDPOINT}/api/teachers/${userCode}`,
      { ...teacher },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log("-->updateTeacher.result", response.data);

    return {
      code: "success",
      error: null,
      data: response.data,
    };
  } catch (error: unknown) {
    // const err = error as any;
    // console.log("-->updateTeacher.error", err.response.data);
    console.log("error", error)
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}