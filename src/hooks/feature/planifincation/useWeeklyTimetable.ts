import { useState, useCallback, useEffect } from "react";
import { useAcademicYearStore } from "@/store/useAcademicYearStore";
import { getWeeklyTimetable, WeeklyTimetableQueryParam } from "@/actions/planificationAction";


export function useWeeklyTimetable(
  curriculumCode: string | undefined,
  startDate: string | undefined,
  endDate: string | undefined,
  lang: string = 'fr'
) {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const { selectedAcademicYear } = useAcademicYearStore();

  const fetchTimetable = useCallback(async () => {

    if (!selectedAcademicYear || !curriculumCode || !startDate || !endDate) {
      setPdfUrl(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const params: WeeklyTimetableQueryParam = {
        curriculum_code: curriculumCode,
        academic_year_code: selectedAcademicYear,
        start_date: startDate,
        end_date: endDate,
        lang: lang,
      };

      const result = await getWeeklyTimetable(params);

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
        const msg = (result as any).error || "Impossible de générer l'emploi du temps hebdomadaire.";
        setError(msg);
      }
    } catch (err: any) {
      setError(err.message || "Une erreur technique est survenue lors de la génération du PDF.");
    } finally {
      setIsLoading(false);
    }
  }, [selectedAcademicYear, curriculumCode, startDate, endDate, lang]);

  useEffect(() => {
    fetchTimetable();

    return () => {
      setPdfUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    };
  }, [fetchTimetable]);

  return {
    pdfUrl,
    isLoading,
    error,
    refresh: fetchTimetable,
  };
}