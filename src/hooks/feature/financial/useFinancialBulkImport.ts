"use client";

import { recordDepositeBulk } from "@/actions/financialAction";
import { financialKeys } from "@/hooks/feature/financial/financialQueryKeys";
import type {
  IBulkPaymentRecordedItem,
  IRecordAndAllocateBulkResponse,
  IRecordDeposit,
} from "@/types/financialTypes";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";

export type FinancialActionResult = Awaited<ReturnType<typeof recordDepositeBulk>>;

/** Extrait le tableau `body` depuis `response.data` du worker (import bulk). */
export function parseBulkRecordAllocateBody(
  data: unknown
): IBulkPaymentRecordedItem[] | null {
  if (data === null || typeof data !== "object") return null;
  const envelope = data as Partial<IRecordAndAllocateBulkResponse>;
  if (!Array.isArray(envelope.body)) return null;
  return envelope.body as IBulkPaymentRecordedItem[];
}

export interface IBulkImportVariables {
  payload: IRecordDeposit[];
  academicYearCode: string;
}

/**
 * Import en masse via recordDepositeBulk + TanStack Query.
 * Progression affichée simulée (montée progressive jusqu’à la réponse API).
 */
export function useFinancialBulkImport() {
  const queryClient = useQueryClient();
  const [importProgress, setImportProgress] = useState(0);
  const progressIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearProgressInterval = () => {
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }
  };

  const mutation = useMutation({
    mutationFn: async (vars: IBulkImportVariables): Promise<FinancialActionResult> => {
      setImportProgress(0);
      clearProgressInterval();
      progressIntervalRef.current = setInterval(() => {
        setImportProgress((prev) => (prev >= 88 ? 88 : prev + 5 + Math.random() * 10));
      }, 160);
      try {
        return await recordDepositeBulk(vars.payload, vars.academicYearCode);
      } finally {
        clearProgressInterval();
        setImportProgress(100);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: financialKeys.all });
      setTimeout(() => {
        setImportProgress(0);
      }, 700);
    },
  });

  return {
    importBulkPayments: mutation.mutateAsync,
    importProgress,
    isImporting: mutation.isPending,
    importError: mutation.error,
    resetImportState: mutation.reset,
  };
}
