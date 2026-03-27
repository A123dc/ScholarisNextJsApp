"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getDeliberationDashboardData } from "@/actions/studentAction";
import type {
  IGetAcademicPublishResponse,
  IPublishResultHeader,
  IStudentEnrollmentItem,
} from "@/types/staffType";
import { useAcademicYearStore } from "@/store/useAcademicYearStore";

interface Params {
  curriculumCode: string;
}

interface UseStudentVerdictListResult {
  publishResult: IPublishResultHeader | null;
  items: IStudentEnrollmentItem[];
  loading: boolean;
  error: string | null;
  academicYearCode: string | undefined;
}

export const deliberationKeys = {
  all: ["deliberation"] as const,
  detail: (curriculumCode: string, academicYearCode: string) =>
    [...deliberationKeys.all, curriculumCode, academicYearCode] as const,
};

export function useStudentVerdictList({ curriculumCode }: Params): UseStudentVerdictListResult {
  const { selectedAcademicYear, getCurrentAcademicYear } = useAcademicYearStore();

  const academicYearCode =
    selectedAcademicYear ?? getCurrentAcademicYear()?.academic_year_code ?? "";

  const { data, isLoading, error } = useQuery({
    queryKey: deliberationKeys.detail(curriculumCode, academicYearCode),
    queryFn: async () => {
      const result = await getDeliberationDashboardData({
        curriculum_code: curriculumCode,
        academic_year_code: academicYearCode,
      });
      if (result.code === "success") {
        return result.data.body as IGetAcademicPublishResponse;
      }
      throw new Error(result.error ?? "Impossible de charger les données de délibération.");
    },
    enabled: !!curriculumCode && !!academicYearCode,
    staleTime: 0,
  });

  return {
    publishResult: data?.publishResult ?? null,
    items: data?.items ?? [],
    loading: isLoading,
    error: error?.message ?? null,
    academicYearCode: academicYearCode || undefined,
  };
}

export function useInvalidateDeliberation() {
  const queryClient = useQueryClient();
  return (curriculumCode: string, academicYearCode: string) =>
    queryClient.invalidateQueries({
      queryKey: deliberationKeys.detail(curriculumCode, academicYearCode),
    });
}
