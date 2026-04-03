/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useCallback, useEffect } from "react";
import { showToast } from "@/components/ui/showToast";
import { getLeaveRequestDetails } from "@/actions/requestSubmissionActions";

interface IStaffLeaveRequest {
  leave_code: string;
  type_code: "ANNUAL" | "SICK" | "UNPAID";
  start_date: string;
  end_date: string;
  reason: string;
  status_code: "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED" | string;
  created_at: string;
  updated_at: string;
  reviewed_at?: string;
  reviewed_by?: string;
  comment?: string;
}

interface UseLeaveRequestDetailsReturn {
  leave: IStaffLeaveRequest | null;
  loading: boolean;
  error: string | null;
  fetchLeaveDetails: () => Promise<void>;
  refresh: () => Promise<void>;
}

export const useLeaveRequestDetails = (
  leaveCode: string
): UseLeaveRequestDetailsReturn => {
  const [leave, setLeave] = useState<IStaffLeaveRequest | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLeaveDetails = useCallback(async () => {
    if (!leaveCode) return;

    setLoading(true);
    setError(null);

    try {
      const result = await getLeaveRequestDetails(leaveCode);
      if (result.code === "success") {
        // La structure de la réponse peut varier selon l'API
        const leaveData = result.data?.body?.item || result.data?.body || result.data || null;
        setLeave(leaveData);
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

  const refresh = useCallback(async () => {
    await fetchLeaveDetails();
  }, [fetchLeaveDetails]);

  useEffect(() => {
    fetchLeaveDetails();
  }, [fetchLeaveDetails]);

  return {
    leave,
    loading,
    error,
    fetchLeaveDetails,
    refresh,
  };
};

