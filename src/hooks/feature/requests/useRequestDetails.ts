/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useCallback, useEffect } from "react";
import { showToast } from "@/components/ui/showToast";
import {
  getRequestDetails,
  enrichStudentRequest,
  searchMessages,
} from "@/actions/requestSubmissionActions";
import { IEnrichRequestType, IGetMessage } from "@/types/requestType";
import { IRequestEmitter, IStudentRequest } from "./useStudentRequestsData";

interface UseRequestDetailsReturn {
  request: IStudentRequest | null;
  messages: IGetMessage[];
  loading: boolean;
  messagesLoading: boolean;
  error: string | null;
  sendingMessage: boolean;
  emitter: IRequestEmitter | null;
  fetchRequestDetails: () => Promise<void>;
  fetchMessages: (showLoading?: boolean) => Promise<void>;
  sendMessage: (data: IEnrichRequestType) => Promise<boolean>;
  refresh: () => Promise<void>;
}

export const useRequestDetails = (
  requestCode: string
): UseRequestDetailsReturn => {
  const [request, setRequest] = useState<IStudentRequest | null>(null);
  const [emitter, setEmitter] = useState<IRequestEmitter | null>(null);
  const [messages, setMessages] = useState<IGetMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sendingMessage, setSendingMessage] = useState(false);

  const fetchRequestDetails = useCallback(async () => {
    if (!requestCode) return;

    setLoading(true);
    setError(null);

    try {
      const result = await getRequestDetails(requestCode);
      console.log("getRequestDetails.result", result);
      if (result.code === "success") {
        console.log("getRequestDetails.result.data", result.data);
        setRequest(result.data?.body?.item || result.data || null);
        setEmitter(result.data?.body?.emitter || null);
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
  }, [requestCode]);

  const fetchMessages = useCallback(async (showLoading = true) => {
    if (!requestCode) return;

    if (showLoading) {
      setMessagesLoading(true);
    }
    try {
      const result = await searchMessages(requestCode);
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
  }, [requestCode]);

  const sendMessage = useCallback(
    async (data: IEnrichRequestType): Promise<boolean> => {
      if (!requestCode) return false;

      setSendingMessage(true);
      try {
        const result = await enrichStudentRequest(requestCode, data);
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
    [requestCode, fetchMessages]
  );

  const refresh = useCallback(async () => {
    await Promise.all([fetchRequestDetails(), fetchMessages()]);
  }, [fetchRequestDetails, fetchMessages]);

  useEffect(() => {
    fetchRequestDetails();
    fetchMessages();
  }, [fetchRequestDetails, fetchMessages]);

  return {
    request,
    messages,
    loading,
    messagesLoading,
    error,
    sendingMessage,
    fetchRequestDetails,
    fetchMessages,
    sendMessage,
    refresh,
    emitter,
  };
};

