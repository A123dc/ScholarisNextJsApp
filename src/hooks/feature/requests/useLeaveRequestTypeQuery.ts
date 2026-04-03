"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createLeaveRequestType,
  deleteLeaveRequestType,
  getLeaveRequestTypes,
  updateLeaveRequestType,
} from "@/actions/requestSubmissionActions";
import type {
  IGetLeaveRequestType,
  ILeaveRequestType,
  IUpdateLeaveRequestType,
} from "@/types/requestType";

const QUERY_KEY = ["leave-request-types"] as const;

export function useLeaveRequestTypesQuery() {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const result = await getLeaveRequestTypes();
      console.log(result);
      if (result.code != "success") {
        throw new Error(result.error || "Erreur lors du chargement des types de congé");
      }
      const data = result.data.body.items;
      if (Array.isArray(data)) return data as IGetLeaveRequestType[];
      return [] as IGetLeaveRequestType[];
    },
    staleTime: 2 * 60 * 1000,
  });
}

export function useCreateLeaveRequestTypeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: ILeaveRequestType) => {
      const result = await createLeaveRequestType(payload);
      console.log('useCreateLeaveRequestTypeMutation' ,result);
      if (result.code != "success") {
        throw new Error(result.error || "Erreur lors de la création du type de congé");
      }
      return result.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
}

export function useUpdateLeaveRequestTypeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ typeCode, payload }: { typeCode: string; payload: IUpdateLeaveRequestType }) => {
      console.log(typeCode, payload);
      const result = await updateLeaveRequestType(typeCode, payload);
      if (result.code != "success") {
        throw new Error(result.error || "Erreur lors de la mise à jour du type de congé");
      }
      return result.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
}

export function useDeleteLeaveRequestTypeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (typeCode: string) => {
      const result = await deleteLeaveRequestType(typeCode);
      if (result.code != "success") {
        throw new Error(result.error || "Erreur lors de la suppression du type de congé");
      }
      return result.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
}
