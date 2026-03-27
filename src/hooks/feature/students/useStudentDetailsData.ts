import { useState, useEffect, useCallback } from 'react';
import { useRouter } from "@bprogress/next/app"; 
import { useEnrollmentHistory } from './useEnrollmentHistory';
import { createNewAnnualEnrollment, getScholarshipCertificate, getStudentDetails, getStudentFinancialReport, getStudentListInternships, QueryIntternshipParams } from '@/actions/studentAction';
import { showToast } from '@/components/ui/showToast';
import { IGetStudentDetail } from '@/types/userType';
import { useAcademicYearStore } from '@/store/useAcademicYearStore';
import { IGetEnrollmentHistory, IProgramInternshipItem } from '@/types/programTypes';

export type OperationResult<T = void> = {
  success: boolean;
  data?: T;
};

export const useStudentDetails = (studentId: string) => {
    const [student, setStudent] = useState<IGetStudentDetail | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isProcessing, setIsProcessing] = useState(false);
    
    const { history, isLoadingHistory: isHistoryLoading, fetchHistory } = useEnrollmentHistory();
    const {  selectedAcademicYear } = useAcademicYearStore();

    const router = useRouter();

    const fetchStudent = useCallback(async (id: string) => {
        try {
            // setIsLoading(true);
            const result = await getStudentDetails(id);
            console.log('-->useStudentDetails.result', result)
            if (result.code === 'success' && result.data?.body) {
                const studentData = result.data.body;
                setStudent(studentData);
               if (studentData.user_code) {
                    await fetchHistory(studentData.user_code);
                }
            } else {
                showToast({
                    variant: 'error-solid',
                    message: 'Erreur',
                    description: "Impossible de charger les détails de l'étudiant.",
                });
                router.push('/dashboard/admin/students');
            }
        } catch (error) {
            console.error('Error loading student:', error);
            showToast({ variant: 'error-solid', message: 'Erreur', description: 'Une erreur est survenue.' });
            router.push('/dashboard/admin/students');
        } finally {
            setIsLoading(false);
        }
    }, [fetchHistory, router]);

    const handleFinalizeInscription = async (curriculumCode?: string) => {
        if(student && selectedAcademicYear) {
            setIsProcessing(true);
            const curriculumToUse = curriculumCode || student.curriculum_code;
            const result = await createNewAnnualEnrollment(student.user_code, selectedAcademicYear, curriculumToUse)
            setIsProcessing(false);
            if(result.code ==  "success") {
                return { success: true, data: 'Inscription finalisée avec succès' };
            } else {
                return {
                    success: false,
                    data: result.error ?? "Erreur lors de la finalisation de l'inscription"
                };
            }
        }

        return
    }

    useEffect(() => {
        if (studentId) {
            fetchStudent(studentId);
        } else {
            setIsLoading(false);
        }
    }, [studentId, fetchStudent]);

    return {
        student,
        isLoading,
        history,
        isHistoryLoading,
        handleFinalizeInscription,
        isProcessing,
        refreshData: () => fetchStudent(studentId),
        fetchHistory
    };
};


// STUDENT REPORT
export function useScholarshipCertificate(student: IGetStudentDetail | null, lang: string = 'fr') {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const { selectedAcademicYear } = useAcademicYearStore();

  const fetchCertificate = useCallback(async () => {
    if (!selectedAcademicYear || !student?.user_code) {
      setPdfUrl(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await getScholarshipCertificate({
        studentCode: student.user_code,
        academicYear: selectedAcademicYear,
        lang: lang, // Use the dynamic lang variable here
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
        const msg ="Impossible de charger le certificat.";
        setError(msg);
      }
    } catch (err) {
      console.log("Error", err);
      setError("Une erreur technique est survenue");
    } finally {
      setIsLoading(false);
    }
    // Add lang to dependencies so it refetches when language changes
  }, [selectedAcademicYear, student?.user_code, lang]); 

  useEffect(() => {
    fetchCertificate();
    return () => {
      setPdfUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    };
  }, [fetchCertificate]);

  return { pdfUrl, isLoading, error, refresh: fetchCertificate };
}

export function useStudentFinancialReport(student: IGetStudentDetail | null, lang: string = 'fr') {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const { selectedAcademicYear } = useAcademicYearStore();

  const fetchCertificate = useCallback(async () => {
    if (!selectedAcademicYear || !student?.user_code) {
      setPdfUrl(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await getStudentFinancialReport({
        studentCode: student.user_code,
        academicYear: selectedAcademicYear,
        lang: lang, // Use the dynamic lang variable here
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
        const msg =  "Impossible de charger le raport de finance.";
        setError(msg);
      }
    } catch (err) {
      console.log("Error", err);
      setError( "Une erreur technique est survenue");
    } finally {
      setIsLoading(false);
    }
    // Add lang to dependencies so it refetches when language changes
  }, [selectedAcademicYear, student?.user_code, lang]); 

  // useEffect(() => {
  //   fetchCertificate();
  //   return () => {
  //     setPdfUrl((prev) => {
  //       if (prev) URL.revokeObjectURL(prev);
  //       return null;
  //     });
  //   };
  // }, [fetchCertificate]);
  useEffect(() => {
  fetchCertificate();
  
  // Only revoke when the hook is actually destroyed, 
  // and be careful with the dependency array.
  return () => {
    // Optional: Leave it empty during debugging to see if it stays visible
  };
}, [fetchCertificate]);

  return { pdfUrl, isLoading, error, refresh: fetchCertificate };
}


//  get student internship details
export const useStudentListInternships = (enrollment: IGetEnrollmentHistory | string | undefined) => {
  const [data, setData] = useState<IProgramInternshipItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const { selectedAcademicYear } = useAcademicYearStore();

  // Extraction sécurisée du code étudiant
  const studentUserCode = typeof enrollment === 'string' 
    ? enrollment 
    : enrollment?.student_user_code;

  const fetchInternships = useCallback(async () => {
    if (!selectedAcademicYear || !studentUserCode) {
      return;
    }
    setIsLoading(true);
    setError(null);

    try {
      const queryParams: QueryIntternshipParams = {
        year_code: selectedAcademicYear,
      };

      const result = await getStudentListInternships(queryParams, studentUserCode);

      if (result.code === "success") {
        const rawData = result.data;

        if (rawData && rawData.items) {
          setData(rawData.items);
        } else if (rawData && (rawData.internship || rawData.curriculum)) {
          setData([rawData]); 
        } else {
          setData([]);
        }
      } else {
        setError(result.error || "Erreur de récupération.");
      }
    } catch (err) {
      console.error("Hook Error:", err);
      setError("Erreur technique de connexion.");
    } finally {
      setIsLoading(false);
    }
  }, [selectedAcademicYear, studentUserCode]);

  useEffect(() => {
    fetchInternships();
  }, [fetchInternships]);

  return { 
    internships: data, 
    isLoading, 
    error, 
    refresh: fetchInternships 
  };
};