"use client";

import React, { useEffect, useImperativeHandle, useMemo, useState } from "react";
import Badge from "@/components/custom-ui/Badge";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import type { IGetStudentListItem } from "@/types/staffType";
import { ACTUAL_STUDENT_STATUS, type VERDICT_CODE } from "@/constant";
import { VERDICT_LABELS } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type PendingVerdictChange = { user_code: string; verdict_code: string };

export interface StudentsVerdictTableRef {
  getPendingChanges: () => PendingVerdictChange[];
  markSaved: () => void;
}

interface StudentsVerdictTableProps {
  students: IGetStudentListItem[];
  loading: boolean;
  error?: string | null;
  totalItems: number;
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onSearchChange: (term: string) => void;
  onDirtyChange?: (dirty: boolean) => void;
}

export const StudentsVerdictTable = React.forwardRef<StudentsVerdictTableRef, StudentsVerdictTableProps>(
  (
    {
      students,
      loading,
      error,
      totalItems,
      currentPage,
      pageSize,
      onPageChange,
      onPageSizeChange,
      onSearchChange,
      onDirtyChange,
    },
    ref,
  ) => {
  const [verdictByUserCode, setVerdictByUserCode] = useState<Record<string, string>>({});
  const [initialVerdictByUserCode, setInitialVerdictByUserCode] = useState<Record<string, string>>(
    {},
  );

  useEffect(() => {
    const next = Object.fromEntries(students.map((s) => [s.user_code, s.status_code]));
    setVerdictByUserCode(next);
    setInitialVerdictByUserCode(next);
  }, [students]);

  const hasChanges = useMemo(() => {
    const keys = new Set([
      ...Object.keys(initialVerdictByUserCode),
      ...Object.keys(verdictByUserCode),
    ]);
    for (const k of keys) {
      if ((initialVerdictByUserCode[k] ?? "") !== (verdictByUserCode[k] ?? "")) return true;
    }
    return false;
  }, [initialVerdictByUserCode, verdictByUserCode]);

  const pendingChanges = useMemo((): PendingVerdictChange[] => {
    return Object.entries(verdictByUserCode)
      .filter(([user_code, value]) => (initialVerdictByUserCode[user_code] ?? "") !== value)
      .map(([user_code, value]) => ({ user_code, verdict_code: value }));
  }, [initialVerdictByUserCode, verdictByUserCode]);

  useEffect(() => {
    onDirtyChange?.(hasChanges);
  }, [hasChanges, onDirtyChange]);

  useImperativeHandle(
    ref,
    () => ({
      getPendingChanges: () => pendingChanges,
      markSaved: () => setInitialVerdictByUserCode(verdictByUserCode),
    }),
    [pendingChanges, verdictByUserCode],
  );

  const columns = useMemo((): TableColumn<IGetStudentListItem>[] => {
    return [
      {
        key: "student_number",
        label: "N° Étudiant",
        priority: "high",
        render: (_: unknown, row: IGetStudentListItem) => (
          <div className="font-mono text-sm font-medium">{row.student_number}</div>
        ),
      },
      {
        key: "first_name",
        label: "Nom Complet",
        priority: "medium",
        render: (_: unknown, row: IGetStudentListItem) => (
          <div className="font-medium">
            {row.first_name} {row.last_name}
          </div>
        ),
      },
      {
        key: "status_code",
        label: "Statut",
        priority: "low",
        render: (_: unknown, row: IGetStudentListItem) => {
          const status = ACTUAL_STUDENT_STATUS.find((s) => s.code === row.status_code);
          return (
            <Badge size="xs" value={row.status_code} label={status?.label ?? row.status_code} />
          );
        },
      },
      {
        key: "verdict",
        label: "VERDICTE",
        priority: "low",
        render: (_: unknown, row: IGetStudentListItem) => {
          const currentValue = verdictByUserCode[row.user_code] ?? row.status_code;

          return (
            <Select
              value={currentValue}
              onValueChange={(v) =>
                setVerdictByUserCode((prev) => ({ ...prev, [row.user_code]: v }))
              }
            >
              <SelectTrigger className="h-8 w-full min-w-[220px]">
                <SelectValue placeholder="Sélectionner un verdict" />
              </SelectTrigger>
              <SelectContent>
                {ACTUAL_STUDENT_STATUS.map((opt) => {
                  const label =
                    VERDICT_LABELS[opt.code as VERDICT_CODE] ?? opt.label ?? opt.code;
                  return (
                    <SelectItem key={opt.code} value={opt.code}>
                      {label}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          );
        },
      },
    ];
  }, [verdictByUserCode]);

  if (error) {
    return (
      <div className="rounded-md border border-red-200 bg-red-50 px-4 py-6 text-center text-sm text-red-600 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
        {error}
      </div>
    );
  }

  return (
    <ResponsiveTable<IGetStudentListItem>
      columns={columns}
      data={students}
      isLoading={loading}
      selfPaginate={false}
      externalPagination={{
        totalItems,
        currentPage,
        pageSize,
        onPageChange,
        onPageSizeChange,
        onSearchChange,
      }}
      searchKey={["first_name", "last_name", "student_number"]}
      locale="fr"
    />
  );
  },
);

StudentsVerdictTable.displayName = "StudentsVerdictTable";

