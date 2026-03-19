/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useCallback, useEffect } from "react";
import { showToast } from "@/components/ui/showToast";
import {
  staffGetMyLeaveRequestDetails,
  enrichLeaveRequest,
  searchLeaveMessages,
} from "@/actions/requestSubmissionActions";
import { IEnrichRequestType, IGetMessage } from "@/types/requestType";

interface ILeaveDetail {
  leave_code: string;
  user_code: string;
  type_code: "ANNUAL" | "SICK" | "UNPAID";
  start_date: string;
  end_date: string;
  reason: string;
  status_code: "SUBMITTED" | "APPROVED" | "REJECTED" | "CANCELLED" | string;
  dept_comment: string | null;
  hr_user_code: string | null;
  hr_comment: string | null;
  dept_user_code: string | null;
  created_at: string;
  updated_at: string;
  handle_start_time: string | null;
  handle_end_time: string | null;
}

interface ILeaveSubmiter {
  user_code: string;
  user_name: string;
  email: string;
  first_name: string;
  last_name: string;
  gender: string;
  phone_number: string;
  avatar_url: string | null;
  [key: string]: any;
}

interface ILeaveDetailsResponse {
  item: ILeaveDetail;
  submiter: ILeaveSubmiter;
}

interface UseLeaveDetailsReturn {
  leave: ILeaveDetail | null;
  submiter: ILeaveSubmiter | null;
  messages: IGetMessage[];
  loading: boolean;
  messagesLoading: boolean;
  error: string | null;
  sendingMessage: boolean;
  fetchLeaveDetails: () => Promise<void>;
  fetchMessages: (showLoading?: boolean) => Promise<void>;
  sendMessage: (data: IEnrichRequestType) => Promise<boolean>;
  refresh: () => Promise<void>;
}

export const useLeaveDetails = (
  leaveCode: string
): UseLeaveDetailsReturn => {
  const [leave, setLeave] = useState<ILeaveDetail | null>(null);
  const [submiter, setSubmiter] = useState<ILeaveSubmiter | null>(null);
  const [messages, setMessages] = useState<IGetMessage[]>([]);
  const [loading, setLoading] = useState(!!leaveCode);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sendingMessage, setSendingMessage] = useState(false);

  const fetchLeaveDetails = useCallback(async () => {
    if (!leaveCode) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await staffGetMyLeaveRequestDetails(leaveCode);
      console.log("staffGetMyLeaveRequestDetails.result", result);
      if (result.code === "success") {
        const data = result.data.body as ILeaveDetailsResponse;
        console.log("staffGetMyLeaveRequestDetails.data", data);
        setLeave(data?.item || null);
        setSubmiter(data?.submiter || null);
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
  }, [leaveCode]);

  const fetchMessages = useCallback(async (showLoading = true) => {
    if (!leaveCode) return;

    if (showLoading) {
      setMessagesLoading(true);
    }
    try {
      const result = await searchLeaveMessages(leaveCode);
      if (result.code === "success") {
        const messagesData = result.data?.body?.messages || [];
        setMessages(messagesData);
      } else {
        console.error("Erreur lors de la récupération des messages:", result.error);
        setMessages([]);
      }
    } catch (err: any) {
      console.error("Erreur lors de la récupération des messages:", err);
      setMessages([]);
    } finally {
      if (showLoading) {
        setMessagesLoading(false);
      }
    }
  }, [leaveCode]);

  const sendMessage = useCallback(
    async (data: IEnrichRequestType): Promise<boolean> => {
      if (!leaveCode) return false;

      setSendingMessage(true);
      try {
        const result = await enrichLeaveRequest(leaveCode, data);
        if (result.code === "success") {
          showToast({
            variant: "success-solid",
            message: "Message envoyé",
          });
          // Rafraîchir les messages silencieusement (sans afficher le loader)
          await fetchMessages(false);
          return true;
        } else {
          showToast({
            variant: "error-solid",
            message: result.error || "Erreur lors de l'envoi",
          });
          return false;
        }
      } catch (err: any) {
        showToast({ variant: "error-solid", message: err.message });
        return false;
      } finally {
        setSendingMessage(false);
      }
    },
    [leaveCode, fetchMessages]
  );

  const refresh = useCallback(async () => {
    await Promise.all([fetchLeaveDetails(), fetchMessages()]);
  }, [fetchLeaveDetails, fetchMessages]);

  useEffect(() => {
    fetchLeaveDetails();
    fetchMessages();
  }, [fetchLeaveDetails, fetchMessages]);

  return {
    leave,
    submiter,
    messages,
    loading,
    messagesLoading,
    error,
    sendingMessage,
    fetchLeaveDetails,
    fetchMessages,
    sendMessage,
    refresh,
  };
};

