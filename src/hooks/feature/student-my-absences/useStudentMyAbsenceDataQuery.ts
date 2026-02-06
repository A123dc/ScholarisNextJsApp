import { useQuery } from "@tanstack/react-query";
import { getMyAbsencesList } from "@/actions/studentMyAbsencesAction";
import { Absence, AbsenceHistoryResponse } from "@/types/studentmyabsencesTypes";
import { useUserStore } from "@/store/useAuthStore";

// Query keys pour la gestion du cache
export const absenceKeys = {
  all: ['absences'] as const,
  my: () => [...absenceKeys.all, 'my'] as const,
  student: (studentNumber: string) => [...absenceKeys.all, 'student', studentNumber] as const,
};

/**
 * Hook optimisé avec TanStack Query pour récupérer les absences d'un étudiant
 * - Cache automatique de 5 minutes
 * - Réduction des appels API redondants
 * - Gestion automatique du loading et des erreurs
 */
export function useStudentAbsenceDataQuery() {
  const studentNumber = useUserStore(
    (state) => state.user?.user.student_number
  );

  return useQuery({
    queryKey: absenceKeys.my(),
    queryFn: async () => {
      const result = await getMyAbsencesList();
      
      if (
        result &&
        'code' in result &&
        result.code === 'success' &&
        Array.isArray((result as AbsenceHistoryResponse).body)
      ) {
        return (result as AbsenceHistoryResponse).body as Absence[];
      }
      
      throw new Error(
        (result && 'message' in result && result.message) ||
        (result && 'error' in result && result.error) ||
        'Erreur inconnue lors de la récupération des absences'
      );
    },
    enabled: !!studentNumber, // Ne s'exécute que si studentNumber existe
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
  });
}

