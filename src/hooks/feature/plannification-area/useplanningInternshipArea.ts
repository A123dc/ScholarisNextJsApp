/* eslint-disable react-hooks/exhaustive-deps */
'use client';

import { useState, useCallback, useEffect } from "react";
import { getUserList } from "@/actions/programsAction";
import { IPlannificationStudent, IAffectationPlannificationInternshipArea, IInternshipPlanningBody } from "@/types/plannificationInternshipAreasTypes";

// NEW HOOK
import { getListInternships, verifyPartnerLocation, getListAssignmentList, getInternshipAssignedLocations, 
  getInternshipPlanningDetails, getListInternshipCandidates
} from "@/actions/plannificationInternshipAreaAction";
import { IVerifiedPartnerLocation, PlannificationItem, IAssignedLocation, InternshipCandidate, 
  GetCandidatesResponse 
} from "@/types/plannificationInternshipAreasTypes";
import { showToast } from "@/components/ui/showToast";

export const useInternships = () => {
  const [data, setData] = useState<PlannificationItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInternships = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await getListInternships();

      if (result.code === 'success') {
        // According to your action, data is in result.data
        // Ensure we are accessing the 'items' array from your PlannificationListResponse
        const items = result.data?.items || [];
        setData(items);
      } else {
        setError(result.error || 'Failed to fetch internships');
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInternships();
  }, [fetchInternships]);

  return {
    data,
    loading,
    error,
    refresh: fetchInternships, // Useful for "Pull to refresh" or manual reload
  };
};

export function useInternshipLocations(internshipCode?: string) {
    const [locations, setLocations] = useState<IAssignedLocation[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const loadLocations = useCallback(async () => {
        if (!internshipCode) return;

        setLoading(true);
        setError(null);

        try {
            const result = await getInternshipAssignedLocations(internshipCode);

            if (result.code === 'success' && result.data) {
                setLocations(result.data);
            } else {
                const errorMsg = result.error || 'Impossible de charger les lieux de stage';
                setError(errorMsg);
                showToast({
                    variant: 'error-solid',
                    message: 'Erreur',
                    description: errorMsg,
                    position: 'top-center',
                });
            }
        } catch (err) {
            console.error('Hook Error [useInternshipLocations]:', err);
            setError('Une erreur inattendue est survenue');
        } finally {
            setLoading(false);
        }
    }, [internshipCode]);

    // Automatically load data when the hook is used with a code
    useEffect(() => {
        if (internshipCode) {
            loadLocations();
        }
    }, [internshipCode, loadLocations]);

    return {
        locations,
        loading,
        error,
        refresh: loadLocations
    };
}

export function useInternshipPlanningDetails(internshipCode: string) {
  const [data, setData] = useState<IInternshipPlanningBody | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDetails = useCallback(async () => {
    if (!internshipCode) return;

    setIsLoading(true);
    setError(null);

    try {
      const result = await getInternshipPlanningDetails(internshipCode);

      if (result.code === "success") {
        /**
         * IMPORTANT: Based on your JSON, the content we want is in result.data.body.
         * We log it here so you can verify the mapping.
         */
        console.log(`[usePlannifiData] Success for ${internshipCode}:`, result.data.body);
        
        setData(result.data.body);
      } else {
        const errorMessage = result.error || "Impossible de charger les détails du stage";
        setError(errorMessage);

        showToast({
          variant: "error-solid",
          message: "Erreur",
          description: errorMessage,
          position: "top-center",
        });
      }
    } catch (err: any) {
      const msg = err.message || "Une erreur inattendue est survenue";
      setError(msg);
      console.error("[usePlannifiData] Catch Error:", err);
    } finally {
      setIsLoading(false);
    }
  }, [internshipCode]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  return {
    data, // This is now typed as IInternshipPlanningBody | null
    isLoading,
    error,
    refresh: fetchDetails,
  };
}


export const useVerifyPartnerLocation = () => {
  // We replace <any> with our new interface
  const [datav, setData] = useState<IVerifiedPartnerLocation | null>(null);
  const [loadingv, setLoading] = useState<boolean>(false);
  const [errorv, setError] = useState<string | null>(null);

  const verify = useCallback(async (location_code: string) => {
    if (!location_code) {
        showToast({
            variant: "warning-solid",
            message: "Action requise",
            description: "Veuillez sélectionner un code de terrain.",
        });
        return null;
    }

    setLoading(true);
    setError(null);
    setData(null);

    try {
      const result = await verifyPartnerLocation(location_code);

      if (result.code === "success") {
        // TypeScript now ensures result.data matches IVerifiedPartnerLocation
        const validatedData = result.data as IVerifiedPartnerLocation;
        setData(validatedData);
        return validatedData;
      } else {
        const errorMessage = result.error || "Location non trouvée";
        setError(errorMessage);
        showToast({
          variant: "error-solid",
          message: "Erreur de vérification",
          description: errorMessage,
        });
        return null;
      }
    } catch (err) {
      const genericError = "Une erreur inattendue est survenue";
      setError(genericError);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return {
    verify,
    datav,
    loadingv,
    errorv,
    reset,
  };
};

export function useInternshipCandidates(internshipCode: string) {
  // Use the specific interface instead of any[]
  const [candidates, setCandidates] = useState<InternshipCandidate[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCandidates = useCallback(async () => {
    // Basic validation: if code is empty or a placeholder, clear list and stop
    if (!internshipCode || internshipCode === "" || internshipCode.startsWith("test")) {
      setCandidates([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await getListInternshipCandidates(internshipCode);

      if (result.code === "success") {
        // Explicitly cast the data to your interface
        const apiResponse = result.data as GetCandidatesResponse;
        const data = apiResponse.body || [];
        
        console.log(`[useInternshipCandidates] Loaded ${data.length} candidates`);
        setCandidates(data);
      } else {
        const errorMessage = result.error || "Erreur lors du chargement des candidats";
        setError(errorMessage);
        
        // Optional: Keep your toast notification logic
        if (typeof showToast === 'function') {
          showToast({
            variant: "error-solid",
            message: "Erreur",
            description: errorMessage,
            position: "top-center",
          });
        }
      }
    } catch (err: any) {
      const msg = err.message || "Une erreur inattendue est survenue";
      setError(msg);
      console.error("[useInternshipCandidates] Hook Error:", err);
    } finally {
      setIsLoading(false);
    }
  }, [internshipCode]);

  useEffect(() => {
    fetchCandidates();
  }, [fetchCandidates]);

  return {
    candidates,
    isLoading,
    error,
    refresh: fetchCandidates,
  };
}

// OLD HOOK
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

