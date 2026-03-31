import { getStudentEnrollmentHistory } from '@/actions/programsAction';
import { getStudentsListbyCurriculum, StudentsListByDemography, StudentsListDemeographyByCurriculuuum } from '@/actions/studentAction';
import { showToast } from '@/components/ui/showToast';
import { useAcademicYearStore } from '@/store/useAcademicYearStore';
import { IGetEnrollmentHistory } from '@/types/programTypes';
import { useState, useCallback, useEffect } from 'react';

export const useEnrollmentHistory = () => {
  const [history, setHistory] = useState<IGetEnrollmentHistory[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  const fetchHistory = useCallback(async (studentCode: string) => {
    if (!studentCode) return;

    try {
      setIsLoadingHistory(true);
      const result = await getStudentEnrollmentHistory(studentCode);
      console.log('-->useEnrollmentHistory.result', result)
      if (result?.code === 'success') {
        const newData = Array.isArray(result.data) ? [...result.data] : [];
        setHistory(newData);
      } else {
        showToast({
          variant: 'error-solid',
          message: 'Erreur',
          description: result?.error || "Impossible de charger l'historique.",
        });
        setHistory([]);
      }
    } catch (error) {
      console.error('Error loading enrollment history:', error);
      showToast({
        variant: 'error-solid',
        message: 'Erreur',
        description: "Une erreur est survenue lors du chargement de l'historique.",
      });
    } finally {
      setIsLoadingHistory(false);
    }
  }, []);

  return { history, isLoadingHistory, fetchHistory };
};



//  STUDENT REPORT 

export function useStudentsListbyCurriculum(curriculumCode: string | undefined, lang: string = 'fr') {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const { selectedAcademicYear } = useAcademicYearStore();

  const fetchList = useCallback(async () => {
    if (!selectedAcademicYear || !curriculumCode) {
      setPdfUrl(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await getStudentsListbyCurriculum({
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
        const msg = "Impossible de générer la liste des étudiants.";
        setError(msg);
      }
    } catch (err) {
      console.log("Error", err);
      setError("Une erreur technique est survenue lors de la génération du PDF.");
    } finally {
      setIsLoading(false);
    }
  }, [selectedAcademicYear, curriculumCode, lang]);

  useEffect(() => {
    fetchList();

    return () => {
      setPdfUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    };
  }, [fetchList]);

  return {
    pdfUrl,
    isLoading,
    error,
    refresh: fetchList
  };
}


export function useStudentsListByDemography() {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const { selectedAcademicYear } = useAcademicYearStore();

  const fetchList = useCallback(async () => {
    if (!selectedAcademicYear) {
      setPdfUrl(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await StudentsListByDemography({
        academicYear: selectedAcademicYear,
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
        const msg = "Impossible de générer la liste des étudiants.";
        setError(msg);
      }
    } catch (err) {
      console.log("Error", err);
      setError("Une erreur technique est survenue lors de la génération du PDF.");
    } finally {
      setIsLoading(false);
    }
  }, [selectedAcademicYear]);

  useEffect(() => {
    fetchList();

    return () => {
      setPdfUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    };
  }, [fetchList]);

  return {
    pdfUrl,
    isLoading,
    error,
    refresh: fetchList
  };
}


export function useStudentsListDemographyByCurriculum(curriculumCode: string | undefined) {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const { selectedAcademicYear } = useAcademicYearStore();

  const fetchList = useCallback(async () => {
    if (!selectedAcademicYear || !curriculumCode) {
      setPdfUrl(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await StudentsListDemeographyByCurriculuuum({
        academicYear: selectedAcademicYear,
        curriculumCode: curriculumCode,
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
        const msg = "Impossible de générer la liste des étudiants.";
        setError(msg);
      }
    } catch (err) {
      console.log("Error", err);
      setError("Une erreur technique est survenue lors de la génération du PDF.");
    } finally {
      setIsLoading(false);
    }
  }, [selectedAcademicYear, curriculumCode]);

  useEffect(() => {
    fetchList();

    return () => {
      setPdfUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    };
  }, [fetchList, curriculumCode]);

  return {
    pdfUrl,
    isLoading,
    error,
    refresh: fetchList
  };
}
