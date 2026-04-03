import { getStudentsFinancialReportByCurriculum } from "@/actions/programsAction";
import { useAcademicYearStore } from "@/store/useAcademicYearStore";
import { useState, useEffect, useCallback } from "react";
import { useCurriculumListQuery } from "./useCurriculumListQuery";


export function useProgramData() {
  const { curriculumList, programs, isLoading, error, refetch } = useCurriculumListQuery();

  return {
    programs,
    setPrograms: () => {},
    curriculumList,
    setCurriculumList: () => {},
    loading: isLoading,
    error: error?.message ?? null,
    refresh: refetch,
  };
}


// Change the first parameter from 'student' object to 'curriculumCode' string
export function useStudentFinancialReport(curriculumCode: string | null | undefined, lang: string = 'fr') {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const { selectedAcademicYear } = useAcademicYearStore();

  const fetchCertificate = useCallback(async () => {
    if (!selectedAcademicYear || !curriculumCode) {
      setPdfUrl(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await getStudentsFinancialReportByCurriculum({
        curriculumCode: curriculumCode,
        academicYear: selectedAcademicYear,
        lang: lang,
      });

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
        setError(result.error || "Aucune donnée trouvée pour ce curriculum.");
      }
    } catch (err) {
      console.log("error", err)
      setError( "Une erreur technique est survenue");
    } finally {
      setIsLoading(false);
    }
  }, [selectedAcademicYear, curriculumCode, lang]);

  // THIS IS THE MISSING PART:
  useEffect(() => {
    if (curriculumCode) {
      fetchCertificate();
    }

    // Cleanup URL on unmount
    return () => {
      setPdfUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    };
  }, [curriculumCode, fetchCertificate]);

  return { pdfUrl, isLoading, error, refresh: fetchCertificate };
}
