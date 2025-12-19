import { useState, useEffect, useCallback } from 'react';
import { getRecrutementDetail } from '@/actions/recruitmentAction';
import { RecruitmentResponse } from '@/types/recrutementTypes';

// Use the type we just defined
type RecruitmentActionResult = 
  | { code: 'success'; data: RecruitmentResponse; error: null }
  | { code: 'error'; data: null; error: string };

export function useCandidateData(offerCode: string | string[] | undefined) {
  const [data, setData] = useState<RecruitmentResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    console.log("Hook: fetchData triggered for code:", offerCode);

    if (!offerCode || typeof offerCode !== 'string') {
      console.warn("Hook: offerCode is invalid or missing. Current value:", offerCode);
      // If it's missing, we still need to set loading to false 
      // otherwise it shows the loading screen forever
      setLoading(false); 
      return;
    }

    try {
      setLoading(true);
      console.log("Hook: Calling getRecrutementDetail...");
      const result = await getRecrutementDetail(offerCode) as RecruitmentActionResult;
      console.log("Hook: API Result received:", result);

      if (result.code === 'success') {
        setData(result.data);
        setError(null);
      } else {
        setError(result.error);
      }
    } catch (err) {
      console.error("Hook: Catch block error:", err);
      setError("Erreur technique lors de la récupération.");
    } finally {
      setLoading(false);
      console.log("Hook: Loading finished.");
    }
  }, [offerCode]);

  useEffect(() => {
    fetchData();
  }, [offerCode, fetchData]);

  return { data, loading, error, refetch: fetchData };
}