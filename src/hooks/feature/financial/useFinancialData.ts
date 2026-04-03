"use client";

import {
  addInstallmentToExistingPlan as addInstallmentToExistingPlanAction,
  createPlanWithInstallments as createPlanWithInstallmentsAction,
  deleteInstallment as deleteInstallmentAction,
  deletePlan as deletePlanAction,
  getCurriculumFinancialSummary,
  getFeesTypes,
  getPlanList,
  recordDeposite as recordDepositeAction,
  updateInstallment as updateInstallmentAction,
  updatePlan as updatePlanAction,
} from "@/actions/financialAction";
import { financialKeys } from "@/hooks/feature/financial/financialQueryKeys";
import { useAcademicYearStore } from "@/store/useAcademicYearStore";
import {
  IAddInstallmentToExistingPlan,
  ICreateFeeTypes,
  IGetFeeType,
  IGetPlan,
  IRecordDeposit,
  IStudentGetFinancialInfo,
  IUpdateInstallment,
  IUpdatePlan,
} from "@/types/financialTypes";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";

export interface UseFinancialDataOptions {
  /** Filière sélectionnée : active le chargement du récap financier par curriculum */
  curriculumCode?: string | null;
  /** Page grille tarifaire : charge les plans */
  fetchPlans?: boolean;
  /** Page grille tarifaire : charge les types de frais */
  fetchFees?: boolean;
}

function invalidateCurriculumSummaries(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({
    queryKey: [...financialKeys.all, "curriculum-summary"],
  });
}

function invalidatePlans(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: financialKeys.plans() });
}

