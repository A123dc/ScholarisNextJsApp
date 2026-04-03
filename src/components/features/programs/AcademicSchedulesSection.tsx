"use client";

import { AlertCircle, ArrowRight, CalendarDays, Settings } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ContentLayout from "@/layout/ContentLayout";
import { formatDateToText, getStatusColor } from "@/lib/utils";
import type { IAcademicSchedule } from "@/types/programTypes";

interface Props {
  schedules: IAcademicSchedule[];
  loading: boolean;
  error: string | null;
  onPlanClick: () => void;
  onPlanRulesClick: (academicYearCode: string) => void;
}

interface AcademicYearGroup {
  year: IAcademicSchedule;
  sequences: IAcademicSchedule[];
}

function groupByAcademicYear(schedules: IAcademicSchedule[]): AcademicYearGroup[] {
  const map = schedules.reduce(
    (acc, schedule) => {
      const key = schedule.academic_year_code;
      if (!acc[key]) acc[key] = [];
      acc[key].push(schedule);
      return acc;
    },
    {} as Record<string, IAcademicSchedule[]>,
  );

  return Object.values(map).map((sequences) => ({
    year: sequences[0],
    sequences: [...sequences].sort(
      (a, b) => Number(a.sequence_number) - Number(b.sequence_number),
    ),
  }));
}

export function AcademicSchedulesSection({
  schedules,
  loading,
  error,
  onPlanClick,
  onPlanRulesClick,
}: Props) {
  const groups = groupByAcademicYear(schedules);

  const actions = groups.length > 0 && (
    <Button variant="outline" size="sm" onClick={onPlanClick} className="flex items-center gap-1.5">
      <CalendarDays className="h-3.5 w-3.5" />
      Planifier
    </Button>
  );

  return (
    <ContentLayout title="Horaires Académiques" actions={actions}>
      {error ? (
        <SectionError message={error} />
      ) : loading ? (
        <SchedulesSkeleton />
      ) : groups.length === 0 ? (
        <EmptyState onPlanClick={onPlanClick} />
      ) : (
        <div className="space-y-3">
          {groups.map(({ year, sequences }) => (
            <AcademicYearCard
              key={year.academic_year_code}
              year={year}
              sequences={sequences}
              onPlanRulesClick={onPlanRulesClick}
            />
          ))}
        </div>
      )}
    </ContentLayout>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function AcademicYearCard({
  year,
  sequences,
  onPlanRulesClick,
}: {
  year: IAcademicSchedule;
  sequences: IAcademicSchedule[];
  onPlanRulesClick: (code: string) => void;
}) {
  const isInProgress = year.academic_year_status === "IN_PROGRESS";

  return (
    <div className="rounded-lg border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900 overflow-hidden">
      {/* Year header */}
      <div
        className={`flex items-center justify-between gap-3 px-4 py-3 ${
          isInProgress
            ? "bg-blue-50 dark:bg-blue-950/30"
            : "bg-gray-50 dark:bg-gray-800/50"
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <CalendarDays className="h-4 w-4 text-gray-400 flex-shrink-0" />
          <span className="font-semibold text-sm text-gray-900 dark:text-gray-100 truncate">
            {year.academic_year_name}
          </span>
          <Badge
            className={getStatusColor(year.academic_year_status)}
            variant="secondary"
          >
            {year.academic_year_status}
          </Badge>
          <span className="text-xs text-gray-400 hidden sm:inline">
            {sequences.length} séquence{sequences.length > 1 ? "s" : ""}
          </span>
        </div>

        {isInProgress && (
          <Button
            variant="outline"
            size="sm"
            className="flex-shrink-0 h-7 px-2 gap-1.5 text-xs"
            onClick={() => onPlanRulesClick(year.academic_year_code)}
          >
            <Settings className="h-3 w-3" />
            Règles
          </Button>
        )}
      </div>

      {/* Sequences list */}
      <div className="divide-y divide-gray-100 dark:divide-gray-800">
        {sequences.map((schedule) => (
          <SequenceRow key={schedule.schedule_code} schedule={schedule} />
        ))}
      </div>
    </div>
  );
}

function SequenceRow({ schedule }: { schedule: IAcademicSchedule }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-2 px-4 py-3">
      {/* Sequence number indicator */}
      <div className="flex-shrink-0 h-6 w-6 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
        <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
          {schedule.sequence_number}
        </span>
      </div>

      {/* Sequence name */}
      <span className="flex-1 text-sm font-medium text-gray-800 dark:text-gray-200 min-w-0 truncate">
        {schedule.sequence_name}
      </span>

      {/* Date range */}
      <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 flex-shrink-0">
        <span>{formatDateToText(schedule.start_date)}</span>
        <ArrowRight className="h-3 w-3" />
        <span>{formatDateToText(schedule.end_date)}</span>
      </div>

      {/* Schedule status */}
      <Badge
        className={`flex-shrink-0 text-xs ${getStatusColor(schedule.status_code)}`}
        variant="secondary"
      >
        {schedule.status_code}
      </Badge>
    </div>
  );
}

function EmptyState({ onPlanClick }: { onPlanClick: () => void }) {
  return (
    <div className="text-center">
      <div className="mx-auto w-24 h-14 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
        <CalendarDays className="w-12 h-12 text-gray-400" />
      </div>
      <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
        Aucun horaire académique planifié
      </h3>
      <p className="text-gray-500 max-w-md mx-auto mb-6">
        Il n&apos;y a pas encore d&apos;horaires académiques associés à ce curriculum.
        Commencez par planifier les séquences pour créer votre premier horaire.
      </p>
      <Button onClick={onPlanClick} className="inline-flex items-center gap-2" variant="info">
        <CalendarDays className="w-4 h-4" />
        Planifier les séquences
      </Button>
    </div>
  );
}

function SectionError({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-3 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
      <AlertCircle className="h-4 w-4 flex-shrink-0" />
      {message}
    </div>
  );
}

function SchedulesSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2].map((i) => (
        <div key={i} className="rounded-lg border border-gray-200 overflow-hidden animate-pulse">
          <div className="h-11 bg-gray-100 dark:bg-gray-800" />
          <div className="divide-y divide-gray-100">
            {[1, 2].map((j) => (
              <div key={j} className="flex items-center gap-3 px-4 py-3">
                <div className="h-6 w-6 rounded-full bg-gray-200 dark:bg-gray-700" />
                <div className="flex-1 h-4 bg-gray-200 dark:bg-gray-700 rounded w-32" />
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-48" />
                <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-16" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
