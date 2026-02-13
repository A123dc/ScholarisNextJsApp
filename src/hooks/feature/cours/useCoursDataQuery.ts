import { useQuery } from "@tanstack/react-query";
import { getTeacherCoures } from "@/actions/programsAction";
import { IGetTeacherCourseUnit } from "@/types/programTypes";
import { useUserStore } from "@/store/useAuthStore";

// Query keys pour la gestion du cache
export const coursKeys = {
  all: ['courses'] as const,
  teacher: (teacherCode: string) => [...coursKeys.all, 'teacher', teacherCode] as const,
};

/**
 * Hook optimisé avec TanStack Query pour récupérer les cours d'un enseignant
 * - Cache automatique de 5 minutes
 * - Réduction des appels API redondants
 * - Gestion automatique du loading et des erreurs
 */
export function useCoursDataQuery() {
  const { user } = useUserStore();
  const teacherCode = user?.user.user_code;

  return useQuery({
    queryKey: coursKeys.teacher(teacherCode || ''),
    queryFn: async () => {
      if (!teacherCode) {
        return [] as IGetTeacherCourseUnit[];
      }
      const result = await getTeacherCoures(teacherCode);
      if (result.code === "success") {
        return (result.data.body || []) as IGetTeacherCourseUnit[];
      }
      throw new Error(result.error || "Erreur lors de la récupération des cours");
    },
    enabled: !!teacherCode, // Ne s'exécute que si teacherCode existe
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
  });
}

