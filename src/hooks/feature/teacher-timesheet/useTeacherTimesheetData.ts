"use client";

import { useState, useCallback, useEffect } from "react";
import { showToast } from "@/components/ui/showToast";
import { AdminTimesheetQueryParams, getTeacherListTimesheet, getTimesheetDetails, getUserListTimesheet } from "@/actions/teacherTimesheetAction";
import { TeacherTimesheet, TeacherTimesheetDetail } from "@/types/teacherTimesheetTypes";
import { useAcademicYearStore } from "@/store/useAcademicYearStore";
import { IGetSchedule } from "@/types/planificationType";
import { getTeacherSchedule } from "@/actions/planificationAction";


// TEACHER LOGIN 
export function useTeacherInternshipList() {
  const [timesheets, setTimesheets] = useState<TeacherTimesheet[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Pull the current academic year details from your store
  // const getCurrentYear = useAcademicYearStore((state) => state.getCurrentAcademicYear);
  // const selectedYearCode = useAcademicYearStore((state) => state.selectedAcademicYear);
  // const academicYears = useAcademicYearStore((state) => state.academicYears);
  const { selectedAcademicYear } = useAcademicYearStore();

  const fetchTimesheets = useCallback(async (period: "THIS_MONTH" | "LAST_THREE_MONTH" | "LAST_SIX_MONTH") => {
    
    console.log('selectedAcademicYear', selectedAcademicYear)
    if (!selectedAcademicYear) {
      setIsLoading(false);
      return; 
    }

    setIsLoading(true);
    setError(null);

    try {
      // 2. Map store data to the 3 specific parameters required by the action
      
      const result = await getTeacherListTimesheet(selectedAcademicYear, period);
      console.log("result", result)

      if (result.code === "success") {
        const data = result.data?.items || result.data || [];
        setTimesheets(data);
      } else {
        const errorMessage = result.error || "Impossible de charger les feuilles de temps.";
        setError(errorMessage);

        showToast({
          variant: "error-solid",
          message: "Erreur",
          description: errorMessage,
          position: "top-center",
        });
      }
    } catch (err) {
      console.log("Error", err);
      const msg =  "Une erreur inattendue est survenue";
      setError(msg);
      
      showToast({
        variant: "error-solid",
        message: "Erreur technique",
        description: msg,
        position: "top-center",
      });
    } finally {
      setIsLoading(false);
    }
  }, [selectedAcademicYear]);

  // Re-fetch whenever the academic year changes in the global store
  useEffect(() => {
    fetchTimesheets("THIS_MONTH");
  }, [fetchTimesheets]);

  return {
    timesheets,
    isLoading,
    error,
    refresh: fetchTimesheets,
  };
}



export function useTeacherSchedule(
  teacherUserCode: string | undefined,
  startDate: string | undefined,
  endDate: string | undefined
) {
  const [scheduleData, setScheduleData] = useState<IGetSchedule[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSchedule = useCallback(async () => {
    if (!teacherUserCode || !startDate || !endDate) {
      setScheduleData([]);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await getTeacherSchedule(teacherUserCode, startDate, endDate);

      if (result.code === 'success' && result.data) {
        const sessions = result.data.body || result.data || [];
        setScheduleData(sessions);
      } else {
        setError(result.error || "Impossible de récupérer l'emploi du temps de l'enseignant.");
      }
    } catch (err) {
      console.error("Teacher Schedule Hook Error:", err);
      setError("Une erreur technique est survenue lors du chargement de l'emploi du temps.");
    } finally {
      setIsLoading(false);
    }
  }, [teacherUserCode, startDate, endDate]);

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




// ADMIN LOGIN
export function useAdminTeacherTimesheet() {
  const [timesheets, setTimesheets] = useState<TeacherTimesheet[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Get current academic year from the store
  const { selectedAcademicYear } = useAcademicYearStore();

  const fetchTimesheets = useCallback(async () => {
    // If we don't have an selected academic year, we can't fetch
    if (!selectedAcademicYear) {
      setTimesheets([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const params: AdminTimesheetQueryParams = {
        academic_year_code: selectedAcademicYear,
      };

      const result = await getUserListTimesheet(params);

      console.log("result", result)
      if (result.code === "success") {
        // Based on your action, the data is already response.data.body.items
        setTimesheets(result.data || []);
      } else {
        const errorMessage = result.error || "Impossible de charger les feuilles de temps de l'enseignant.";
        setError(errorMessage);

        showToast({
          variant: "error-solid",
          message: "Erreur",
          description: errorMessage,
          position: "top-center",
        });
      }
    } catch (err) {
      console.log("Error", err);
      const msg = "Une erreur inattendue est survenue";
      setError(msg);
      
      showToast({
        variant: "error-solid",
        message: "Erreur technique",
        description: msg,
        position: "top-center",
      });
    } finally {
      setIsLoading(false);
    }
  }, [selectedAcademicYear]);

  // Re-fetch whenever the teacher ID or the global academic year changes
  useEffect(() => {
    fetchTimesheets();
  }, [fetchTimesheets]);

  return {
    timesheets,
    isLoading,
    error,
    refresh: fetchTimesheets,
  };
}


export function useAdminTeacherTimesheetDetail(timesheet_code: string) {
  const [timesheets, setTimesheets] = useState<TeacherTimesheetDetail[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTimesheetDetail = useCallback(async () => {

    if(!timesheet_code)return
    
    setIsLoading(true);
    setError(null);

    try {

      const result = await getTimesheetDetails(timesheet_code);

      console.log("result", result)
      if (result.code === "success") {
        
        setTimesheets(result.data || []);
      } else {
        const errorMessage = result.error || "Impossible de charger la modal de temps de l'enseignant.";
        setError(errorMessage);

        showToast({
          variant: "error-solid",
          message: "Erreur",
          description: errorMessage,
          position: "top-center",
        });
      }
    } catch (err) {
      console.log("Error", err)
      const msg = "Une erreur inattendue est survenue";
      setError(msg);
      
      showToast({
        variant: "error-solid",
        message: "Erreur technique",
        description: msg,
        position: "top-center",
      });
    } finally {
      setIsLoading(false);
    }
  }, [timesheet_code]);

  useEffect(() => {
    fetchTimesheetDetail();
  }, [fetchTimesheetDetail]);

  return {
    timesheets,
    isLoading,
    error,
    refresh: fetchTimesheetDetail,
  };
}












