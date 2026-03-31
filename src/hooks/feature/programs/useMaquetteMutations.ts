"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { programKeys } from "@/lib/react-query/programQueryKeys";
import {
  createModule,
  updateModule,
  createUE,
  toggleModuleStatus,
  toggleUEStatus,
} from "@/actions/programsAction";
import { showToast } from "@/components/ui/showToast";
import { ICreateModule, ICreateUE } from "@/types/programTypes";

export function useCreateModuleMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (module: ICreateModule) => {
      const result = await createModule(module);
      if (result.code !== "success") {
        const msg = result.error ?? "Impossible de créer le module";
        showToast({ variant: "error-solid", message: msg, position: "top-center" });
        throw new Error(msg);
      }
      return module;
    },
    onSuccess: (module) => {
      queryClient.invalidateQueries({
        queryKey: programKeys.modulesForDomain(module.domain_code),
      });
      showToast({
        variant: "success-solid",
        message: "Module créé avec succès",
        description: `${module.module_name} a été ajouté.`,
        position: "top-center",
      });
    },
  });
}

export function useUpdateModuleMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (module: ICreateModule) => {
      const result = await updateModule(module);
      if (result.code !== "success") {
        const msg = result.error ?? "Impossible de mettre à jour le module";
        showToast({ variant: "error-solid", message: msg, position: "top-center" });
        throw new Error(msg);
      }
      return module;
    },
    onSuccess: (module) => {
      queryClient.invalidateQueries({
        queryKey: programKeys.modulesForDomain(module.domain_code),
      });
      showToast({
        variant: "success-solid",
        message: "Module mis à jour avec succès",
        description: `${module.module_name} a été modifié.`,
        position: "top-center",
      });
    },
  });
}

export function useCreateUEMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (ue: ICreateUE) => {
      const result = await createUE(ue);
      if (result.code !== "success") {
        const msg = result.error ?? "Impossible de créer l'UE";
        showToast({ variant: "error-solid", message: msg, position: "top-center" });
        throw new Error(msg);
      }
      return ue;
    },
    onSuccess: (ue) => {
      queryClient.invalidateQueries({
        queryKey: programKeys.uesForModule(ue.module_code),
      });
      showToast({
        variant: "success-solid",
        message: "UE créée avec succès",
        description: `${ue.course_unit_name} a été ajoutée.`,
        position: "top-center",
      });
    },
  });
}

export function useToggleModuleStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      moduleCode,
      domainCode,
      isActive,
    }: {
      moduleCode: string;
      domainCode: string;
      isActive: boolean;
    }) => {
      const result = await toggleModuleStatus(isActive, moduleCode);
      if (result.code !== "success") {
        const msg = result.error ?? "Impossible de mettre à jour le statut du module";
        showToast({ variant: "error-solid", message: msg, position: "top-center" });
        throw new Error(msg);
      }
      return { moduleCode, domainCode, isActive };
    },
    onSuccess: ({ domainCode, isActive }) => {
      queryClient.invalidateQueries({
        queryKey: programKeys.modulesForDomain(domainCode),
      });
      showToast({
        variant: "success-solid",
        message: isActive ? "Module activé" : "Module désactivé",
        position: "top-center",
      });
    },
  });
}

export function useToggleUEStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      ueCode,
      moduleCode,
      isActive,
    }: {
      ueCode: string;
      moduleCode: string;
      isActive: boolean;
    }) => {
      const result = await toggleUEStatus(isActive, ueCode);
      if (result.code !== "success") {
        const msg = result.error ?? "Impossible de mettre à jour le statut de l'UE";
        showToast({ variant: "error-solid", message: msg, position: "top-center" });
        throw new Error(msg);
      }
      return { ueCode, moduleCode, isActive };
    },
    onSuccess: ({ moduleCode, isActive }) => {
      queryClient.invalidateQueries({
        queryKey: programKeys.uesForModule(moduleCode),
      });
      showToast({
        variant: "success-solid",
        message: isActive ? "UE activée" : "UE désactivée",
        position: "top-center",
      });
    },
  });
}
