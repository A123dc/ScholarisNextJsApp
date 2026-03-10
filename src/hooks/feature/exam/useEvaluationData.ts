import { useCallback, useEffect, useState } from "react";
import { IGetEvaluationsForCurriculum } from "@/types/examTypes";
import { getEvaluationListForCurriculum, getEvaluationsForSchedule, getEvaluationsForTeacher, getModuleResults, getCoursUnitResults } from "@/actions/examAction";

export function useEvaluationData() {
  const [examList, setExamList] = useState<IGetEvaluationsForCurriculum[]>([]);
  const [isLoadingExam, setIsLoadingExam] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);


  const fetchEvaluationForCurriculum = useCallback(async (curriculum_code: string) => {
    setIsLoadingExam(true);
    setError(null);
    try {
      if(!curriculum_code)  return
      const result = await getEvaluationListForCurriculum(curriculum_code);
      console.log("-->useEvaluations.result", result);
      if (result.code === "success") {
        setExamList(result.data.body as IGetEvaluationsForCurriculum[]);
      } else {
        setError(result.error || "Erreur lors de la récupération des évaluations");
      }
    } catch (err) {
      console.error("-->useEvaluations.error", err);
      setError("Erreur inattendue");
    } finally {
      setIsLoadingExam(false);
    }
  }, []);
  const fetchEvaluationForTeacher = useCallback(async (teacher_code: string, academic_year_code: string) => {
    setIsLoadingExam(true);
    setError(null);
    try {
      const result = await getEvaluationsForTeacher(teacher_code, academic_year_code);
      console.log("-->fetchEvaluationForTeacher.result", result);
      if (result.code === "success") {
        setExamList(result.data.body as IGetEvaluationsForCurriculum[]);
      } else {
        setError(result.error || "Erreur lors de la récupération des évaluations");
      }
    } catch (err) {
      console.error("-->fetchEvaluationForTeacher.error", err);
      setError("Erreur inattendue");
    } finally {
      setIsLoadingExam(false);
    }
    setIsLoadingExam(false);
  }, []);
  const fetchtEvaluationsForSchedule = useCallback(async (schedule_code: string) => {
    setIsLoadingExam(true);
    setError(null);
    try {
      const result = await getEvaluationsForSchedule(schedule_code);
      console.log("-->fetchEvaluationPerModule.result", result);
      if (result.code === "success") {
        setExamList(result.data.body as IGetEvaluationsForCurriculum[]);
      } else {
        setError(result.error || "Erreur lors de la récupération des évaluations");
      }
    } catch (err) {
      console.error("-->fetchEvaluationPerModule.error", err);
      setError("Erreur inattendue");
    } finally {
      setIsLoadingExam(false);
    }
  }, []);



  return {
    examList,
    isLoadingExam,
    error,
    fetchEvaluationForCurriculum: fetchEvaluationForCurriculum,
    fetchEvaluationForTeacher: fetchEvaluationForTeacher,
    fetchtEvaluationsForSchedule: fetchtEvaluationsForSchedule,
  };
}

//  REPORT


export function useModuleResultsReport(
    scheduleCode: string | null | undefined, 
    curriculumCode: string | null | undefined, 
    lang: string = 'fr'
) {
    const [pdfUrl, setPdfUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const fetchModuleResults = useCallback(async () => {
        // Validation: Only fetch if both codes are available
        if (!scheduleCode || !curriculumCode) {
            setPdfUrl(null);
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const result = await getModuleResults({
                scheduleCode,
                curriculumCode,
                lang,
            });

            if (result.code === 'success' && result.data) {
                // 1. Decode Base64 string to binary
                const byteCharacters = atob(result.data);
                const byteNumbers = new Array(byteCharacters.length);
                
                for (let i = 0; i < byteCharacters.length; i++) {
                    byteNumbers[i] = byteCharacters.charCodeAt(i);
                }
                
                // 2. Create Blob and Object URL
                const byteArray = new Uint8Array(byteNumbers);
                const blob = new Blob([byteArray], { type: 'application/pdf' });
                const url = URL.createObjectURL(blob);
                
                setPdfUrl((prev) => {
                    // Revoke old URL to free memory
                    if (prev) URL.revokeObjectURL(prev);
                    return url;
                });
            } else {
                const msg = (result as any).error || "Impossible de charger les résultats du module.";
                setError(msg);
            }
        } catch (err: any) {
            console.error('useModuleResultsReport.error:', err);
            setError(err.message || "Une erreur technique est survenue lors de la génération du PDF.");
        } finally {
            setIsLoading(false);
        }
    }, [scheduleCode, curriculumCode, lang]);

    useEffect(() => {
        fetchModuleResults();

        // Cleanup: Revoke the URL when the component unmounts or deps change
        return () => {
            setPdfUrl((prev) => {
                if (prev) URL.revokeObjectURL(prev);
                return null;
            });
        };
    }, [fetchModuleResults]);

    return { 
        pdfUrl, 
        isLoading, 
        error, 
        refresh: fetchModuleResults 
    };
}


export function useCourseUnitResultsReport(
    scheduleCode: string | null | undefined, 
    curriculumCode: string | null | undefined, 
    lang: string = 'fr'
) {
    const [pdfUrl, setPdfUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const fetchModuleResults = useCallback(async () => {
        // Validation: Only fetch if both codes are available
        if (!scheduleCode || !curriculumCode) {
            setPdfUrl(null);
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const result = await getCoursUnitResults({
                scheduleCode,
                curriculumCode,
                lang,
            });

            if (result.code === 'success' && result.data) {
                // 1. Decode Base64 string to binary
                const byteCharacters = atob(result.data);
                const byteNumbers = new Array(byteCharacters.length);
                
                for (let i = 0; i < byteCharacters.length; i++) {
                    byteNumbers[i] = byteCharacters.charCodeAt(i);
                }
                
                // 2. Create Blob and Object URL
                const byteArray = new Uint8Array(byteNumbers);
                const blob = new Blob([byteArray], { type: 'application/pdf' });
                const url = URL.createObjectURL(blob);
                
                setPdfUrl((prev) => {
                    // Revoke old URL to free memory
                    if (prev) URL.revokeObjectURL(prev);
                    return url;
                });
            } else {
                const msg = (result as any).error || "Impossible de charger les résultats du module.";
                setError(msg);
            }
        } catch (err: any) {
            console.error('useModuleResultsReport.error:', err);
            setError(err.message || "Une erreur technique est survenue lors de la génération du PDF.");
        } finally {
            setIsLoading(false);
        }
    }, [scheduleCode, curriculumCode, lang]);

    useEffect(() => {
        fetchModuleResults();

        // Cleanup: Revoke the URL when the component unmounts or deps change
        return () => {
            setPdfUrl((prev) => {
                if (prev) URL.revokeObjectURL(prev);
                return null;
            });
        };
    }, [fetchModuleResults]);

    return { 
        pdfUrl, 
        isLoading, 
        error, 
        refresh: fetchModuleResults 
    };
}