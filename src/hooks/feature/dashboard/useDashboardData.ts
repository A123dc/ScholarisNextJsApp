/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useCallback, useRef, useEffect } from 'react';
import { showToast } from '@/components/ui/showToast';
import {
  directorDataFromManagementDashboard,
  financialDataFromManagementDashboard,
  academicDataFromManagementDashboard,
  teacherDataFromManagementDashboard,
  studentDataFromManagementDashboard,
  getSuccessRate,
  getAverageGrade,
  getDropoutGrade,
  getDifficultCourses,
  getAbsenceRate,
  getAtRiskStudent,
  StudentQueryParam,
  getStudentEnrollmentReports
} from '@/actions/dashboardAction';
import { AbsenceRateBody, AbsenceRateResponse, AtRiskStudentsBody, AtRiskStudentsResponse, AttritionRateBody, AttritionRateResponse, DifficultUeBody, DifficultUeResponse, FinancialAuditBody, FinancialAuditResponse, GeneralAverageBody, GeneralAverageResponse, GlobalAuditBody, GlobalAuditResponse, IAcademicPerformanceBody, IAcademicPerformanceResponse, IDirectorDataFromManagementDashboard, IStudentDashboardBody, IStudentDashboardResponse, PerformanceMetricBody, SuccessRateResponse, TeacherDashboardBody, TeacherDashboardResponse } from '@/types/dashboardType';
import { useAcademicYearStore } from '@/store/useAcademicYearStore';


// Director-data
export const useGlobalAudit = () => {
  const [data, setData] = useState<GlobalAuditBody | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGlobalAudit = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await directorDataFromManagementDashboard();

      if (result.code === 'success') {
        const auditBody = (result.data as GlobalAuditResponse).body;
        setData(auditBody);
      } else {
        setError(result.error || "Impossible de récupérer les données d'audit global");
      }
    } catch (err) {
      setError('Une erreur inattendue est survenue lors du chargement de l\'audit');
      console.error("Hook useGlobalAudit Error:", err);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    fetchGlobalAudit();
  }, [fetchGlobalAudit]);

  return {
    data,
    loading,
    error,
    refresh: fetchGlobalAudit,
  };
};

// Financial-data
export const useFinancialGlobalData = () => {
  const [data, setData] = useState<FinancialAuditBody | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFinancialGlobalData  = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await financialDataFromManagementDashboard();

      if (result.code === 'success') {
        const financialBody = (result.data as FinancialAuditResponse).body;
        setData(financialBody);
      } else {
        setError(result.error || "Impossible de récupérer les données des finance global");
      }
    } catch (err) {
      setError('Une erreur inattendue est survenue lors du chargement de l\'audit');
      console.error("Hook useGlobalAudit Error:", err);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    fetchFinancialGlobalData();
  }, [fetchFinancialGlobalData]);

  return {
    data,
    loading,
    error,
    refresh: fetchFinancialGlobalData,
  };
};

// Teacher-data
export const useTeacherGlobalData = () => {
  const [data, setData] = useState<TeacherDashboardBody | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTeacherGlobalData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await teacherDataFromManagementDashboard();

      if (result.code === 'success') {
        const teacherBody = (result.data as TeacherDashboardResponse).body;
        setData(teacherBody);
      } else {
        setError(result.error || "Impossible de récupérer les données des enseignants global");
      }
    } catch (err) {
      setError('Une erreur inattendue est survenue lors du chargement de l\'audit');
      console.error("Hook useGlobalAudit Error:", err);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    fetchTeacherGlobalData();
  }, [fetchTeacherGlobalData]);

  return {
    data,
    loading,
    error,
    refresh: fetchTeacherGlobalData,
  };
};

// Student-data
export const useStudentGlobalData = () => {
  const [data, setData] = useState<IStudentDashboardBody | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStudentGlobalData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await studentDataFromManagementDashboard();

      if (result.code === 'success') {
        const studentBody = (result.data as IStudentDashboardResponse).body;
        setData(studentBody);
      } else {
        setError(result.error || "Impossible de récupérer les données des etudiant global");
      }
    } catch (err) {
      setError('Une erreur inattendue est survenue lors du chargement de l\'audit');
      console.error("Hook useGlobalAudit Error:", err);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    fetchStudentGlobalData();
  }, [fetchStudentGlobalData]);

  return {
    data,
    loading,
    error,
    refresh: fetchStudentGlobalData,
  };
};

// Academic-data
export const useAcademicGlobalData = () => {
  const [data, setData] = useState<IAcademicPerformanceBody | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAcademicGlobalData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await academicDataFromManagementDashboard();

      if (result.code === 'success') {
        const academicBody = (result.data as IAcademicPerformanceResponse).body;
        setData(academicBody);
      } else {
        setError(result.error || "Impossible de récupérer les données des Academique global");
      }
    } catch (err) {
      setError('Une erreur inattendue est survenue lors du chargement de l\'audit');
      console.error("Hook useGlobalAudit Error:", err);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    fetchAcademicGlobalData();
  }, [fetchAcademicGlobalData]);

  return {
    data,
    loading,
    error,
    refresh: fetchAcademicGlobalData,
  };
};

