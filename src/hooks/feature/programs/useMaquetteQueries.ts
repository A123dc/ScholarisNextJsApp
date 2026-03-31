"use client";

import { useQuery } from "@tanstack/react-query";
import { getModuleListPerDomain, getUEListPerModule } from "@/actions/programsAction";
import { programKeys } from "@/lib/react-query/programQueryKeys";
import { IModulePerDomain, IGetUEPerModule } from "@/types/programTypes";

export function useModulesForDomainQuery(domainCode: string, enabled: boolean) {
  return useQuery({
    queryKey: programKeys.modulesForDomain(domainCode),
    queryFn: async () => {
      const result = await getModuleListPerDomain(domainCode);
      if (result.code !== "success") {
        throw new Error(result.error ?? "Impossible de charger les modules");
      }
      return result.data.body as IModulePerDomain[];
    },
    enabled,
    staleTime: 2 * 60 * 1000,
  });
}

export function useUEsForModuleQuery(moduleCode: string, enabled: boolean) {
  return useQuery({
    queryKey: programKeys.uesForModule(moduleCode),
    queryFn: async () => {
      const result = await getUEListPerModule(moduleCode);
      if (result.code !== "success") {
        throw new Error(result.error ?? "Impossible de charger les UEs");
      }
      return result.data.body as IGetUEPerModule[];
    },
    enabled,
    staleTime: 2 * 60 * 1000,
  });
}
