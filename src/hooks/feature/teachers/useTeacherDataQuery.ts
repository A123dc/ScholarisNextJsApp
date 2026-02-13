import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Teacher } from "@/types/teacherTypes";
import { getTeachers } from "@/actions/teacherActions";

// Query keys pour la gestion du cache
export const teacherKeys = {
  all: ['teachers'] as const,
  lists: () => [...teacherKeys.all, 'list'] as const,
  list: (filters?: string) => [...teacherKeys.lists(), { filters }] as const,
  details: () => [...teacherKeys.all, 'detail'] as const,
  detail: (id: string) => [...teacherKeys.details(), id] as const,
};

/**
 * Hook optimisé avec TanStack Query pour récupérer la liste des enseignants
 * - Cache automatique de 5 minutes
 * - Réduction des appels API redondants
 * - Gestion automatique du loading et des erreurs
 */
export function useTeacherDataQuery() {
  return useQuery({
    queryKey: teacherKeys.lists(),
    queryFn: async () => {
      const result = await getTeachers();
      if (result.code === 'success') {
        return result.data.body as Teacher[];
      }
      throw new Error(result.error || 'Erreur lors de la récupération des enseignants');
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
  });
}

/**
 * Hook pour invalider le cache des enseignants
 * Utile après une mutation (create, update, delete)
 */
export function useInvalidateTeachers() {
  const queryClient = useQueryClient();
  
  return () => {
    queryClient.invalidateQueries({ queryKey: teacherKeys.all });
  };
}