export function useFinancialData(options: UseFinancialDataOptions = {}) {
  const {
    curriculumCode: curriculumCodeOpt,
    fetchPlans = false,
    fetchFees = false,
  } = options;
  const curriculumCode = curriculumCodeOpt?.trim() || undefined;

  const { selectedAcademicYear, getCurrentAcademicYear } = useAcademicYearStore();
  const academicYearCode =
    selectedAcademicYear ?? getCurrentAcademicYear()?.academic_year_code ?? null;

  const queryClient = useQueryClient();

  const curriculumSummaryQuery = useQuery({
    queryKey: financialKeys.curriculumSummary(
      curriculumCode ?? "__idle__",
      academicYearCode ?? "__idle__"
    ),
    queryFn: async () => {
      const result = await getCurriculumFinancialSummary(curriculumCode!, academicYearCode!);
      if (result.code !== "success") {
        throw new Error(result.error || "Erreur lors de la récupération des infos financières");
      }
      return (result.data.body as IStudentGetFinancialInfo[]) ?? [];
    },
    enabled: Boolean(curriculumCode && academicYearCode),
    staleTime: 30_000,
  });

  const plansQuery = useQuery({
    queryKey: financialKeys.plans(),
    queryFn: async () => {
      const result = await getPlanList();
      if (result.code !== "success") {
        throw new Error(result.error || "Erreur lors de la récupération de la grille tarifaire");
      }
      return (result.data.body as IGetPlan[]) ?? [];
    },
    enabled: fetchPlans,
    staleTime: 60_000,
  });

  const feeTypesQuery = useQuery({
    queryKey: financialKeys.feeTypes(),
    queryFn: async () => {
      const result = await getFeesTypes();
      if (result.code !== "success") {
        throw new Error(result.error || "Erreur lors de la récupération des types de frais");
      }
      return (result.data.body as IGetFeeType[]) ?? [];
    },
    enabled: fetchFees,
    staleTime: 300_000,
  });

  const recordDepositMutation = useMutation({
    mutationFn: async (vars: { payload: IRecordDeposit; academicYearCode: string }) =>
      recordDepositeAction(vars.payload, vars.academicYearCode),
    onSuccess: (data) => {
      if (data.code === "success") {
        invalidateCurriculumSummaries(queryClient);
      }
    },
  });

  const createPlanMutation = useMutation({
    mutationFn: (payload: ICreateFeeTypes) => createPlanWithInstallmentsAction(payload),
    onSuccess: (data) => {
      if (data.code === "success") {
        invalidatePlans(queryClient);
      }
    },
  });

  const updatePlanMutation = useMutation({
    mutationFn: (vars: { fee_code: string; payload: IUpdatePlan }) =>
      updatePlanAction(vars.fee_code, vars.payload),
    onSuccess: (data) => {
      if (data.code === "success") {
        invalidatePlans(queryClient);
      }
    },
  });

  const deletePlanMutation = useMutation({
    mutationFn: (fee_code: string) => deletePlanAction(fee_code),
    onSuccess: (data) => {
      if (data.code === "success") {
        invalidatePlans(queryClient);
      }
    },
  });

  const addInstallmentMutation = useMutation({
    mutationFn: (payload: IAddInstallmentToExistingPlan) =>
      addInstallmentToExistingPlanAction(payload),
    onSuccess: (data) => {
      if (data.code === "success") {
        invalidatePlans(queryClient);
      }
    },
  });

  const updateInstallmentMutation = useMutation({
    mutationFn: (vars: { installment_code: string; payload: IUpdateInstallment }) =>
      updateInstallmentAction(vars.installment_code, vars.payload),
    onSuccess: (data) => {
      if (data.code === "success") {
        invalidatePlans(queryClient);
      }
    },
  });

  const deleteInstallmentMutation = useMutation({
    mutationFn: (installment_code: string) => deleteInstallmentAction(installment_code),
    onSuccess: (data) => {
      if (data.code === "success") {
        invalidatePlans(queryClient);
      }
    },
  });

  const finData = curriculumSummaryQuery.data ?? [];
  const planData = plansQuery.data ?? [];
  const feeList = feeTypesQuery.data ?? [];

  const loadingFinData = useMemo(() => {
    const curriculumLoading =
      Boolean(curriculumCode && academicYearCode) &&
      (curriculumSummaryQuery.isFetching || curriculumSummaryQuery.isPending);
    const plansLoading = fetchPlans && (plansQuery.isFetching || plansQuery.isPending);
    const feesLoading = fetchFees && (feeTypesQuery.isFetching || feeTypesQuery.isPending);
    return curriculumLoading || plansLoading || feesLoading;
  }, [
    curriculumCode,
    academicYearCode,
    curriculumSummaryQuery.isFetching,
    curriculumSummaryQuery.isPending,
    fetchPlans,
    plansQuery.isFetching,
    plansQuery.isPending,
    fetchFees,
    feeTypesQuery.isFetching,
    feeTypesQuery.isPending,
  ]);

  const error = useMemo(() => {
    const msg =
      curriculumSummaryQuery.error?.message ??
      plansQuery.error?.message ??
      feeTypesQuery.error?.message;
    return msg ?? null;
  }, [
    curriculumSummaryQuery.error,
    plansQuery.error,
    feeTypesQuery.error,
  ]);

  const processingFinData = useMemo(
    () =>
      recordDepositMutation.isPending ||
      createPlanMutation.isPending ||
      updatePlanMutation.isPending ||
      deletePlanMutation.isPending ||
      addInstallmentMutation.isPending ||
      updateInstallmentMutation.isPending ||
      deleteInstallmentMutation.isPending,
    [
      recordDepositMutation.isPending,
      createPlanMutation.isPending,
      updatePlanMutation.isPending,
      deletePlanMutation.isPending,
      addInstallmentMutation.isPending,
      updateInstallmentMutation.isPending,
      deleteInstallmentMutation.isPending,
    ]
  );

  const getCurriculumFinancialsInfo = useCallback(async () => {
    await curriculumSummaryQuery.refetch();
  }, [curriculumSummaryQuery]);

  const listAllPlan = useCallback(async () => {
    await plansQuery.refetch();
  }, [plansQuery]);

  const listAllFeeTypes = useCallback(async () => {
    await feeTypesQuery.refetch();
  }, [feeTypesQuery]);

  const recordDeposite = useCallback(
    async (payload: IRecordDeposit, academicYearCodeArg: string) =>
      recordDepositMutation.mutateAsync({ payload, academicYearCode: academicYearCodeArg }),
    [recordDepositMutation]
  );

  const createPlanWithInstallments = useCallback(
    async (payload: ICreateFeeTypes) => createPlanMutation.mutateAsync(payload),
    [createPlanMutation]
  );

  const updatePlan = useCallback(
    async (fee_code: string, payload: IUpdatePlan) =>
      updatePlanMutation.mutateAsync({ fee_code, payload }),
    [updatePlanMutation]
  );

  const deletePlan = useCallback(
    async (fee_code: string) => deletePlanMutation.mutateAsync(fee_code),
    [deletePlanMutation]
  );

  const addInstallmentToExistingPlan = useCallback(
    async (payload: IAddInstallmentToExistingPlan) =>
      addInstallmentMutation.mutateAsync(payload),
    [addInstallmentMutation]
  );

  const updateInstallment = useCallback(
    async (installment_code: string, payload: IUpdateInstallment) =>
      updateInstallmentMutation.mutateAsync({ installment_code, payload }),
    [updateInstallmentMutation]
  );

  const deleteInstallment = useCallback(
    async (installment_code: string) =>
      deleteInstallmentMutation.mutateAsync(installment_code),
    [deleteInstallmentMutation]
  );

  return {
    finData,
    planData,
    feeList,
    loadingFinData,
    processingFinData,
    error,
    refresh: getCurriculumFinancialsInfo,
    getCurriculumFinancialsInfo,
    listAllPlan,
    listAllFeeTypes,
    recordDeposite,
    createPlanWithInstallments,
    updatePlan,
    deletePlan,
    addInstallmentToExistingPlan,
    updateInstallment,
    deleteInstallment,
  };
}
