import { getCurriculumList, getStudentsFinancialReportByCurriculum } from "@/actions/programsAction";
import { showToast } from "@/components/ui/showToast";
import { useAcademicYearStore } from "@/store/useAcademicYearStore";
import { ICurriculumDetail, IFactorizedProgram } from "@/types/programTypes";
import { IGetStudentDetail } from "@/types/userType";
import { useState, useEffect, useCallback } from "react";


export function useProgramData() {
  const [programs, setPrograms] = useState<IFactorizedProgram[]>([]);
  const [curriculumList, setCurriculumList] = useState<ICurriculumDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const factorizeByProgram = useCallback((data: ICurriculumDetail[]): IFactorizedProgram[] => {
    const grouped: { [key: string]: IFactorizedProgram } = {};

    data.forEach(item => {
      const { program, training_sequences, ...curriculumInfo } = item;
      if (!grouped[item.program_code]) {
        grouped[item.program_code] = {
          program: program,
          curriculums: []
        };
      }

      grouped[item.program_code].curriculums.push({
        ...curriculumInfo,
        program,
        training_sequences
      });
    });

    return Object.values(grouped);
  }, []);

  
  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    const result = await getCurriculumList();
    console.log("API Response:", result);

    if (result.code === "success") {
        setCurriculumList(result.data.body);
        console.log("Curriculum List:", factorizeByProgram(result.data.body));
        setPrograms(factorizeByProgram(result.data.body));
    } else {
        showToast({
            variant: "error-solid",
            message: "Erreur lors de la récupération des programmes",
            description: result.code,
            position: 'top-center',
        })
        setError(result.error || "Une erreur est survenue");
    }

    setLoading(false);
  }, [factorizeByProgram]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const refresh = useCallback(() => {
    fetchData();
  }, [fetchData]);

  return {
    programs,
    setPrograms,
    curriculumList,
    setCurriculumList,
    loading,
    error,
    refresh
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
    } catch (err: any) {
      setError(err.message || "Une erreur technique est survenue");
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