/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useCallback, useEffect } from "react";
import { getListInternships, verifyPartnerLocation, getInternshipAssignedLocations,
  getInternshipPlanningDetails, getListInternshipCandidates, getStudentListInternships, getTeacherListInternships,
  getStudentInternshipReports,
  StudentQueryParam,
  getAllStudentInternshipReports,
  StudentAllQueryParam
} from "@/actions/plannificationInternshipAreaAction";
import { getInternshipPlacementForEvaluations } from "@/actions/internshipAction";
import { IVerifiedPartnerLocation, PlannificationItem, IAssignedLocation, InternshipCandidate,
  GetCandidatesResponse, IInternshipPlanningBody, StudentInternshipItem, InternshipApiResponse, ITeacherInternshipItem, ITeacherInternshipsResponse,
  IPlacementForEvaluation, IGetPlacementsForEvaluationResponse
} from "@/types/plannificationInternshipAreasTypes";
import { showToast } from "@/components/ui/showToast";
import { useAcademicYearStore } from "@/store/useAcademicYearStore";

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
            console.log('-->useInternshipLocations.result', result);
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

//  STUDENT LOGIN HOOKS:
export const useStudentInternships = () => {
  const [data, setData] = useState<StudentInternshipItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInternships = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await getStudentListInternships();

      if (result.code === "success") {
        const rawData = result.data;

        // FIXED LOGIC: Detect if result.data is the list wrapper or the object itself
        if (rawData && rawData.items) {
          // It's a paginated response
          setData(rawData.items);
        } else if (rawData && rawData.internship) {
          // It's a single object (like in your console logs)
          setData([rawData]); 
        } else {
          setData([]);
        }
      } else {
        setError(result.error || "Erreur de récupération.");
      }
    } catch (err) {
      console.error("Hook Error:", err);
      setError("Erreur de connexion.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInternships();
  }, [fetchInternships]);

  return { internships: data, isLoading, error, refresh: fetchInternships };
};

// STUDENT REPORTs:

export function useStudentInternshipReport(
  placementCode: string | undefined,
  lang: string = 'fr'
) {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const { selectedAcademicYear } = useAcademicYearStore();

  const fetchStudentInternshipReport= useCallback(async () => {

    if (!selectedAcademicYear || !placementCode) {
      setPdfUrl(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const params: StudentQueryParam = {
        placementCode: placementCode,
        academicYear: selectedAcademicYear,
        lang: lang,
      };

      const result = await getStudentInternshipReports(params);

      if (result.code === 'success' && result.data) {
        const byteCharacters = atob(result.data);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: 'application/pdf' });

        const url = URL.createObjectURL(blob);

        setPdfUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
      } else {
        const msg = "Impossible de générer l'emploi du temps hebdomadaire.";
        setError(msg);
      }
    } catch (err) {
      console.log("Error", err);
      setError("Une erreur technique est survenue lors de la génération du PDF.");
    } finally {
      setIsLoading(false);
    }
  }, [selectedAcademicYear, placementCode, lang]);

  useEffect(() => {
    fetchStudentInternshipReport();

    return () => {
      setPdfUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    };
  }, [fetchStudentInternshipReport]);

  return {
    pdfUrl,
    isLoading,
    error,
    refresh: fetchStudentInternshipReport,
  };
}


export function useAlltudentInternshipReport(
  studentCode: string | undefined,
  lang: string = 'fr'
) {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const { selectedAcademicYear } = useAcademicYearStore();

  const fetchAllStudentInternshipReport= useCallback(async () => {

    if (!selectedAcademicYear || !studentCode) {
      setPdfUrl(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const params: StudentAllQueryParam = {
        studentCode: studentCode,
        academicYear: selectedAcademicYear,
        lang: lang,
      };

      const result = await getAllStudentInternshipReports(params);

      if (result.code === 'success' && result.data) {
        const byteCharacters = atob(result.data);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: 'application/pdf' });

        const url = URL.createObjectURL(blob);

        setPdfUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
      } else {
        const msg = "Impossible de générer l'emploi du temps hebdomadaire.";
        setError(msg);
      }
    } catch (err) {
      console.log("Error", err);
      setError("Une erreur technique est survenue lors de la génération du PDF.");
    } finally {
      setIsLoading(false);
    }
  }, [selectedAcademicYear, studentCode, lang]);

  useEffect(() => {
    fetchAllStudentInternshipReport();

    return () => {
      setPdfUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    };
  }, [fetchAllStudentInternshipReport]);

  return {
    pdfUrl,
    isLoading,
    error,
    refresh: fetchAllStudentInternshipReport,
  };
}

// TEACHER LOGIN HOOKS:
export function useTeacherInternshipList() {
  const [internships, setInternships] = useState<ITeacherInternshipItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInternships = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await getTeacherListInternships();

      if (result.code === "success") {
        const responseData = result.data as ITeacherInternshipsResponse;
        setInternships(responseData.items || []);
      } else {
        const errorMessage = result.error || "Impossible de charger vos encadrements.";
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
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  useEffect(() => {
    fetchInternships();
  }, [fetchInternships]);

  return {
    internships,
    isLoading,
    error,
    refresh: fetchInternships,
  };
}

/**
 * Récupère les placements d'un stage pour les évaluations (évaluateur donné).
 * Appelle getInternshipPlacementForEvaluations(internship_code, evaluator_user_code).
 * Retourne le tableau body de la réponse API.
 */
export function useInternshipPlacementsForEvaluations(
  internshipCode: string | undefined,
  evaluatorUserCode: string | undefined
) {
  const [placements, setPlacements] = useState<IPlacementForEvaluation[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPlacements = useCallback(async () => {
    if (!internshipCode || !evaluatorUserCode) return;

    setIsLoading(true);
    setError(null);

    try {
      const result = await getInternshipPlacementForEvaluations(internshipCode, evaluatorUserCode);

      if (result.code === "success" && result.data) {
        const response = result.data as IGetPlacementsForEvaluationResponse;
        setPlacements(response.body ?? []);
      } else {
        const errorMessage = result.error || "Impossible de charger les placements pour évaluation.";
        setError(errorMessage);
        setPlacements([]);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Une erreur inattendue est survenue";
      setError(msg);
      setPlacements([]);
      console.error("[useInternshipPlacementsForEvaluations] Error:", err);
    } finally {
      setIsLoading(false);
    }
  }, [internshipCode, evaluatorUserCode]);

  useEffect(() => {
    fetchPlacements();
  }, [fetchPlacements]);

  return {
    placements,
    isLoading,
    error,
    refresh: fetchPlacements,
  };
}
