"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createRequestType,
  deleteRequestType,
  getRequestTypes,
  updateRequestType,
} from "@/actions/requestSubmissionActions";
import type { IGetRequestType, IRequestType } from "@/types/requestType";

const QUERY_KEY = ["request-types"] as const;

export function useRequestTypesQuery() {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: async () => {
      const result = await getRequestTypes();
      console.log('getRequestTypes' ,result);
      if (result.code !== "success") {
        throw new Error(result.error || "Erreur lors du chargement des types de demande");
      }
      const data = result.data as { body?: IGetRequestType[] };
      return Array.isArray(data?.body) ? data.body : [];
    },
    staleTime: 2 * 60 * 1000,
  });
}

export function useCreateRequestTypeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: IRequestType) => {
      const result = await createRequestType(payload);
      if (result.code !== "success") {
        throw new Error(result.error || "Erreur lors de la création du type de demande");
      }
      return result.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
}

export function useUpdateRequestTypeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ typeCode, payload }: { typeCode: string; payload: IRequestType }) => {
      const result = await updateRequestType(typeCode, payload);
      console.log('updateRequestType' ,result);
      if (result.code !== "success") {
        throw new Error(result.error || "Erreur lors de la mise à jour du type de demande");
      }
      return result.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
}

export function useDeleteRequestTypeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (typeCode: string) => {
      const result = await deleteRequestType(typeCode);
      if (result.code !== "success") {
        throw new Error(result.error || "Erreur lors de la suppression du type de demande");
      }
      return result.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
}
