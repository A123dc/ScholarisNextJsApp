/* eslint-disable react-hooks/exhaustive-deps */
'use client';

import { useState, useCallback, useEffect } from "react";
import { getUserList } from "@/actions/programsAction";
import { IPlannificationStudent, IAffectationPlannificationInternshipArea } from "@/types/plannificationInternshipAreasTypes";
import { getListAssignmentList } from "@/actions/plannificationInternshipAreaAction";

// src/hooks/useAssignmentData.ts
export const useAssignmentData = () => {
  const [assignments, setAssignments] = useState<IAffectationPlannificationInternshipArea[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAssignments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getListAssignmentList();

      if (result.code === "success") {
        // Since we fixed the action, result.data is now the array
        if (Array.isArray(result.data)) {
          setAssignments(result.data);
        } else {
          setAssignments([]);
        }
      } else {
        setError(result.error || "Une erreur est survenue.");
      }
    } catch (err) {
      setError("Erreur de connexion au serveur.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAssignments();
  }, [fetchAssignments]);

  return { assignments, loading, error, refresh: fetchAssignments };
};


export type OperationResult<T = void> = {
  success: boolean;
  error?: string;
  data?: T;
};

export function useStudentData() {
  const [studentList, setStudentList] = useState<IPlannificationStudent[]>([]);
  const [loadingStudents, setLoadingStudents] = useState<boolean>(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  /**
   * Fetches the list of students from the worker endpoint
   * and maps the response to the IPlannificationStudent interface.
   */
  const fetchStudents = useCallback(async (): Promise<OperationResult<IPlannificationStudent[]>> => {
    setLoadingStudents(true);
    setFetchError(null);

    try {
      const result = await getUserList();

      if (result.code === "success") {
        // The API typically returns the array inside a 'body' property
        const data = (result.data?.body ?? []) as IPlannificationStudent[];
        
        setStudentList(data);
        setLoadingStudents(false);
        return { success: true, data };
      } else {
        const errorMsg = result.error ?? "Erreur lors du chargement des étudiants";
        setFetchError(errorMsg);
        setLoadingStudents(false);
        return { success: false, error: errorMsg };
      }
    } catch (err) {
      const msg = "Une erreur inattendue est survenue";
      setFetchError(msg);
      setLoadingStudents(false);
      return { success: false, error: msg };
    }
  }, []);

  const clearError = useCallback(() => {
    setFetchError(null);
  }, []);

  return {
    studentList,
    loadingStudents,
    fetchError,
    fetchStudents,
    clearError,
  };
}