// report
export function useStudentEnrollmentReport(
  curriculumCode: string | undefined
) {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const { selectedAcademicYear } = useAcademicYearStore();

  const fetchReport = useCallback(async () => {
    if (!selectedAcademicYear || !curriculumCode) {
      setPdfUrl(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const params: StudentQueryParam = {
        curriculum_code: curriculumCode,
        academic_year_code: selectedAcademicYear,
      };

      const result = await getStudentEnrollmentReports(params);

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
        setError( "Impossible de générer le rapport d'inscription.");
      }
    } catch (err) {
      console.error("useStudentEnrollmentReport Error:", err);
      setError("Une erreur technique est survenue lors de la génération du rapport.");
    } finally {
      setIsLoading(false);
    }
  }, [selectedAcademicYear, curriculumCode]);

  useEffect(() => {
    fetchReport();

    return () => {
      setPdfUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    };
  }, [fetchReport]);

  return {
    pdfUrl,
    isLoading,
    error,
    refresh: fetchReport,
  };
}



// Success-rate
export const useSuccessRate = () => {
  const [data, setData] = useState<PerformanceMetricBody | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSuccessRate = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await getSuccessRate();

      if (result.code === 'success') {
        // Le résultat de l'action contient { data: SuccessRateResponse }
        // On accède à result.data.body qui contient PerformanceMetricBody
        const metricBody = (result.data as SuccessRateResponse).body;
        setData(metricBody);
      } else {
        setError(result.error || 'Impossible de récupérer le taux de réussite');
      }
    } catch (err) {
      setError('Une erreur inattendue est survenue');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSuccessRate();
  }, [fetchSuccessRate]);

  return {
    data,
    loading,
    error,
    refresh: fetchSuccessRate,
  };
};

// Average-rate
export const useAverageRate = () => {
  const [data, setData] = useState<GeneralAverageBody | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAverageRate = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await getAverageGrade();

      if (result.code === 'success') {
        const averageBody = (result.data as GeneralAverageResponse).body;
        setData(averageBody);
      } else {
        setError(result.error || 'Impossible de récupérer la Moyenne générale');
      }
    } catch (err) {
      setError('Une erreur inattendue est survenue');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAverageRate();
  }, [fetchAverageRate]);

  return {
    data,
    loading,
    error,
    refresh: fetchAverageRate,
  };
};

// Dropout-rate
export const useDropoutRate = () => {
  const [data, setData] = useState<AttritionRateBody | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDropoutRate = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await getDropoutGrade();

      if (result.code === 'success') {
        const dropoutBody = (result.data as AttritionRateResponse).body;
        setData(dropoutBody);
      } else {
        setError(result.error || 'Impossible de récupérer le Taux dabandon');
      }
    } catch (err) {
      setError('Une erreur inattendue est survenue');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDropoutRate();
  }, [fetchDropoutRate]);

  return {
    data,
    loading,
    error,
    refresh: fetchDropoutRate,
  };
};

// Difficult-course
export const useDifficultCourses = () => {
  const [data, setData] = useState<DifficultUeBody | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDifficultCourses = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await getDifficultCourses();

      if (result.code === 'success') {
        const difficultCourseBody = (result.data as DifficultUeResponse).body;
        setData(difficultCourseBody);
      } else {
        setError(result.error || 'Impossible de récupérer UE difficiles');
      }
    } catch (err) {
      setError('Une erreur inattendue est survenue');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDifficultCourses();
  }, [fetchDifficultCourses]);

  return {
    data,
    loading,
    error,
    refresh: fetchDifficultCourses,
  };
};

// Absence-rate
export const useAbsenceRate = () => {
  const [data, setData] = useState<AbsenceRateBody | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAbsenceRate= useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await getAbsenceRate();

      if (result.code === 'success') {
        const AbsenceBody = (result.data as AbsenceRateResponse).body;
        setData(AbsenceBody);
      } else {
        setError(result.error || 'Impossible de récupérer le Taux dabsence');
      }
    } catch (err) {
      setError('Une erreur inattendue est survenue');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAbsenceRate();
  }, [fetchAbsenceRate]);

  return {
    data,
    loading,
    error,
    refresh: fetchAbsenceRate,
  };
};

// At-risk-students
export const useAtRiskStudent = () => {
  const [data, setData] = useState<AtRiskStudentsBody | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAtRiskStudent= useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await getAtRiskStudent();

      if (result.code === 'success') {
        const AbsenceBody = (result.data as AtRiskStudentsResponse).body;
        setData(AbsenceBody);
      } else {
        setError(result.error || 'Impossible de récupérer Étudiants à risque');
      }
    } catch (err) {
      setError('Une erreur inattendue est survenue');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAtRiskStudent();
  }, [fetchAtRiskStudent]);

  return {
    data,
    loading,
    error,
    refresh: fetchAtRiskStudent,
  };
};
