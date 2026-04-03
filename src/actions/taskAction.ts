'use server'

import { verifySession } from "@/lib/session";
import axios from "axios";
import { actionErrorHandler } from "./errorManagement";
import { IAddAssignment, IAddLabel, ICreateFullTask, ICreateTask, ICreateTaskType, IGetTaskListQueryParam, IUpdateTaskStatus, IUpdateTaskType } from "@/types/taskType";


export async function createTask(taskInfo: ICreateTask){
    try {
        const session = await verifySession();
        
        const token = session.accessToken;
        

        const response = await axios.post(`${process.env.DASHBOARD_WORKER_ENDPOINT}/api/tasks`, {
        ...taskInfo
        },{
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
        console.log('-->createTask.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function listMyToDoTasks(queryParam: IGetTaskListQueryParam){
    try {
        const session = await verifySession();
        
        const token = session.accessToken;
        

        const response = await axios.get(`${process.env.DASHBOARD_WORKER_ENDPOINT}/api/tasks/to-do`, {
            params: queryParam,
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
        console.log('-->getTaskList.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function ListMyOngoingTasks(queryParam: IGetTaskListQueryParam){
    try {
        const session = await verifySession();
        
        const token = session.accessToken;
        

        const response = await axios.get(`${process.env.DASHBOARD_WORKER_ENDPOINT}/api/tasks/list/ongoing`, {
            params: queryParam,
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
        console.log('-->getTaskList.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function ListMyCompletedTasks(queryParam: IGetTaskListQueryParam){
    try {
        const session = await verifySession();
        
        const token = session.accessToken;
        

        const response = await axios.get(`${process.env.DASHBOARD_WORKER_ENDPOINT}/api/tasks/list/closed`, {
            params: queryParam,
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
        console.log('-->ListMyCompletedTasks.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}













export async function getTaskDetail(task_code: string){
    
    try {
        const session = await verifySession();
        
        const token = session.accessToken;
        

        const response = await axios.get(`${process.env.DASHBOARD_WORKER_ENDPOINT}/api/tasks/${task_code}`, {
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
        console.log('-->getTaskDetail.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function listPendingTasksByRoles(){
    try {
        const session = await verifySession();
        
        const token = session.accessToken;
        

        const response = await axios.get(`${process.env.DASHBOARD_WORKER_ENDPOINT}/api/tasks/pending-by-roles`, {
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
        console.log('-->getTaskList.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function claimTask(task_code: string, user_code: string){
    try {
        const session = await verifySession();
        
        const token = session.accessToken;
        

        const response = await axios.post(`${process.env.DASHBOARD_WORKER_ENDPOINT}/api/tasks/${task_code}/claim`, {
            user_code: user_code
        },{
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
        console.log('-->claimTask.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function updateTaskStatus(task_code: string, payload: IUpdateTaskStatus){
    try {
        const session = await verifySession();
        
        const token = session.accessToken;
        

        const response = await axios.post(`${process.env.DASHBOARD_WORKER_ENDPOINT}/api/tasks/${task_code}/status`, {
            ...payload
        },{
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
        console.log('-->updateTaskStatus.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function startTask(task_code: string){
    try {
        const session = await verifySession();
        
        const token = session.accessToken;
        

        const response = await axios.post(`${process.env.DASHBOARD_WORKER_ENDPOINT}/api/tasks/${task_code}/start`, {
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
        console.log('-->startTask.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function completeTask(task_code: string, note: string){
    try {
        const session = await verifySession();
        
        const token = session.accessToken;
        

        const response = await axios.post(`${process.env.DASHBOARD_WORKER_ENDPOINT}/api/tasks/${task_code}/complete`, {
            note: note
        },{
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
        console.log('-->completeTask.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function addAssignment(task_code: string, payload :IAddAssignment){
    try {
        const session = await verifySession();
        
        const token = session.accessToken;
        

        const response = await axios.post(`${process.env.DASHBOARD_WORKER_ENDPOINT}/api/tasks/${task_code}/assign`, {
            ...payload
        },{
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
        console.log('-->addAssignment.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function deleteAssignment( task_code: string, user_code: string) {
    try {
      const session = await verifySession();
      const token = session.accessToken;
        
      const response = await axios.delete(
        `${process.env.DASHBOARD_WORKER_ENDPOINT}/api/tasks/${task_code}/assign/${user_code}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
  
      console.log("-->deleteAssignment.result", response.data);
  
      return {
        code: "success",
        error: null,
        data: response.data,
      };
    } catch (error: unknown) {
      console.log("-->deleteAssignment.error");
      const errResult = actionErrorHandler(error);
      return errResult;
    }
}

export async function addRoleTarget(task_code: string, role :string){
    try {
        const session = await verifySession();
        
        const token = session.accessToken;
        

        const response = await axios.post(`${process.env.DASHBOARD_WORKER_ENDPOINT}/api/tasks/${task_code}/roles`, {
            role: role
        },{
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
        console.log('-->addRoleTarget.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function deleteRoleTarget( task_code: string, role: string) {
    try {
      const session = await verifySession();
      const token = session.accessToken;
        
      const response = await axios.delete(
        `${process.env.DASHBOARD_WORKER_ENDPOINT}/api/tasks/${task_code}/roles/${role}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
  
      console.log("-->deleteRoleTarget.result", response.data);
  
      return {
        code: "success",
        error: null,
        data: response.data,
      };
    } catch (error: unknown) {
      console.log("-->deleteRoleTarget.error");
      const errResult = actionErrorHandler(error);
      return errResult;
    }
}

export async function listTaskTypes(){
    try {
        const session = await verifySession();
        
        const token = session.accessToken;
        

        const response = await axios.get(`${process.env.DASHBOARD_WORKER_ENDPOINT}/api/tasks/types`, {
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
        console.log('-->listTaskTypes.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function addLabel(task_code: string, payload: IAddLabel){
    try {
        const session = await verifySession();
        
        const token = session.accessToken;
        

        const response = await axios.post(`${process.env.DASHBOARD_WORKER_ENDPOINT}/api/tasks/${task_code}/labels`, {
        ...payload
        },{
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
        console.log('-->addLabel.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function deleteLabel(task_code: string, label_code: string) {
    try {
        const session = await verifySession();
        const token = session.accessToken;

        const response = await axios.delete(
            `${process.env.DASHBOARD_WORKER_ENDPOINT}/api/tasks/${task_code}/labels/${label_code}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        return {
            code: 'success',
            error: null,
            data: response.data,
        };
    } catch (error: unknown) {
        console.log('-->deleteLabel.error');
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function getTaskType(task_type_code: string){
    try {
        const session = await verifySession();
        
        const token = session.accessToken;
        

        const response = await axios.get(`${process.env.DASHBOARD_WORKER_ENDPOINT}/api/tasks/types/${task_type_code}`, {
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
        console.log('-->getTaskType.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function createFullTask(taskInfo: ICreateFullTask){
    try {
        const session = await verifySession();
        
        const token = session.accessToken;
        

        const response = await axios.post(`${process.env.DASHBOARD_WORKER_ENDPOINT}/api/tasks/full`, {
        ...taskInfo
        },{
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
        console.log('-->createFullTask.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function createTaskType(payload: ICreateTaskType){
    try {
        const session = await verifySession();
        
        const token = session.accessToken;
        

        const response = await axios.post(`${process.env.DASHBOARD_WORKER_ENDPOINT}/api/tasks/types`, {
        ...payload
        },{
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
        console.log('-->createTaskType.error')
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function updateTaskType(
    task_type_code: string,
    payload: IUpdateTaskType
) {
    try {
        const session = await verifySession();
        const token = session.accessToken;

        const response = await axios.put(
            `${process.env.DASHBOARD_WORKER_ENDPOINT}/api/tasks/types/${task_type_code}`,
            { ...payload },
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
            data: response.data,
        };
    } catch (error: unknown) {
        console.log('-->updateTaskType.error');
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function deleteTaskType(task_type_code: string) {
    try {
        const session = await verifySession();
        const token = session.accessToken;

        const response = await axios.delete(
            `${process.env.DASHBOARD_WORKER_ENDPOINT}/api/tasks/types/${task_type_code}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        return {
            code: 'success',
            error: null,
            data: response.data,
        };
    } catch (error: unknown) {
        console.log('-->deleteTaskType.error');
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}