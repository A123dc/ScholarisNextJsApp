"use client";

import React, { useEffect, useImperativeHandle, useMemo, useState } from "react";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import type { IStudentEnrollmentItem } from "@/types/staffType";
import { VERDICT_LABELS, translateStudentAnnualResultStatus } from "@/lib/utils";
import type { STUDENT_ANNUAL_RESULT_STATUS, VERDICT_CODE } from "@/constant";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// const VERDICT_ROW_CLASSES: Record<string, string> = {
//   PROMOTED:  "bg-emerald-50 dark:bg-emerald-900/10",
//   GRADUATED: "bg-emerald-50 dark:bg-emerald-900/10",
//   REPEATING: "bg-amber-50 dark:bg-amber-900/10",
//   EXPELLED:  "bg-rose-50 dark:bg-rose-900/10",
//   WITHDRAWN: "bg-rose-50 dark:bg-rose-900/10",
// };

export type PendingVerdictChange = { enrollment_code: string; verdict_code: string };

export interface StudentsVerdictTableRef {
  getPendingChanges: () => PendingVerdictChange[];
  getAllVerdicts: () => PendingVerdictChange[];
  markSaved: () => void;
}

interface StudentsVerdictTableProps {
  students: IStudentEnrollmentItem[];
  loading: boolean;
  error?: string | null;
  disabled?: boolean;
  onDirtyChange?: (dirty: boolean) => void;
  onAllAssignedChange?: (allAssigned: boolean) => void;
}

export const StudentsVerdictTable = React.forwardRef<
  StudentsVerdictTableRef,
  StudentsVerdictTableProps
>(({ students, loading, error, disabled = false, onDirtyChange, onAllAssignedChange }, ref) => {
  const [verdictMap, setVerdictMap] = useState<Record<string, string>>({});
  const [initialVerdictMap, setInitialVerdictMap] = useState<Record<string, string>>({});

  useEffect(() => {
    const next = Object.fromEntries(
      students.map((s) => [s.enrollment_code, s.annual_result?.verdict_code ?? ""]),
    );
    setVerdictMap(next);
    setInitialVerdictMap(next);
  }, [students]);

  const hasChanges = useMemo(() => {
    const keys = new Set([...Object.keys(initialVerdictMap), ...Object.keys(verdictMap)]);
    for (const k of keys) {
      if ((initialVerdictMap[k] ?? "") !== (verdictMap[k] ?? "")) return true;
    }
    return false;
  }, [initialVerdictMap, verdictMap]);

  const pendingChanges = useMemo((): PendingVerdictChange[] => {
    return Object.entries(verdictMap)
      .filter(([code, value]) => (initialVerdictMap[code] ?? "") !== value)
      .map(([enrollment_code, verdict_code]) => ({ enrollment_code, verdict_code }));
  }, [initialVerdictMap, verdictMap]);

  useEffect(() => {
    onDirtyChange?.(hasChanges);
  }, [hasChanges, onDirtyChange]);

  useImperativeHandle(
    ref,
    () => ({
      getPendingChanges: () => pendingChanges,
      getAllVerdicts: () =>
        Object.entries(verdictMap).map(([enrollment_code, verdict_code]) => ({
          enrollment_code,
          verdict_code,
        })),
      markSaved: () => setInitialVerdictMap(verdictMap),
    }),
    [pendingChanges, verdictMap],
  );

  const validVerdictSet = useMemo(() => new Set(Object.keys(VERDICT_LABELS)), []);

  const allVerdictsAssigned = useMemo(() => {
    if (students.length === 0) return false;
    return students.every((s) => validVerdictSet.has(verdictMap[s.enrollment_code] ?? ""));
  }, [students, verdictMap, validVerdictSet]);

  useEffect(() => {
    onAllAssignedChange?.(allVerdictsAssigned);
  }, [allVerdictsAssigned, onAllAssignedChange]);

  const verdictOptions = useMemo(
    () =>
      (Object.entries(VERDICT_LABELS) as [VERDICT_CODE, string][]).map(([code, label]) => ({
        code,
        label,
      })),
    [],
  );

  const columns = useMemo(
    (): TableColumn<IStudentEnrollmentItem>[] => [
      {
        key: "student_number",
        label: "N° Étudiant",
        priority: "high",
        render: (_: unknown, row: IStudentEnrollmentItem) => (
          <div className="font-mono text-sm font-medium">{row.student_number}</div>
        ),
      },
      {
        key: "first_name",
        label: "Nom Complet",
        priority: "high",
        render: (_: unknown, row: IStudentEnrollmentItem) => (
          <div className="font-medium">
            {row.first_name} {row.last_name}
          </div>
        ),
      },
      {
        key: "annual_result",
        label: "Résultat annuel",
        priority: "medium",
        render: (_: unknown, row: IStudentEnrollmentItem) => (
          <div className="tabular-nums text-sm">
            {row.annual_result !== null ? translateStudentAnnualResultStatus(row.annual_result.status_code as STUDENT_ANNUAL_RESULT_STATUS) : '-'}
          </div>
        ),
      },
      {
        key: "verdict",
        label: "Verdict",
        priority: "low",
        render: (_: unknown, row: IStudentEnrollmentItem) => {
          const currentValue =
            verdictMap[row.enrollment_code] ?? row.annual_result?.verdict_code ?? "";
          return (
            <Select
              value={currentValue || undefined}
              onValueChange={(v) =>
                setVerdictMap((prev) => ({ ...prev, [row.enrollment_code]: v }))
              }
              disabled={disabled}
            >
              <SelectTrigger className="h-8 w-full min-w-[180px]">
                <SelectValue placeholder="Sélectionner" />
              </SelectTrigger>
              <SelectContent>
                {verdictOptions.map(({ code, label }) => (
                  <SelectItem key={code} value={code}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          );
        },
      },
    ],
    [disabled, verdictMap, verdictOptions],
  );

  if (error) {
    return (
      <div className="rounded-md border border-red-200 bg-red-50 px-4 py-6 text-center text-sm text-red-600 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
        {error}
      </div>
    );
  }

  return (
    <ResponsiveTable<IStudentEnrollmentItem>
      columns={columns}
      data={students}
      isLoading={loading}
      selfPaginate={true}
      searchKey={["first_name", "last_name", "student_number"]}
      locale="fr"
      // getRowClassName={(row) => VERDICT_ROW_CLASSES[verdictMap[row.enrollment_code] ?? ""] ?? ""}
    />
  );
});

StudentsVerdictTable.displayName = "StudentsVerdictTable";
