import { useState, useEffect, useCallback } from 'react';
import { useAcademicYearStore } from '@/store/useAcademicYearStore';
import { getMyFinancialSummary, getMyWeeklyTimetable, WeeklyTimetableQueryParam } from '@/actions/studentScheduleAction';
import { IFinancialSummaryBody } from '@/types/studentScheduleType';
import { IGetSchedule } from '@/types/planificationType';
import { getStudentCurriculumSchedule } from '@/actions/planificationAction';


// student schedule

export function useStudentSchedule(
  studentUserCode: string | undefined,
  startDate: string | undefined,
  endDate: string | undefined
) {
  const [scheduleData, setScheduleData] = useState<IGetSchedule[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSchedule = useCallback(async () => {
    // Only fetch if we have all necessary parameters
    if (!studentUserCode || !startDate || !endDate) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await getStudentCurriculumSchedule(studentUserCode, startDate, endDate);

      if (result.code === 'success' && result.data) {
        console.log("Hook: API Data Received ->", result.data.body);
        // Assuming the API returns the sessions in result.data.body based on your Admin code
        setScheduleData(result.data.body || []);
      } else {
        setError("Impossible de récupérer l'emploi du temps.");
      }
    } catch (err) {
      console.error("Schedule Fetch Error:", err);
      setError("Une erreur technique est survenue.");
    } finally {
      setIsLoading(false);
    }
  }, [studentUserCode, startDate, endDate]);

  // Re-fetch automatically when parameters change
  useEffect(() => {
    fetchSchedule();
  }, [fetchSchedule]);

  return {
    scheduleData,
    isLoading,
    error,
    refresh: fetchSchedule,
  };
}


















export function useStudentFinancialSummary() {
  const [data, setData] = useState<IFinancialSummaryBody | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const { selectedAcademicYear } = useAcademicYearStore();

  const fetchFinancialSummary = useCallback(async () => {
    // 1. Guard clause: Don't call the API if there is no year
    if (!selectedAcademicYear) {
      setData(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // This calls the server action where we just fixed the 'academic_year_code' mapping
      const result = await getMyFinancialSummary({
        academicYear: selectedAcademicYear,
      });

     if (result?.code === 'success' && result?.data) {
    setData(result.data);
      } else {
        // Use the error message returned by your actionErrorHandler
        const msg =  "Impossible de récupérer le résumé financier.";
        setError(msg);
        setData(null);
      }
    } catch (err) {
      console.log("Error", err);
      setError( "Une erreur technique est survenue");
      setData(null);
    } finally {
      setIsLoading(false);
    }
  }, [selectedAcademicYear]);

  useEffect(() => {
    // 2. Only fetch if the value actually exists to avoid unnecessary 400 errors
    if (selectedAcademicYear) {
      fetchFinancialSummary();
    }
  }, [selectedAcademicYear, fetchFinancialSummary]);

  return { 
    financialData: data, 
    isLoading, 
    error, 
    refresh: fetchFinancialSummary 
  };
}


//  Report hook for Timetable tab
export function useMyWeeklyTimetable(
  studentCode: string | undefined, // Changed from curriculumCode to match your action logic
  startDate: string | undefined,
  endDate: string | undefined,
  lang: string = 'fr'
) {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const { selectedAcademicYear } = useAcademicYearStore();

  const fetchTimetable = useCallback(async () => {
    // 1. Strict Guard Clause
    if (!selectedAcademicYear || !studentCode || !startDate || !endDate) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const params: WeeklyTimetableQueryParam = {
        academic_year_code: selectedAcademicYear,
        student_code: studentCode,
        start_date: startDate,
        end_date: endDate,
        lang: lang,
      };

      const result = await getMyWeeklyTimetable(params);

      if (result.code === 'success' && result.data) {
        // 2. Handling the Base64 data safely
        const byteCharacters = atob(result.data);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: 'application/pdf' });

        const url = URL.createObjectURL(blob);

        // 3. Update state and revoke the OLD URL to free memory
        setPdfUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
      } else {
        const msg = "Impossible de générer l'emploi du temps.";
        setError(msg);
      }
    } catch (err) {
      console.log("Error", err)
      setError( "Une erreur technique est survenue.");
    } finally {
      setIsLoading(false);
    }
  }, [selectedAcademicYear, studentCode, startDate, endDate, lang]);

  // 4. Automatic fetch on parameter change
  useEffect(() => {
    fetchTimetable();

    // 5. Cleanup on Unmount
    return () => {
      setPdfUrl((prev) => {
        if (prev) {
          URL.revokeObjectURL(prev);
        }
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

