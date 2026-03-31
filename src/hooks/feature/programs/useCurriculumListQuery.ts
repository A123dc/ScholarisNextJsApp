"use client";

import { useQuery } from "@tanstack/react-query";
import { getCurriculumList } from "@/actions/programsAction";
import { programKeys } from "@/lib/react-query/programQueryKeys";
import { ICurriculumDetail, IFactorizedProgram } from "@/types/programTypes";

function factorizeByProgram(data: ICurriculumDetail[]): IFactorizedProgram[] {
  const grouped: Record<string, IFactorizedProgram> = {};
  data.forEach((item) => {
    const { program, training_sequences, ...curriculumInfo } = item;
    if (!grouped[item.program_code]) {
      grouped[item.program_code] = { program, curriculums: [] };
    }
    grouped[item.program_code].curriculums.push({
      ...curriculumInfo,
      program,
      training_sequences,
    });
  });
  return Object.values(grouped);
}

export function useCurriculumListQuery() {
  const query = useQuery({
    queryKey: programKeys.curriculumList(),
    queryFn: async () => {
      const result = await getCurriculumList();
      if (result.code !== "success") {
        throw new Error(result.error ?? "Erreur lors de la récupération des programmes");
      }
      return result.data.body as ICurriculumDetail[];
    },
    staleTime: 5 * 60 * 1000,
  });

  return {
    curriculumList: query.data ?? [],
    programs: factorizeByProgram(query.data ?? []),
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}
