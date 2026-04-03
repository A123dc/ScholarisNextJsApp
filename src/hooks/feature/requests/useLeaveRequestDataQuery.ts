import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  adminGetPendingLeaveRequestList,
  HRApproveLeaveRequest,
  rejectLeaveRequest,
  staffMyGetRequestList,
  staffSendMyLeaveRequest,
  staffDeleteMyLeaveRequest,
  staffUpdateMyLeaveRequest,
  staffGetMyLeaveRequestDetails,
  STAFFDashboard,
} from "@/actions/requestSubmissionActions";
import {
  IParamPagination,
  ICreateStaffLeaveRequest,
  IUpdateStaffLeaveRequest,
  IStaffLeaveDashboardResponse,
} from "@/types/requestType";

// Query keys pour la gestion du cache
export const leaveRequestKeys = {
  all: ['leave-requests'] as const,
  lists: () => [...leaveRequestKeys.all, 'list'] as const,
  list: (filters?: IParamPagination) => [...leaveRequestKeys.lists(), { filters }] as const,
  pending: (filters?: IParamPagination) => [...leaveRequestKeys.all, 'pending', { filters }] as const,
  mine: (filters?: IParamPagination) => [...leaveRequestKeys.all, 'mine', { filters }] as const,
  details: () => [...leaveRequestKeys.all, 'detail'] as const,
  detail: (leaveCode: string) => [...leaveRequestKeys.details(), leaveCode] as const,
  dashboard: () => [...leaveRequestKeys.all, 'dashboard'] as const,
};

/**
 * Hook optimisé avec TanStack Query pour récupérer la liste des demandes de congé en attente (Admin)
 */
export function useAdminPendingLeaveRequestsQuery(filters?: IParamPagination) {
  return useQuery({
    queryKey: leaveRequestKeys.pending(filters),
    queryFn: async () => {
      const result = await adminGetPendingLeaveRequestList(filters || {
        status: '',
        offset: 0,
        query: '',
        limit: 10,
        start_date: '',
        end_date: '',
      });
      if (result.code === "success") {
        return result.data;
      }
      throw new Error(result.error || "Erreur lors du chargement de la liste des demandes en attente");
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
}

/**
 * Hook optimisé avec TanStack Query pour récupérer la liste des demandes de congé du staff (mes demandes)
 */
export function useStaffMyLeaveRequestsQuery(filters?: IParamPagination) {
  return useQuery({
    queryKey: leaveRequestKeys.mine(filters),
    queryFn: async () => {
      const result = await staffMyGetRequestList(filters || {
        status: '',
        offset: 0,
        query: '',
        limit: 10,
        start_date: '',
        end_date: '',
      });
      if (result.code === "success") {
        return result.data;
      }
      throw new Error(result.error || "Erreur lors du chargement de vos demandes de congé");
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
}

/**
 * Hook optimisé pour récupérer les détails d'une demande de congé
 */
export function useStaffLeaveRequestDetailQuery(leaveCode: string | null) {
  return useQuery({
    queryKey: leaveRequestKeys.detail(leaveCode || ''),
    queryFn: async () => {
      if (!leaveCode) return null;
      
      const result = await staffGetMyLeaveRequestDetails(leaveCode);
      if (result.code === "success") {
        return result.data;
      }
      throw new Error(result.error || "Erreur lors du chargement des détails de la demande");
    },
    enabled: !!leaveCode,
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
}

/**
 * Hook pour approuver une demande de congé (HR)
 */
export function useHRApproveLeaveRequestMutation() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ leaveCode, comment }: { leaveCode: string; comment: string }) => {
      const result = await HRApproveLeaveRequest(leaveCode, comment);
      console.log('-->useHRApproveLeaveRequestMutation.result', result);
      if (result.code === "success") {
        return result.data;
      }
      throw new Error(result.error || "Erreur lors de l'approbation de la demande");
    },
    onSuccess: (_, variables) => {
      // Invalide le cache des listes et des détails
      queryClient.invalidateQueries({ queryKey: leaveRequestKeys.pending() });
      queryClient.invalidateQueries({ queryKey: leaveRequestKeys.mine() });
      queryClient.invalidateQueries({ queryKey: leaveRequestKeys.detail(variables.leaveCode) });
    },
  });
}

/**
 * Hook pour rejeter une demande de congé (Admin)
 */
export function useRejectLeaveRequestMutation() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ leaveCode, comment }: { leaveCode: string; comment: string }) => {
      const result = await rejectLeaveRequest(leaveCode, comment);
      console.log('-->useRejectLeaveRequestMutation.result', result);
      if (result.code === "success") {
        return result.data;
      }
      throw new Error(result.error || "Erreur lors du rejet de la demande");
    },
    onSuccess: (_, variables) => {
      // Invalide le cache des listes et des détails
      queryClient.invalidateQueries({ queryKey: leaveRequestKeys.pending() });
      queryClient.invalidateQueries({ queryKey: leaveRequestKeys.mine() });
      queryClient.invalidateQueries({ queryKey: leaveRequestKeys.detail(variables.leaveCode) });
    },
  });
}

