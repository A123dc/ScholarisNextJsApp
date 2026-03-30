/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useCallback, useEffect } from "react";
import { showToast } from "@/components/ui/showToast";
import {
  genericChatMessages,
  searchMessages,
} from "@/actions/requestSubmissionActions";
import { IEnrichRequestType, IGetMessage } from "@/types/requestType";

interface UseLeaveRequestChatReturn {
  messages: IGetMessage[];
  loading: boolean;
  messagesLoading: boolean;
  error: string | null;
  sendingMessage: boolean;
  fetchMessages: (showLoading?: boolean) => Promise<void>;
  sendMessage: (data: IEnrichRequestType) => Promise<boolean>;
  refresh: () => Promise<void>;
}

export const useLeaveRequestChat = (
  leaveCode: string
): UseLeaveRequestChatReturn => {
  const [messages, setMessages] = useState<IGetMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sendingMessage, setSendingMessage] = useState(false);

  const fetchMessages = useCallback(async (showLoading = true) => {
    if (!leaveCode) return;

    if (showLoading) {
      setMessagesLoading(true);
    }
    try {
      const result = await searchMessages(leaveCode);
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
        console.log("-->data", data);
        console.log("-->leaveCode", leaveCode);
        const result = await genericChatMessages(leaveCode, data, "LEAVE_REQUEST");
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
    await fetchMessages();
  }, [fetchMessages]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  return {
    messages,
    loading,
    messagesLoading,
    error,
    sendingMessage,
    fetchMessages,
    sendMessage,
    refresh,
  };
};

