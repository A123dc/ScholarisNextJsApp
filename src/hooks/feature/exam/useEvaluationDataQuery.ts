import { useQuery } from "@tanstack/react-query";
import { IGetEvaluationsForCurriculum } from "@/types/examTypes";
import { 
  getEvaluationListForCurriculum, 
  getEvaluationsForSchedule, 
  getEvaluationsForTeacher 
} from "@/actions/examAction";

// Query keys pour la gestion du cache
export const evaluationKeys = {
  all: ['evaluations'] as const,
  curriculum: (curriculumCode: string) => [...evaluationKeys.all, 'curriculum', curriculumCode] as const,
  teacher: (teacherCode: string, academicYearCode: string) => 
    [...evaluationKeys.all, 'teacher', teacherCode, academicYearCode] as const,
  schedule: (scheduleCode: string) => [...evaluationKeys.all, 'schedule', scheduleCode] as const,
};

/**
 * Hook optimisé avec TanStack Query pour récupérer les évaluations d'un curriculum
 */
export function useEvaluationForCurriculumQuery(curriculumCode: string | null) {
  return useQuery({
    queryKey: evaluationKeys.curriculum(curriculumCode || ''),
    queryFn: async () => {
      if (!curriculumCode) return [] as IGetEvaluationsForCurriculum[];
      
      const result = await getEvaluationListForCurriculum(curriculumCode);
      if (result.code === "success") {
        return result.data.body as IGetEvaluationsForCurriculum[];
      }
      throw new Error(result.error || "Erreur lors de la récupération des évaluations");
    },
    enabled: !!curriculumCode,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
  });
}

/**
 * Hook optimisé pour récupérer les évaluations d'un enseignant
 */
export function useEvaluationForTeacherQuery(
  teacherCode: string | null, 
  academicYearCode: string | null
) {
  return useQuery({
    queryKey: evaluationKeys.teacher(teacherCode || '', academicYearCode || ''),
    queryFn: async () => {
      if (!teacherCode || !academicYearCode) {
        return [] as IGetEvaluationsForCurriculum[];
      }
      
      const result = await getEvaluationsForTeacher(teacherCode, academicYearCode);
      if (result.code === "success") {
        return result.data.body as IGetEvaluationsForCurriculum[];
      }
      throw new Error(result.error || "Erreur lors de la récupération des évaluations");
    },
    enabled: !!teacherCode && !!academicYearCode,
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });
}

/**
 * Hook optimisé pour récupérer les évaluations d'un schedule
 */
export function useEvaluationForScheduleQuery(scheduleCode: string | null) {
  return useQuery({
    queryKey: evaluationKeys.schedule(scheduleCode || ''),
    queryFn: async () => {
      if (!scheduleCode) return [] as IGetEvaluationsForCurriculum[];
      
      const result = await getEvaluationsForSchedule(scheduleCode);
      if (result.code === "success") {
        return result.data.body as IGetEvaluationsForCurriculum[];
      }
      throw new Error(result.error || "Erreur lors de la récupération des évaluations");
    },
    enabled: !!scheduleCode,
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });
}

