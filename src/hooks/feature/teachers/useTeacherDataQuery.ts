import { useQuery, useQueryClient } from "@tanstack/react-query";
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
export function useTeacherDataQuery({
  page,
  pageSize,
  keyword,
}: {
  page: number;
  pageSize: number;
  keyword: string;
}) {
  const filters = JSON.stringify({ page, pageSize, keyword });
  return useQuery({
    queryKey: teacherKeys.list(filters),
    queryFn: async () => {
      const limit = pageSize;
      const offset = (page - 1) * pageSize;

      const result = await getTeachers({
        limit,
        offset,
        keyword: keyword || undefined,
      });
      console.log('-->result', result);

      const parseTotalItems = (payload: unknown): number => {
        const p = payload as Partial<{
          search?: { total?: number };
          total?: number;
          meta?: { total?: number };
          pagination?: { total?: number };
          body?: unknown;
        }>;
        const total =
          p?.search?.total ??
          p?.total ??
          p?.meta?.total ??
          p?.pagination?.total;

        if (typeof total === 'number') return total;
        if (Array.isArray(p?.body)) return p.body.length;
        return 0;
      };

      if (result.code === 'success') {
        const body = result.data.body.results;
        const teachers = Array.isArray(body) ? (body as Teacher[]) : [];
        console.log('-->body', body);
        console.log('-->teachers', teachers);
        return {
          teachers,
          totalItems: parseTotalItems(result.data),
        };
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

