"use client";

import { useState, useEffect, useCallback } from "react";
import { getCandidateList, getTeacherApplicationDetail } from "@/actions/candidateAction";
import { ICandidatureItem, ICandidatureResponse, TeacherApplicationDetail } from "@/types/candidateTypes";
import { showToast } from "@/components/ui/showToast";


export const useCandidateListData = () => {
  const [loading, setLoading] = useState<boolean>(true);
  const [candidates, setCandidates] = useState<ICandidatureItem[]>([]);
  const [pagination, setPagination] = useState<ICandidatureResponse["body"]["pagination"] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchCandidates = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await getCandidateList();
      console.log('-->useCandidateListData.result', result)
      if (result.code === "success" && result.data) {
        setCandidates(result.data.body.items);
        setPagination(result.data.body.pagination);
      } else {
        setError(result.error || "Erreur lors de la récupération des salles");
      }
    } catch (err) {
      console.error("-->useClassrooms.error", err);
      setError("Erreur inattendue");
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch data on mount
  useEffect(() => {
    fetchCandidates();
  }, [fetchCandidates]);

  return {
    candidates,
    pagination,
    loading,
    error,
    refresh: fetchCandidates, // Call this to reload the list after an update
  };
};


export const useTeacherApplicationDetail = (application_code: string | null) => {
  const [data, setData] = useState<TeacherApplicationDetail | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    // Don't fetch if there is no code (e.g., modal is closed)
    if (!application_code) {
      setData(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await getTeacherApplicationDetail(application_code);

      if (result.code === "success") {
        setData(result.data);
      } else {
        const errorMessage = result.error || "Failed to load application details";
        setError(errorMessage);
        showToast({
          variant: "error",
          message: "Error Fetching Detail",
          description: errorMessage,
        });
      }
    } catch (err) {
      setError("A technical error occurred");
      console.error("-->useTeacherApplicationDetail.error", err);
    } finally {
      setIsLoading(false);
    }
  }, [application_code]);

  // Automatically fetch when the code changes
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    data,
    isLoading,
    error,
    refresh: fetchData, // useful for manual refresh after adding an evaluation
  };
};