/**
 * Hook pour créer une demande de congé (Staff)
 */
export function useStaffSendLeaveRequestMutation() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (payload: ICreateStaffLeaveRequest) => {
      const result = await staffSendMyLeaveRequest(payload);
      if (result.code === "success") {
        return result.data;
      }
      throw new Error(result.error || "Erreur lors de la création de la demande");
    },
    onSuccess: () => {
      // Invalide le cache de la liste des demandes du staff
      queryClient.invalidateQueries({ queryKey: leaveRequestKeys.mine() });
      queryClient.invalidateQueries({ queryKey: leaveRequestKeys.pending() });
    },
  });
}

/**
 * Hook pour supprimer une demande de congé (Staff)
 */
export function useStaffDeleteLeaveRequestMutation() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (leaveCode: string) => {
      const result = await staffDeleteMyLeaveRequest(leaveCode);
      if (result.code === "success") {
        return result.data;
      }
      throw new Error(result.error || "Erreur lors de la suppression de la demande");
    },
    onSuccess: (_, leaveCode) => {
      // Invalide le cache
      queryClient.invalidateQueries({ queryKey: leaveRequestKeys.mine() });
      queryClient.invalidateQueries({ queryKey: leaveRequestKeys.pending() });
      queryClient.invalidateQueries({ queryKey: leaveRequestKeys.detail(leaveCode) });
    },
  });
}

/**
 * Hook pour mettre à jour une demande de congé (Staff)
 */
export function useStaffUpdateLeaveRequestMutation() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ leaveCode, formData }: { leaveCode: string; formData: IUpdateStaffLeaveRequest }) => {
      const result = await staffUpdateMyLeaveRequest(leaveCode, formData);
      if (result.code === "success") {
        return result.data;
      }
      throw new Error(result.error || "Erreur lors de la mise à jour de la demande");
    },
    onSuccess: (_, variables) => {
      // Invalide le cache
      queryClient.invalidateQueries({ queryKey: leaveRequestKeys.mine() });
      queryClient.invalidateQueries({ queryKey: leaveRequestKeys.pending() });
      queryClient.invalidateQueries({ queryKey: leaveRequestKeys.detail(variables.leaveCode) });
    },
  });
}

/**
 * Hook pour récupérer les statistiques du tableau de bord des congés (Staff)
 */
export function useStaffLeaveDashboardQuery(academic_year_code: string | null) {
  return useQuery<IStaffLeaveDashboardResponse | null>({
    queryKey: leaveRequestKeys.dashboard(),
    queryFn: async () => {
      const result = await STAFFDashboard(academic_year_code);
      if (result.code === "success") {
        return result.data as IStaffLeaveDashboardResponse;
      }
      throw new Error(result.error || "Erreur lors du chargement des statistiques de congé");
    },
    staleTime: 2 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
}

