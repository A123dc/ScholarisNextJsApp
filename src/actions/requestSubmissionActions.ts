'use server'
import axios, { AxiosError } from "axios";
import { actionErrorHandler } from "./errorManagement";
import { CreateApplicantRequest, Document } from "@/types/requestSubmissionTypes";
import { uploadFile } from "@/lib/fileUpload";
import { getExtension } from "@/lib/utils";
import { verifySession } from "@/lib/session";
import {
  IEnrichRequestType,
  ISubmitRequestType,
  Attachment,
  IParamPagination,
  ICreateStaffLeaveRequest,
  IUpdateStaffLeaveRequest,
  IUpdateRequest,
  IRequestType,
  ILeaveRequestType,
  IUpdateLeaveRequestType,
} from "@/types/requestType";

export async function uploadRequestAttachments(files: File[], student_number: string) {
    try {
        if (!student_number) {
            return {
                code: "USER_NOT_FOUND",
                error: "Numéro étudiant introuvable",
                data: null,
            };
        }

        if (!files || files.length === 0) {
            return {
                code: "success",
                error: null,
                data: [],
            };
        }

        const processName = "requests";
        const timestamp = Date.now();
        const attachments: Attachment[] = [];

        for (const file of files) {
            const fileName = `${timestamp}_${file.name}`;
            const filePath = `${process.env.STUDENT_FILE_NAME_SRC}/${student_number}/${processName}/${timestamp}/${fileName}`;

            const uploadResult = await uploadFile(file, filePath);
            
            if (uploadResult.error) {
                return {
                    code: uploadResult.code ?? "UPLOAD_ERROR",
                    error: `Erreur lors du téléversement du fichier ${file.name}: ${uploadResult.error}`,
                    data: null,
                };
            }

            attachments.push({
                file_name: file.name,
                file_url: process.env.CLOUDFLARE_FILE_BASE_URL + '/' + uploadResult.filePath!,
            });
        }

        return {
            code: "success",
            error: null,
            data: attachments,
        };
    } catch (error: unknown) {
        console.log("-->requestSubmissionActions.uploadRequestAttachments.error", error);
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function uploadMessageAttachments(files: File[], request_code: string) {
    try {
        console.log("-->uploadMessageAttachments.start", { 
            filesCount: files?.length, 
            request_code,
            filesInfo: files?.map(f => ({ name: f.name, size: f.size, type: f.type }))
        });

        if (!request_code) {
            console.log("-->uploadMessageAttachments.error: REQUEST_NOT_FOUND");
            return {
                code: "REQUEST_NOT_FOUND",
                error: "Code de requête introuvable",
                data: null,
            };
        }

        if (!files || files.length === 0) {
            console.log("-->uploadMessageAttachments: No files provided");
            return {
                code: "success",
                error: null,
                data: [],
            };
        }

        // Récupérer le user_code depuis la session
        const session = await verifySession();
        if (!session?.user?.user_code) {
            console.log("-->uploadMessageAttachments.error: USER_NOT_FOUND", { session: !!session });
            return {
                code: "USER_NOT_FOUND",
                error: "Utilisateur non authentifié",
                data: null,
            };
        }

        const userCode = session.user.user_code;
        console.log("-->uploadMessageAttachments: User code", userCode);
        const attachments: Attachment[] = [];

        for (const file of files) {
            // Structure: Chats/{channelId}/{isUser}/{fichier}
            // channelId = request_code, isUser = user_code, fichier = nom du fichier
            const filePath = `Chats/${request_code}/${userCode}/${file.name}`;
            console.log("-->uploadMessageAttachments: Uploading file", { 
                fileName: file.name, 
                filePath,
                fileSize: file.size,
                fileType: file.type
            });

            const uploadResult = await uploadFile(file, filePath);
            console.log("-->uploadMessageAttachments: Upload result", { 
                error: uploadResult.error, 
                code: uploadResult.code,
                filePath: uploadResult.filePath
            });
            
            if (uploadResult.error) {
                console.log("-->uploadMessageAttachments.error: Upload failed", uploadResult);
                return {
                    code: uploadResult.code ?? "UPLOAD_ERROR",
                    error: `Erreur lors du téléversement du fichier ${file.name}: ${uploadResult.error}`,
                    data: null,
                };
            }

            const fileUrl = process.env.CLOUDFLARE_FILE_BASE_URL + '/' + uploadResult.filePath!;
            console.log("-->uploadMessageAttachments: File URL", fileUrl);

            attachments.push({
                file_name: file.name,
                file_url: fileUrl,
            });
        }

        console.log("-->uploadMessageAttachments.success", { attachmentsCount: attachments.length });
        return {
            code: "success",
            error: null,
            data: attachments,
        };
    } catch (error: unknown) {
        console.log("-->requestSubmissionActions.uploadMessageAttachments.error", error);
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function searchStudentByMatricule(matricule: string) {
    try {
        const response = await axios.get(
            `${process.env.APPLICATION_WORKER_ENDPOINT}/api/public/student-applications/${matricule}`,
            {
                headers: {
                    "X-API-Key": process.env.PUBLIC_API_KEY,
                },
            }
        );

        // console.log('-->getTeachers result', response);

        return {
            code: "success",
            error: null,
            data: response.data,
        };
    } catch (error: unknown) {
        console.log("-->requestSubmissionActions.searchStudentByMatricule.error");
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

interface UploadDocumentsParams {
    cniRecto: File;
    cniVerso: File;
    photo4x4: File;
    releveNotes: File;
    diplome: File;
    acteNaissance: File;
    pageResultatConcours: File;
    pageNomConcours: File;
    matricule: string;
}

export async function uploadApplicationDocuments(params: UploadDocumentsParams) {
    try {
        const {
            cniRecto,
            cniVerso,
            photo4x4,
            releveNotes,
            diplome,
            acteNaissance,
            pageResultatConcours,
            pageNomConcours,
            matricule
        } = params;

        const basePath = `${process.env.STUDENT_FILE_NAME_SRC}/${matricule}/enrollment`;

        // Définir les chemins pour chaque document
        const cniRectoPath = `${basePath}/CNI_RECTO${getExtension(cniRecto.name)}`;
        const cniVersoPath = `${basePath}/CNI_VERSO${getExtension(cniVerso.name)}`;
        const photo4x4Path = `${basePath}/PHOTO4X4${getExtension(photo4x4.name)}`;
        const releveNotesPath = `${basePath}/MARK_SHEET${getExtension(releveNotes.name)}`;
        const diplomePath = `${basePath}/DIPLOME${getExtension(diplome.name)}`;
        const acteNaissancePath = `${basePath}/BIRTH_CERTIFICATE${getExtension(acteNaissance.name)}`;
        const pageResultatConcoursPath = `${basePath}/CONTENT_RESULT_PAGE${getExtension(pageResultatConcours.name)}`;
        const pageNomConcoursPath = `${basePath}/HEADER_RESULT_PAGE${getExtension(pageNomConcours.name)}`;

        // Upload de chaque fichier
        const uploadedCniRecto = await uploadFile(cniRecto, cniRectoPath);
        if (uploadedCniRecto.error) return { error: "Erreur lors de l'upload de la CNI recto", code: uploadedCniRecto.code, data: null };

        const uploadedCniVerso = await uploadFile(cniVerso, cniVersoPath);
        if (uploadedCniVerso.error) return { error: "Erreur lors de l'upload de la CNI verso", code: uploadedCniVerso.code, data: null };

        const uploadedPhoto4x4 = await uploadFile(photo4x4, photo4x4Path);
        if (uploadedPhoto4x4.error) return { error: "Erreur lors de l'upload de la photo 4x4", code: uploadedPhoto4x4.code, data: null };

        const uploadedReleveNotes = await uploadFile(releveNotes, releveNotesPath);
        if (uploadedReleveNotes.error) return { error: "Erreur lors de l'upload du relevé de notes", code: uploadedReleveNotes.code, data: null };

        const uploadedDiplome = await uploadFile(diplome, diplomePath);
        if (uploadedDiplome.error) return { error: "Erreur lors de l'upload du diplôme", code: uploadedDiplome.code, data: null };

        const uploadedActeNaissance = await uploadFile(acteNaissance, acteNaissancePath);
        if (uploadedActeNaissance.error) return { error: "Erreur lors de l'upload de l'acte de naissance", code: uploadedActeNaissance.code, data: null };

        const uploadedPageResultatConcours = await uploadFile(pageResultatConcours, pageResultatConcoursPath);
        if (uploadedPageResultatConcours.error) return { error: "Erreur lors de l'upload de la page d'entente du résultat", code: uploadedPageResultatConcours.code, data: null };

        const uploadedPageNomConcours = await uploadFile(pageNomConcours, pageNomConcoursPath);
        if (uploadedPageNomConcours.error) return { error: "Erreur lors de l'upload de la page avec le nom", code: uploadedPageNomConcours.code, data: null };

        // Créer le tableau de documents
        const documents: Document[] = [
            {
                type_code: "CNI_RECTO",
                title: "CNI Recto",
                content_url: process.env.CLOUDFLARE_FILE_BASE_URL + '/' + uploadedCniRecto.filePath!
            },
            {
                type_code: "CNI_VERSO",
                title: "CNI Verso",
                content_url: process.env.CLOUDFLARE_FILE_BASE_URL + '/' + uploadedCniVerso.filePath!
            },
            {
                type_code: "PHOTO4X4",
                title: "Photo 4x4",
                content_url: process.env.CLOUDFLARE_FILE_BASE_URL + '/' + uploadedPhoto4x4.filePath!
            },
            {
                type_code: "MARK_SHEET",
                title: "Relevé de notes",
                content_url: process.env.CLOUDFLARE_FILE_BASE_URL + '/' + uploadedReleveNotes.filePath!
            },
            {
                type_code: "DIPLOME",
                title: "Diplôme",
                content_url: process.env.CLOUDFLARE_FILE_BASE_URL + '/' + uploadedDiplome.filePath!
            },
            {
                type_code: "BIRTH_CERTIFICATE",
                title: "Acte de naissance",
                content_url: process.env.CLOUDFLARE_FILE_BASE_URL + '/' + uploadedActeNaissance.filePath!
            },
            {
                type_code: "CONTENT_RESULT_PAGE",
                title: "Page d'entente du résultat de concours",
                content_url: process.env.CLOUDFLARE_FILE_BASE_URL + '/' + uploadedPageResultatConcours.filePath!
            },
            {
                type_code: "HEADER_RESULT_PAGE",
                title: "Page avec le nom du résultat de concours",
                content_url: process.env.CLOUDFLARE_FILE_BASE_URL + '/' + uploadedPageNomConcours.filePath!
            }
        ];

        return {
            code: "success",
            error: null,
            data: documents
        };
    } catch (error: unknown) {
        console.log("-->requestSubmissionActions.uploadApplicationDocuments.error", error);
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function submitAdmissionRequest(formData: CreateApplicantRequest, applicationCode: string) {
  console.log('@@@-->submitAdmissionRequest.formData', formData);
    try {
        const response = await axios.put(
            `${process.env.APPLICATION_WORKER_ENDPOINT}/api/public/student-applications/${applicationCode}/complete`,
            formData,
            {
                headers: {
                    "X-API-Key": process.env.PUBLIC_API_KEY,
                },
            }
        );


        return {
            code: "success",
            error: null,
            data: response.data,
        };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.log('@@@-->submitAdmissionRequest.error', error.response?.data?.body?.fieldErrors);
      console.log("-->requestSubmissionActions.submitAdmissionRequest.error");
      const errResult = actionErrorHandler(error);
      return errResult;
    }
}


export async function studentSubmitRequest(payload: ISubmitRequestType) {
    try {
      const session = await verifySession();
      const token = session.accessToken;
  
      const response = await axios.post(
        `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/student-requests`,
        { ...payload },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      console.log('-->studentSubmitRequest.result', response.data)
  
      return {
        code: "success" as const,
        error: null,
        data: response.data,
      };
    } catch (error: unknown) {
      console.log("-->requestSubmissionActions.studentSubmitRequest.error");
      const errResult = actionErrorHandler(error);
      return errResult;
    }
}

export async function studentUpdateRequest(requestCode: string, payload: IUpdateRequest) {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const requestData = {
      type_code: payload.type_code,
      subject: payload.subject,
      details: payload.initial_message,
      attachments: payload.attachments
    };

    const response = await axios.put(
      `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/student-requests/${requestCode}/details`,
      requestData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log('-->studentUpdateRequest.result', response.data);

    return {
      code: "success" as const,
      error: null,
      data: response.data,
    };
  } catch (error: unknown) {
    console.error("-->requestSubmissionActions.studentUpdateRequest.error", error);
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

export async function studentDeleteRequest(requestCode: string) {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.delete(
      `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/student-requests/${requestCode}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return {
      code: "success" as const,
      error: null,
      data: response.data,
    };
  } catch (error: unknown) {
    console.error("-->studentDeleteRequest.error", error);
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

export async function studentGetListOfRequest() {
    try {
        const session = await verifySession();
        const token = session.accessToken;
        const response = await axios.get(
            `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/student-requests/mine`,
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
        console.log("-->requestSubmissionActions.getListOfRequest.error");
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function adminGetPendingRequestList() {
    try {
        const session = await verifySession();
        const token = session.accessToken;
        const response = await axios.get(
            `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/student-requests/search`,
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
        console.log("-->requestSubmissionActions.adminGetPendingRequestList.error");
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function getRequestDetails(request_code: string) {
    try {
        console.log('-->getRequestDetails.request_code', request_code)
        const session = await verifySession();
        const token = session.accessToken;
        const response = await axios.get(
            `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/student-requests/${request_code}/details`,
            {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
            }
        );
        console.log('-->getRequestDetails.result', response.data)
        return {
            code: "success",
            error: null,
            data: response.data,
        };
    } catch (error: unknown) {
        console.log("-->requestSubmissionActions.getRequestDetails.error");
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function studentEnrichRequest(request_code: string, payload: IEnrichRequestType) {
    try {
      const session = await verifySession();
      const token = session.accessToken;
  
      const response = await axios.post(
        `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/student-requests/${request_code}/messages`,
        { ...payload },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
  
      return {
        code: "success" as const,
        error: null,
        data: response.data,
      };
    } catch (error: unknown) {
      console.log("-->requestSubmissionActions.studentEnrichRequest.error");
      const errResult = actionErrorHandler(error);
      return errResult;
    }
}

export async function genericComment(code: string, parent_level_code: string, payload: IEnrichRequestType) {
    try {
      const session = await verifySession();
      const token = session.accessToken;
  
      const response = await axios.post(
        `${process.env.COMMUNICATION_WORKER_ENDPOINT}/api/conversations/comments/channels/${code}/messages`,
        { ...payload },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          params: { parent_level_code: parent_level_code },
        }
      );
  
      return {
        code: "success" as const,
        error: null,
        data: response.data,
      };
    } catch (error: unknown) {
      console.log("-->requestSubmissionActions.genericComment.error");
      const errResult = actionErrorHandler(error);
      return errResult;
    }
}

export async function enrichStudentRequest (request_code: string, payload: IEnrichRequestType) {
    try {
      const session = await verifySession();
      const token = session.accessToken;
  
      console.log("-->enrichStudentRequest: Sending payload", {
        request_code,
        content: payload.content,
        hasFile: !!payload.file,
        file: payload.file
      });

      const requestBody: { content: string; file?: { title: string; content_url: string; type_code: "DOCUMENT" } } = {
        content: payload.content,
      };

      // Ajouter le fichier seulement s'il est présent
      if (payload.file) {
        requestBody.file = payload.file;
      }

      const response = await axios.post(
        `${process.env.COMMUNICATION_WORKER_ENDPOINT}/api/conversations/comments/students/request/${request_code}/messages`,
        requestBody,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
  
      console.log("-->enrichStudentRequest: Success", response.data);
      return {
        code: "success" as const,
        error: null,
        data: response.data,
      };
    } catch (error: unknown) {
      console.log("-->requestSubmissionActions.enrichStudentRequest.error", error);
      const errResult = actionErrorHandler(error);
      return errResult;
    }
}

export async function searchMessages (request_code: string) {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.get(
      `${process.env.COMMUNICATION_WORKER_ENDPOINT}/api/conversations/channels/${request_code}/messages/search`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    return {
      code: "success" as const,
      error: null,
      data: response.data,
    };
  } catch (error: unknown) {
    console.log("-->requestSubmissionActions.searchMessages.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

export async function assignATeacherToACourseUnit(request_code: string) {
  try {
    const session = await verifySession();
    
    const token = session.accessToken;
    
    const response = await axios.patch(`${process.env.CURRICULUM_WORKER_ENDPOINT}/api/student-requests/${request_code}/assign`,
      {headers: {Authorization: `Bearer ${token}`}}
    );
    
    
    return {
      code: 'success',
      error: null,
      data: response.data
    }
  } catch (error: unknown) {
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

export async function manageRequest(request_code: string, status: "IN_PROGRESS" | "ARCHIVED" | "AWAITING_STUDENT" | "RESOLVED" | "REJECTED") {
  try {
      const session = await verifySession();
      
      const token = session.accessToken;
      
      const response = await axios.patch(`${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/student-requests/${request_code}/status`,
          {
              "status": status
          },
          {headers: {Authorization: `Bearer ${token}`}}
      );
      
      
      return {
          code: 'success',
          error: null,
          data: response.data
      }
  } catch (error: unknown) {
    const err = error as AxiosError;
    console.log("-->requestSubmissionActions.manageRequest.error", err.response);
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

/* ADMIN */

export async function adminStudentPendingRequests(params: IParamPagination) {
    try {
        const session = await verifySession();
        const token = session.accessToken;
        const response = await axios.get(
            `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/student-requests/search`,
            {
                headers: {
                Authorization: `Bearer ${token}`,
                },
                params: { ...params },
            }
        );

        return {
            code: "success",
            error: null,
            data: response.data,
        };
    } catch (error: unknown) {
        console.log("-->requestSubmissionActions.getListOfRequest.error");
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}
export async function adminGetPendingLeaveRequestList(params: IParamPagination) {
  try {
      const session = await verifySession();
      const token = session.accessToken;
      const response = await axios.get(
          `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/leave-requests/search`,
          {
              headers: {
              Authorization: `Bearer ${token}`,
              },
              params: { ...params },
          }
      );

      return {
          code: "success",
          error: null,
          data: response.data,
      };
  } catch (error: unknown) {
      console.log("-->requestSubmissionActions.adminGetPendingLeaveRequestList.error");
      const errResult = actionErrorHandler(error);
      return errResult;
  }
}

export async function STAFFDashboard(academic_year_code: string | null) {
    try {
        const session = await verifySession();
        const token = session.accessToken;
        const response = await axios.get(
            `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/leave-requests/dashboard/admin`,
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
        console.log("-->requestSubmissionActions.STAFFDashboard.error");
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function admniApproveLeaveRequest(leave_code: string, comment: string) {
    try {
        const session = await verifySession();
        
        const token = session.accessToken;
        
        const response = await axios.patch(`${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/leave-requests/${leave_code}/approve`,
            {
                "comment": comment
            },
            {headers: {Authorization: `Bearer ${token}`}}
        );
        
        
        return {
            code: 'success',
            error: null,
            data: response.data
        }
    } catch (error: unknown) {
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

export async function rejectLeaveRequest(leave_code: string, comment: string) {
    try {
        const session = await verifySession();
        
        const token = session.accessToken;
        
        const response = await axios.patch(`${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/leave-requests/${leave_code}/reject`,
            {
                "comment": comment
            },
            {headers: {Authorization: `Bearer ${token}`}}
        );
        
        
        return {
            code: 'success',
            error: null,
            data: response.data
        }
    } catch (error: unknown) {
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}



/* HR */

export async function HRApproveLeaveRequest(leave_code: string, comment: string) {
    try {
        const session = await verifySession();
        
        const token = session.accessToken;
        
        const response = await axios.patch(`${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/leave-requests/${leave_code}/hr-approve`,
            {
                "comment": comment
            },
            {headers: {Authorization: `Bearer ${token}`}}
        );
        
        return {
            code: 'success',
            error: null,
            data: response.data
        }
    } catch (error: unknown) {
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}



export async function takeInChargeOfRequest(request_code: string) {
    try {
      const session = await verifySession();
      
      const token = session.accessToken;
      
      const response = await axios.patch(
        `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/student-requests/${request_code}/assign`,
        {},
        {
          headers: {Authorization: `Bearer ${token}`},
        }
      );
      
      
      return {
        code: 'success',
        error: null,
        data: response.data
      }
    } catch (error: unknown) {
      const errResult = actionErrorHandler(error);
      return errResult;
    }
  }

// STAFF //
export async function staffMyGetRequestList(params: IParamPagination) {
    try {
        const session = await verifySession();
        const token = session.accessToken;
        const response = await axios.get(
            `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/leave-requests/mine`,
            {
                headers: {
                Authorization: `Bearer ${token}`,
                },
                params: { ...params },
            }
        );

        return {
            code: "success",
            error: null,
            data: response.data,
        };
    } catch (error: unknown) {
        console.log("-->requestSubmissionActions.staffMyGetRequestList.error");
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}
export async function staffSendMyLeaveRequest(payload: ICreateStaffLeaveRequest) {
    try {
        const session = await verifySession();
        const token = session.accessToken;
    
        const response = await axios.post(
          `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/leave-requests`,
          { ...payload },
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );
    
        return {
          code: "success" as const,
          error: null,
          data: response.data,
        };
      } catch (error: unknown) {
        console.log("-->requestSubmissionActions.staffSendMyLeaveRequest.error");
        const errResult = actionErrorHandler(error);
        return errResult;
      }
}
export async function getLeaveRequestDetails(leave_code: string) {
    try {
        console.log('-->getLeaveRequestDetails.leave_code', leave_code)
        const session = await verifySession();
        const token = session.accessToken;
        const response = await axios.get(
            `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/leave-requests/${leave_code}`,
            {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
            }
        );
        console.log('-->getLeaveRequestDetails.result', response.data)
        return {
            code: "success",
            error: null,
            data: response.data,
        };
    } catch (error: unknown) {
        console.log("-->requestSubmissionActions.getLeaveRequestDetails.error");
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}
export async function staffDeleteMyLeaveRequest(leave_code: string) {
    try {
      const session = await verifySession();
      const token = session.accessToken;
  
      const response = await axios.delete(
        `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/leave-requests/${leave_code}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
  
      console.log("-->staffDeleteMyLeaveRequest.result", response.data);
  
      return {
        code: "success",
        error: null,
        data: response.data,
      };
    } catch (error: unknown) {
      console.log("-->staffDeleteMyLeaveRequest.error");
      const errResult = actionErrorHandler(error);
      return errResult;
    }
}
export async function staffUpdateMyLeaveRequest(leave_code: string, formData: IUpdateStaffLeaveRequest) {
    try {
        const session = await verifySession();
        const token = session.accessToken;
        const response = await axios.put(
            `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/leave-requests/${leave_code}`,
            formData,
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
        console.log("-->requestSubmissionActions.staffUpdateMyLeaveRequest.error");
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}
export async function staffGetMyLeaveRequestDetails(leave_code: string) {
    try {
        console.log('-->staffGetMyLeaveRequestDetails.leave_code', leave_code)
        const session = await verifySession();
        const token = session.accessToken;
        const response = await axios.get(
            `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/leave-requests/${leave_code}`,
            {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
            }
        );
        console.log('-->staffGetMyLeaveRequestDetails.result', response.data)
        return {
            code: "success",
            error: null,
            data: response.data,
        };
    } catch (error: unknown) {
        console.log("-->requestSubmissionActions.staffGetMyLeaveRequestDetails.error");
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}


// GENERIC CHAT MESSAGES //

export async function genericChatMessages(request_code: string, payload: IEnrichRequestType, parent_level_code: string) {
    try {
      const session = await verifySession();
      const token = session.accessToken;
  
      const response = await axios.post(
        `${process.env.COMMUNICATION_WORKER_ENDPOINT}/api/conversations/comments/channels/${request_code}/messages`,
        { ...payload },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          params: {
            parent_level_code: parent_level_code,
          },
        }
      );
  
      return {
        code: "success" as const,
        error: null,
        data: response.data,
      };
    } catch (error: unknown) {
      console.log("-->requestSubmissionActions.genericChatMessages.error");
      const errResult = actionErrorHandler(error);
      return errResult;
    }
}

// LEAVE REQUEST MESSAGES //

export async function enrichLeaveRequest(leave_code: string, payload: IEnrichRequestType) {
    try {
        const session = await verifySession();
        const token = session.accessToken;
    
        console.log("-->enrichLeaveRequest: Sending payload", {
            leave_code,
            content: payload.content,
            hasFile: !!payload.file,
            file: payload.file
        });

        const requestBody: { content: string; file?: { title: string; content_url: string; type_code: "DOCUMENT" } } = {
            content: payload.content,
        };

        // Ajouter le fichier seulement s'il est présent
        if (payload.file) {
            requestBody.file = payload.file;
        }

        const response = await axios.post(
            `${process.env.COMMUNICATION_WORKER_ENDPOINT}/api/conversations/comments/leave-request/${leave_code}/messages`,
            requestBody,
            {
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            }
        );
    
        console.log("-->enrichLeaveRequest: Success", response.data);
        return {
            code: "success" as const,
            error: null,
            data: response.data,
        };
    } catch (error: unknown) {
      console.log("-->requestSubmissionActions.enrichLeaveRequest.error", error);
      const errResult = actionErrorHandler(error);
      return errResult;
    }
}

export async function searchLeaveMessages(leave_code: string) {
    try {
      const session = await verifySession();
      const token = session.accessToken;
  
      const response = await axios.get(
        `${process.env.COMMUNICATION_WORKER_ENDPOINT}/api/conversations/channels/${leave_code}/messages/search`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
  
      return {
        code: "success" as const,
        error: null,
        data: response.data,
      };
    } catch (error: unknown) {
      console.log("-->requestSubmissionActions.searchLeaveMessages.error");
      const errResult = actionErrorHandler(error);
      return errResult;
    }
}

export async function uploadLeaveMessageAttachments(files: File[], leave_code: string) {
    try {
        console.log("-->uploadLeaveMessageAttachments.start", { 
            filesCount: files?.length, 
            leave_code,
            filesInfo: files?.map(f => ({ name: f.name, size: f.size, type: f.type }))
        });

        if (!leave_code) {
            console.log("-->uploadLeaveMessageAttachments.error: LEAVE_NOT_FOUND");
            return {
                code: "LEAVE_NOT_FOUND",
                error: "Code de congé introuvable",
                data: null,
            };
        }

        if (!files || files.length === 0) {
            console.log("-->uploadLeaveMessageAttachments: No files provided");
            return {
                code: "success",
                error: null,
                data: [],
            };
        }

        // Récupérer le user_code depuis la session
        const session = await verifySession();
        if (!session?.user?.user_code) {
            console.log("-->uploadLeaveMessageAttachments.error: USER_NOT_FOUND", { session: !!session });
            return {
                code: "USER_NOT_FOUND",
                error: "Utilisateur non authentifié",
                data: null,
            };
        }

        const processName = "leave-requests";
        const timestamp = Date.now();
        const attachments: Attachment[] = [];

        for (const file of files) {
            const fileName = `${timestamp}_${file.name}`;
            const filePath = `${process.env.STUDENT_FILE_NAME_SRC}/${session.user.user_code}/${processName}/${leave_code}/${timestamp}/${fileName}`;

            const uploadResult = await uploadFile(file, filePath);
            
            if (uploadResult.error) {
                return {
                    code: uploadResult.code ?? "UPLOAD_ERROR",
                    error: `Erreur lors du téléversement du fichier ${file.name}: ${uploadResult.error}`,
                    data: null,
                };
            }

            attachments.push({
                file_name: file.name,
                file_url: process.env.CLOUDFLARE_FILE_BASE_URL + '/' + uploadResult.filePath!,
            });
        }

        return {
            code: "success",
            error: null,
            data: attachments,
        };
    } catch (error: unknown) {
        console.log("-->uploadLeaveMessageAttachments.error", error);
        const errResult = actionErrorHandler(error);
        return errResult;
    }
}

/* REQUEST TYPE CRUD OPERATIONS */

export async function getRequestTypes() {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.get(
      `${process.env.CURRICULUM_WORKER_ENDPOINT}/api/utilities/requests-types`,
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
    console.log("-->requestSubmissionActions.getRequestTypes.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

export async function createRequestType(payload: IRequestType) {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.post(
      `${process.env.CURRICULUM_WORKER_ENDPOINT}/api/utilities/requests-types`,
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
    console.log("-->requestSubmissionActions.createRequestType.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

export async function updateRequestType(requestTypeCode: string, payload: IRequestType) {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.put(
      `${process.env.CURRICULUM_WORKER_ENDPOINT}/api/utilities/requests-types/${requestTypeCode}`,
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
    console.log("-->requestSubmissionActions.updateRequestType.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

export async function deleteRequestType(requestTypeCode: string) {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.delete(
      `${process.env.CURRICULUM_WORKER_ENDPOINT}/api/utilities/requests-types/${requestTypeCode}`,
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
    console.log("-->requestSubmissionActions.deleteRequestType.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

/* LEAVE REQUEST TYPE CRUD OPERATIONS */

export async function getLeaveRequestTypes() {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.get(
      `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/leave-requests/types?include_inactive=true`,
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
    console.log("-->requestSubmissionActions.getLeaveRequestTypes.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

export async function createLeaveRequestType(payload: ILeaveRequestType) {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.post(
      `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/leave-requests/types`,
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
    console.log("-->requestSubmissionActions.createLeaveRequestType.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

export async function updateLeaveRequestType(type_code: string, payload: IUpdateLeaveRequestType) {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.patch(
      `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/leave-requests/types/${type_code}`,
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
    console.log("-->requestSubmissionActions.updateLeaveRequestType.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}

export async function deleteLeaveRequestType(type_code: string) {
  try {
    const session = await verifySession();
    const token = session.accessToken;

    const response = await axios.delete(
      `${process.env.ADMINISTRATIVE_WORKER_ENDPOINT}/api/leave-requests/types/${type_code}`,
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
    console.log("-->requestSubmissionActions.deleteLeaveRequestType.error");
    const errResult = actionErrorHandler(error);
    return errResult;
  }
}