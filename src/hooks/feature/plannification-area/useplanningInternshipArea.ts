/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useCallback, useEffect } from "react";
import { useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { getListInternships, verifyPartnerLocation, getInternshipAssignedLocations,
  getInternshipPlanningDetails, getListInternshipCandidates, getStudentListInternships, getTeacherListInternships,
  getStudentInternshipReports,
  StudentQueryParam,
  getAllStudentInternshipReports,
  StudentAllQueryParam,
  QueryParams
} from "@/actions/plannificationInternshipAreaAction";
import { getInternshipPlacementForEvaluations } from "@/actions/internshipAction";
import { IVerifiedPartnerLocation, PlannificationItem, PlannificationListResponse, IAssignedLocation, InternshipCandidate,
  GetCandidatesResponse, IInternshipPlanningBody, StudentInternshipItem, InternshipApiResponse, ITeacherInternshipItem, ITeacherInternshipsResponse,
  IPlacementForEvaluation, IGetPlacementsForEvaluationResponse
} from "@/types/plannificationInternshipAreasTypes";
import { showToast } from "@/components/ui/showToast";
import { useAcademicYearStore } from "@/store/useAcademicYearStore";

function normalizePlannificationListPayload(data: unknown): PlannificationItem[] {
  if (data == null) return [];
  if (Array.isArray(data)) return data as PlannificationItem[];
  if (typeof data === "object" && "items" in (data as PlannificationListResponse)) {
    return (data as PlannificationListResponse).items ?? [];
  }
  return [];
}

/** Clés de cache pour la liste des planifications de stages (modèles). */
export const internshipPlanningListQueryKeys = {
  all: ["internship-planning", "model-list"] as const,
  list: () => [...internshipPlanningListQueryKeys.all] as const,
};

/**
 * Liste des stages planifiés (cache partagé, refetch sans vider le tableau).
 */
export const useInternships = (academic_year_code: string | null) => {
  const query = useQuery({
    queryKey: internshipPlanningListQueryKeys.list(),
    queryFn: async () => {
      const result = await getListInternships(academic_year_code ?? "");
      console.log('-->getListInternships.result', result);
      if (result.code === "success") {
        return normalizePlannificationListPayload(result.data);
      }
      throw new Error(result.error || "Échec du chargement des stages");
    },
    staleTime: 60 * 1000,
  });

  const message =
    query.error instanceof Error ? query.error.message : query.error ? String(query.error) : null;

  return {
    data: query.data ?? [],
    /** true uniquement au premier chargement (pas pendant un refetch) */
    loading: query.isPending,
    isFetching: query.isFetching,
    error: query.isError ? message : null,
    refresh: () => query.refetch(),
  };
};

export function useInvalidateInternshipPlanningList() {
  const queryClient = useQueryClient();
  return useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: internshipPlanningListQueryKeys.all });
  }, [queryClient]);
}

/** Candidats + terrains par session de stage (affectation manuelle, détail, modales). */
export const internshipAssignmentQueryKeys = {
  all: ["internship-assignment"] as const,
  locations: (internshipCode: string) =>
    [...internshipAssignmentQueryKeys.all, "locations", internshipCode] as const,
  candidates: (internshipCode: string) =>
    [...internshipAssignmentQueryKeys.all, "candidates", internshipCode] as const,
};

/** Invalide candidats, terrains et liste des modèles (stats) pour une session. */
export function invalidateInternshipAssignmentQueries(
  queryClient: QueryClient,
  internshipCode: string
) {
  void queryClient.invalidateQueries({
    queryKey: internshipAssignmentQueryKeys.candidates(internshipCode),
  });
  void queryClient.invalidateQueries({
    queryKey: internshipAssignmentQueryKeys.locations(internshipCode),
  });
  void queryClient.invalidateQueries({
    queryKey: internshipPlanningListQueryKeys.all,
  });
}

export function useInternshipLocations(internshipCode?: string) {
  const code = internshipCode?.trim() ?? "";
  const enabled = Boolean(code);

  const query = useQuery({
    queryKey: internshipAssignmentQueryKeys.locations(code || "__none__"),
    queryFn: async () => {
      const result = await getInternshipAssignedLocations(code);
      if (result.code === "success") {
        return (result.data ?? []) as IAssignedLocation[];
      }
      const errorMsg = result.error || "Impossible de charger les lieux de stage";
      showToast({
        variant: "error-solid",
        message: "Erreur",
        description: errorMsg,
        position: "top-center",
      });
      throw new Error(errorMsg);
    },
    enabled,
    initialData: enabled ? undefined : [],
    staleTime: 30 * 1000,
  });

  const message =
    query.error instanceof Error ? query.error.message : query.error ? String(query.error) : null;

  return {
    locations: query.data ?? [],
    loading: enabled && query.isPending,
    error: query.isError ? message : null,
    refresh: () => query.refetch(),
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
      console.log('-->fetchDetails.result', result);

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
  const enabled =
    Boolean(internshipCode) &&
    internshipCode !== "" &&
    !internshipCode.startsWith("test");

  const query = useQuery({
    queryKey: internshipAssignmentQueryKeys.candidates(internshipCode || "__none__"),
    queryFn: async () => {
      const result = await getListInternshipCandidates(internshipCode);

      if (result.code === "success") {
        const apiResponse = result.data as GetCandidatesResponse;
        return apiResponse.body || [];
      }

      const errorMessage = result.error || "Erreur lors du chargement des candidats";
      showToast({
        variant: "error-solid",
        message: "Erreur",
        description: errorMessage,
        position: "top-center",
      });
      throw new Error(errorMessage);
    },
    enabled,
    initialData: enabled ? undefined : [],
    staleTime: 30 * 1000,
  });

  const message =
    query.error instanceof Error ? query.error.message : query.error ? String(query.error) : null;

  return {
    candidates: query.data ?? [],
    isLoading: enabled && query.isPending,
    error: query.isError ? message : null,
    refresh: () => query.refetch(),
  };
}

//  STUDENT LOGIN HOOKS:
export const useStudentInternships = () => {
  const [data, setData] = useState<StudentInternshipItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const { selectedAcademicYear } = useAcademicYearStore();

  const fetchInternships = useCallback(async () => {
    if (!selectedAcademicYear) {
      return;
    }
    setIsLoading(true);
    setError(null);

    try {

      const queryParams: QueryParams = {
        year_code: selectedAcademicYear,
      };
      const result = await getStudentListInternships(queryParams);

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
  }, [selectedAcademicYear]);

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
      console.log('-->fetchPlacements.result', result);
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
