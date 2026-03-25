// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import { IGetUser, IGetUserDetail, IUpdateUserForm } from "@/types/staffType";
// import { IHireExistingStaff } from "@/types/userType";
// import {
//   getUserList,
//   getUserDetail,
//   hireExistingStaff,
//   updateUser,
//   deleteUser,
//   deactivateUser,
// } from "@/actions/userAction";

// // Query keys pour la gestion du cache
// export const userKeys = {
//   all: ['users'] as const,
//   lists: () => [...userKeys.all, 'list'] as const,
//   list: (filters?: string) => [...userKeys.lists(), { filters }] as const,
//   details: () => [...userKeys.all, 'detail'] as const,
//   detail: (id: string) => [...userKeys.details(), id] as const,
// };

// /**
//  * Hook optimisé avec TanStack Query pour récupérer la liste des utilisateurs
//  */
// export function useUserListQuery() {
//   return useQuery({
//     queryKey: userKeys.lists(),
//     queryFn: async () => {
//       const result = await getUserList();
//       if (result.code === "success") {
//         return (result.data.body ?? []) as IGetUser[];
//       }
//       throw new Error(result.error || "Erreur lors du chargement de la liste des utilisateurs");
//     },
//     staleTime: 5 * 60 * 1000, // 5 minutes
//     gcTime: 30 * 60 * 1000, // 30 minutes
//   });
// }

// /**
//  * Hook optimisé pour récupérer les détails d'un utilisateur
//  */
// export function useUserDetailQuery(userCode: string | null) {
//   return useQuery({
//     queryKey: userKeys.detail(userCode || ''),
//     queryFn: async () => {
//       if (!userCode) return null;
      
//       const result = await getUserDetail(userCode);
//       if (result.code === "success") {
//         return (result.data.body ?? null) as IGetUserDetail | null;
//       }
//       throw new Error(result.error || "Erreur lors du chargement des détails utilisateur");
//     },
//     enabled: !!userCode,
//     staleTime: 5 * 60 * 1000,
//     gcTime: 30 * 60 * 1000,
//   });
// }

// /**
//  * Hook pour créer un utilisateur (mutation)
//  */
// export function useCreateUserMutation() {
//   const queryClient = useQueryClient();
  
//   return useMutation({
//     mutationFn: async (payload: IHireExistingStaff) => {
//       const result = await hireExistingStaff(payload);
//       if (result.code === "success") {
//         return result.data.body;
//       }
//       throw new Error(result.error || "Erreur lors de la création de l'utilisateur");
//     },
//     onSuccess: () => {
//       // Invalide le cache pour forcer un refetch
//       queryClient.invalidateQueries({ queryKey: userKeys.lists() });
//     },
//   });
// }

// /**
//  * Hook pour mettre à jour un utilisateur (mutation)
//  */
// export function useUpdateUserMutation() {
//   const queryClient = useQueryClient();
  
//   return useMutation({
//     mutationFn: async ({ payload, userCode }: { payload: IUpdateUserForm; userCode: string }) => {
//       const result = await updateUser(payload, userCode);
//       if (result.code === "success") {
//         return result.data.body;
//       }
//       throw new Error(result.error || "Erreur lors de la mise à jour de l'utilisateur");
//     },
//     onSuccess: (_, variables) => {
//       // Invalide le cache de la liste et des détails
//       queryClient.invalidateQueries({ queryKey: userKeys.lists() });
//       queryClient.invalidateQueries({ queryKey: userKeys.detail(variables.userCode) });
//     },
//   });
// }

// /**
//  * Hook pour supprimer un utilisateur (mutation)
//  */
// export function useDeleteUserMutation() {
//   const queryClient = useQueryClient();
  
//   return useMutation({
//     mutationFn: async (userCode: string) => {
//       const result = await deleteUser(userCode);
//       if (result.code === "success") {
//         return result.data;
//       }
//       throw new Error(result.error || "Erreur lors de la suppression de l'utilisateur");
//     },
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: userKeys.all });
//     },
//   });
// }

// /**
//  * Hook pour désactiver/activer un utilisateur (mutation)
//  */
// export function useDeactivateUserMutation() {
//   const queryClient = useQueryClient();
  
//   return useMutation({
//     mutationFn: async ({ userCode, action }: { userCode: string; action: "deactivate" | "activate" }) => {
//       const result = await deactivateUser(userCode, action);
//       if (result.code === "success") {
//         return result.data;
//       }
//       throw new Error(result.error || "Erreur lors de la désactivation de l'utilisateur");
//     },
//     onSuccess: (_, { userCode }) => {
//       queryClient.invalidateQueries({ queryKey: userKeys.all });
//       queryClient.invalidateQueries({ queryKey: userKeys.detail(userCode) });
//     },
//   });
// }

