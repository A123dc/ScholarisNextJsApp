/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useCallback, useEffect } from "react";
import { showToast } from "@/components/ui/showToast";
import {
  studentDeleteRequest,
  studentGetListOfRequest,
  studentSubmitRequest,
  studentUpdateRequest,
} from "@/actions/requestSubmissionActions";
import { ISubmitRequestType, IUpdateRequest } from "@/types/requestType";
import { REQUEST_TYPES, request_status } from "@/constant";

export interface IStudentRequest {
  request_code: string;              // UUID
  ticket_number: string;             // Format REQ-XXXX
  student_user_code: string;         // Code utilisateur étudiant
  type_code: keyof typeof REQUEST_TYPES; // Utilise les clés de votre enum (ex: "ADMIN_DOC")
  subject: string;
  details: string;
  status_code: request_status | string;
  assigned_agent_user_code: string | null; // Peut être nul si non assigné
  created_at: string;                // ISO Date string
  updated_at: string;                // ISO Date string
  messages?: Array<{
    message_code: string;
    content: string;
    created_at: string;
    created_by_user_code: string;
    attachments?: Array<{
      file_name: string;
      file_url: string;
    }>;
  }>;
}

export interface IRequestEmitter {
  user_code: string;
    "user_name": "admin@edu.cm",
    "email": "mistrand01@yopmail.com",
    "first_name": "Admin",
    last_name: string;
    gender: string;
    phone_number: string;
    country: string | null;
    city: string | null;
    street: string | null;
    address_details: string | null;
    status_code: string;
    avatar_url: string | null;
    place_of_birth: string | null;
    date_of_birth: string | null;
    ethnicity_code: string | null;
    marital_status_code: string | null;
    cni_number: string | null;
    cni_issue_date: string | null;
    cni_issue_location: string | null;
    is_verified: number;
    curriculum_name: string;
}

interface UseStudentRequestsDataReturn {
  requests: IStudentRequest[];
  loading: boolean;
  error: string | null;
  fetchRequests: () => Promise<void>;
  handleSubmitRequest: (data: ISubmitRequestType) => Promise<boolean>;
  handleUpdateRequest: (requestCode: string, data: IUpdateRequest) => Promise<boolean>;
  handleDeleteRequest: (requestCode: string) => Promise<boolean>;
  refresh: () => Promise<void>;
}

export const useStudentRequestsData = (): UseStudentRequestsDataReturn => {
  const [requests, setRequests] = useState<IStudentRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await studentGetListOfRequest();
      console.log('-->fetchRequests.result', result)
      if (result.code === "success") {
        setRequests(result.data?.body || result.data || []);
      } else {
        showToast({
          variant: "error-solid",
          message: result.error || "Erreur de chargement",
        });
        setError(result.code);
      }
    } catch (err: any) {
      setError(err.message);
      showToast({ variant: "error-solid", message: err.message });
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSubmitRequest = useCallback(
    async (data: ISubmitRequestType): Promise<boolean> => {
      try {
        console.log('-->handleSubmitRequest.data', data);

        const result = await studentSubmitRequest(data);
        console.log('-->handleSubmitRequest.result', result);

        if (result.code === "success") {
          showToast({
            variant: "success-solid",
            message: "Requête créée avec succès!",
          });
          await fetchRequests();
          return true;
        } else {
          showToast({
            variant: "error-solid",
            message: result.error || "Erreur lors de la création",
          });
          return false;
        }
      } catch (err: any) {
        showToast({ variant: "error-solid", message: err.message });
        return false;
      }
    },
    [fetchRequests]
  );

  const handleUpdateRequest = useCallback(
    async (requestCode: string, data: IUpdateRequest): Promise<boolean> => {
      try {
        const result = await studentUpdateRequest(requestCode, data);

        if (result.code === "success") {
          showToast({
            variant: "success-solid",
            message: "Requête mise à jour avec succès!",
          });
          await fetchRequests(); // Refresh the table
          return true;
        } else {
          showToast({
            variant: "error-solid",
            message: result.error || "Erreur lors de la mise à jour",
          });
          return false;
        }
      } catch (err: any) {
        showToast({ variant: "error-solid", message: err.message });
        return false;
      }
    },
    [fetchRequests]
  );

  const handleDeleteRequest = useCallback(
    async (requestCode: string): Promise<boolean> => {
      try {
        const result = await studentDeleteRequest(requestCode);
        
        if (result.code === "success") {
          showToast({
            variant: "success-solid",
            message: "Requête supprimée avec succès",
          });
          await fetchRequests(); // Refresh table
          return true;
        } else {
          showToast({
            variant: "error-solid",
            message: result.error || "Erreur lors de la suppression",
          });
          return false;
        }
      } catch (err: any) {
        showToast({ variant: "error-solid", message: err.message });
        return false;
      }
    },
    [fetchRequests]
  );

  const refresh = useCallback(async () => {
    await fetchRequests();
  }, [fetchRequests]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  return {
    requests,
    loading,
    error,
    fetchRequests,
    handleSubmitRequest,
    handleUpdateRequest,
    handleDeleteRequest,
    refresh,
  };
};
