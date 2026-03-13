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
  getAtRiskStudent
} from '@/actions/dashboardAction';
import { AbsenceRateBody, AbsenceRateResponse, AtRiskStudentsBody, AtRiskStudentsResponse, AttritionRateBody, AttritionRateResponse, DifficultUeBody, DifficultUeResponse, FinancialAuditBody, FinancialAuditResponse, GeneralAverageBody, GeneralAverageResponse, GlobalAuditBody, GlobalAuditResponse, IDirectorDataFromManagementDashboard, PerformanceMetricBody, SuccessRateResponse } from '@/types/dashboardType';

export type DashboardDataType = 'director' | 'financial' | 'academic' | 'teacher' | 'student';

interface DashboardLoadingState {
  director: boolean;
  financial: boolean;
  academic: boolean;
  teacher: boolean;
  student: boolean;
}

export const useDashboardData = () => {
  // Ref pour suivre si le composant est monté
  const isMountedRef = useRef(true);

  // États pour chaque type de données du dashboard
  const [directorData, setDirectorData] = useState<IDirectorDataFromManagementDashboard | null>(null);
  const [financialData, setFinancialData] = useState<any>(null);
  const [academicData, setAcademicData] = useState<any>(null);
  const [teacherData, setTeacherData] = useState<any>(null);
  const [studentData, setStudentData] = useState<any>(null);

  // États de chargement pour chaque type
  const [loading, setLoading] = useState<DashboardLoadingState>({
    director: false,
    financial: false,
    academic: false,
    teacher: false,
    student: false,
  });

  // État d'erreur global
  const [error, setError] = useState<string | null>(null);

  // Cleanup pour marquer le composant comme démonté
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Fonction générique pour mettre à jour l'état de chargement
  const setLoadingState = useCallback((type: DashboardDataType, isLoading: boolean) => {
    if (!isMountedRef.current) return;
    setLoading(prev => ({ ...prev, [type]: isLoading }));
  }, []);

  // Charger les données du dashboard director
  const loadDirectorData = useCallback(async () => {
    if (!isMountedRef.current) return null;
    
    setLoadingState('director', true);
    setError(null);

    const result = await directorDataFromManagementDashboard();

    if (!isMountedRef.current) return null;

    if (result.code === 'success') {
      setDirectorData(result.data.body);
      setLoadingState('director', false);
      return result.data.body;
    } else {
      setError(result.error || 'Erreur lors du chargement des données director');
      showToast({
        variant: 'error-solid',
        message: 'Erreur',
        description: 'Impossible de charger les données director.',
      });
      setLoadingState('director', false);
      return null;
    }
  }, [setLoadingState]);

  // Charger les données du dashboard financial
  const loadFinancialData = useCallback(async () => {
    if (!isMountedRef.current) return null;
    
    setLoadingState('financial', true);
    setError(null);

    const result = await financialDataFromManagementDashboard();

    if (!isMountedRef.current) return null;

    if (result.code === 'success') {
      setFinancialData(result.data.body);
      setLoadingState('financial', false);
      return result.data.body;
    } else {
      setError(result.error || 'Erreur lors du chargement des données financières');
      showToast({
        variant: 'error-solid',
        message: 'Erreur',
        description: 'Impossible de charger les données financières.',
      });
      setLoadingState('financial', false);
      return null;
    }
  }, [setLoadingState]);

  // Charger les données du dashboard academic
  const loadAcademicData = useCallback(async () => {
    if (!isMountedRef.current) return null;
    
    setLoadingState('academic', true);
    setError(null);

    const result = await academicDataFromManagementDashboard();

    if (!isMountedRef.current) return null;

    if (result.code === 'success') {
      setAcademicData(result.data.body);
      setLoadingState('academic', false);
      return result.data.body;
    } else {
      setError(result.error || 'Erreur lors du chargement des données académiques');
      showToast({
        variant: 'error-solid',
        message: 'Erreur',
        description: 'Impossible de charger les données académiques.',
      });
      setLoadingState('academic', false);
      return null;
    }
  }, [setLoadingState]);

  // Charger les données du dashboard teacher
  const loadTeacherData = useCallback(async () => {
    if (!isMountedRef.current) return null;
    
    setLoadingState('teacher', true);
    setError(null);

    const result = await teacherDataFromManagementDashboard();

    if (!isMountedRef.current) return null;

    if (result.code === 'success') {
      setTeacherData(result.data.body);
      setLoadingState('teacher', false);
      return result.data.body;
    } else {
      setError(result.error || 'Erreur lors du chargement des données enseignants');
      showToast({
        variant: 'error-solid',
        message: 'Erreur',
        description: 'Impossible de charger les données enseignants.',
      });
      setLoadingState('teacher', false);
      return null;
    }
  }, [setLoadingState]);

  // Charger les données du dashboard student
  const loadStudentData = useCallback(async () => {
    if (!isMountedRef.current) return null;
    
    setLoadingState('student', true);
    setError(null);

    const result = await studentDataFromManagementDashboard();

    if (!isMountedRef.current) return null;

    if (result.code === 'success') {
      setStudentData(result.data.body);
      setLoadingState('student', false);
      return result.data.body;
    } else {
      setError(result.error || 'Erreur lors du chargement des données étudiants');
      showToast({
        variant: 'error-solid',
        message: 'Erreur',
        description: 'Impossible de charger les données étudiants.',
      });
      setLoadingState('student', false);
      return null;
    }
  }, [setLoadingState]);

  // Fonction pour charger toutes les données en une seule fois
  const loadAllDashboardData = useCallback(async () => {
    await Promise.all([
      loadDirectorData(),
      loadFinancialData(),
      loadAcademicData(),
      loadTeacherData(),
      loadStudentData(),
    ]);
  }, [loadDirectorData, loadFinancialData, loadAcademicData, loadTeacherData, loadStudentData]);

  // Fonction pour rafraîchir un type de données spécifique
  const refreshData = useCallback(async (type: DashboardDataType) => {
    switch (type) {
      case 'director':
        return await loadDirectorData();
      case 'financial':
        return await loadFinancialData();
      case 'academic':
        return await loadAcademicData();
      case 'teacher':
        return await loadTeacherData();
      case 'student':
        return await loadStudentData();
      default:
        return null;
    }
  }, [loadDirectorData, loadFinancialData, loadAcademicData, loadTeacherData, loadStudentData]);

  return {
    // Données
    directorData,
    financialData,
    academicData,
    teacherData,
    studentData,

    // États de chargement
    loading,
    isLoading: Object.values(loading).some(isLoading => isLoading),

    // Erreur
    error,

    // Fonctions de chargement
    loadDirectorData,
    loadFinancialData,
    loadAcademicData,
    loadTeacherData,
    loadStudentData,
    loadAllDashboardData,
    refreshData,
  };
};




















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
