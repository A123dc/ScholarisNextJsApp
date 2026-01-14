/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useCallback, useRef, useEffect } from 'react';
import { showToast } from '@/components/ui/showToast';
import {
  directorDataFromManagementDashboard,
  financialDataFromManagementDashboard,
  academicDataFromManagementDashboard,
  teacherDataFromManagementDashboard,
  studentDataFromManagementDashboard
} from '@/actions/dashboardAction';
import { IDirectorDataFromManagementDashboard } from '@/types/dashboardType';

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
