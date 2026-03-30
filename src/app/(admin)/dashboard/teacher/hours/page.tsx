"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import Badge from '@/components/custom-ui/Badge';
import PageHeader from '@/layout/PageHeader';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from '@/components/ui/select';
import {
  Clock, Calendar, BarChart3, RefreshCcw, CheckCircle2, Loader2
} from 'lucide-react';
import StatCard from "@/components/cards/StatCard";
import TeacherHoursTab from '@/components/features/teacher-timesheet/TeacherHoursTab';
import { useTeacherInternshipList } from '@/hooks/feature/teacher-timesheet/useTeacherTimesheetData';
import { TeacherTimesheet } from '@/types/teacherTimesheetTypes';

export default function HoursTrackingPage() {
  const { timesheets, isLoading, error, refresh } = useTeacherInternshipList();
  const [period, setPeriod] = useState<"THIS_MONTH" | "LAST_THREE_MONTH" | "LAST_SIX_MONTH">("THIS_MONTH")

  // Initialize with current month format "YYYY-MM"
  const [selectedPeriod, setSelectedPeriod] = useState<string>(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  /**
   * Grouping Logic for individual months
   */
  const monthlyGroups = useMemo(() => {
    const groups: Record<string, TeacherTimesheet[]> = {};
    if (!timesheets || !Array.isArray(timesheets)) return groups;

    timesheets.forEach(item => {
      // Better: use the first entry's date or the updated_at
      // If a timesheet represents a week, we should use the entries inside it
      const date = item.entries?.[0]?.entry_date
        ? new Date(item.entries[0].entry_date)
        : new Date(item.created_at);

      if (isNaN(date.getTime())) return;

      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

      if (!groups[monthKey]) groups[monthKey] = [];
      groups[monthKey].push(item);
    });

    return groups;
  }, [timesheets]);
  const currentMonthData = useMemo(() => {
    if (!timesheets || !Array.isArray(timesheets)) return [];

    // If the user selected a range shortcut, ignore the "monthlyGroups" filter 
    // and show the full list returned by the API.
    if (period === "LAST_THREE_MONTH" || period === "LAST_SIX_MONTH") {
      return timesheets;
    }

    // If the user is on "THIS_MONTH" or a specific month, use the grouped data.
    return monthlyGroups[selectedPeriod] || [];
  }, [selectedPeriod, monthlyGroups, timesheets, period]);

  useEffect(() => {
    if (timesheets.length > 0 && !monthlyGroups[selectedPeriod]) {
      const availableMonths = Object.keys(monthlyGroups).sort().reverse();
      if (availableMonths.length > 0) {
        setSelectedPeriod(availableMonths[0]);
      }
    }
  }, [timesheets, monthlyGroups, selectedPeriod]); // Added selectedPeriod here

  useEffect(() => {
    refresh(period);
  }, [period, refresh]); // Added refresh here

  // Statistics
  const totalHours = (currentMonthData.reduce((acc, curr) => acc + curr.total_minutes, 0) / 60).toFixed(1);
  const sessionCount = currentMonthData.reduce((acc, curr) => acc + (curr.entries?.length || 0), 0);
  const latestStatusCode = currentMonthData[0]?.status_code || "N/A";

  // Helper for label display
  const getPeriodLabel = () => {
    // 1. Check the shortcut period first
    if (period === "LAST_THREE_MONTH") return "Les 3 derniers mois";
    if (period === "LAST_SIX_MONTH") return "Les 6 derniers mois";

    // 2. Handle specific months (e.g., "2026-02")
    try {
      const [year, month] = selectedPeriod.split('-').map(Number);
      const date = new Date(year, month - 1, 1);

      const now = new Date();
      const isCurrentMonth =
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear();

      return isCurrentMonth
        ? "Ce mois"
        : date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
    } catch (e) {
      console.error("Error formatting period label:", e);
      return "Période sélectionnée";
    }
  };
  return (
    <>
      <PageHeader
        title="Suivi des Heures"
        description="Relevé mensuel - Vacataire"
      >
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => { console.log('clicked'); refresh(period) }} disabled={isLoading}>
            <RefreshCcw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} /> Actualiser
          </Button>
        </div>
      </PageHeader>

      <div className="space-y-4 p-2 md:p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Période" value="" icon={Calendar} variant="info" compact>
            <Select
              value={period}
              disabled={isLoading}
              onValueChange={(value) => setPeriod(value as typeof period)}
            >
              <SelectTrigger className="w-full mt-2 h-8 relative px-2 overflow-hidden">
                <div className="flex items-center gap-2 max-w-[calc(100%-12px)]">
                  {/* 'truncate' empêche le débordement et 'text-[13px]' ajuste finement la taille */}
                  <div className="truncate text-[13px] font-medium leading-none">
                    <SelectValue placeholder="Sélectionner" />
                  </div>
                  {isLoading && (
                    <Loader2 className="h-3 w-3 animate-spin text-muted-foreground shrink-0" />
                  )}
                </div>
              </SelectTrigger>

              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Raccourcis</SelectLabel>
                  <SelectItem value="THIS_MONTH">Ce mois</SelectItem>
                  <SelectItem value="LAST_THREE_MONTH">Les 3 derniers mois</SelectItem>
                  <SelectItem value="LAST_SIX_MONTH">Les 6 derniers mois</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </StatCard>

          <StatCard title="Total Heures" value={`${totalHours}h`} icon={Clock} variant="info" compact />

          <StatCard title="Statut" value={latestStatusCode} icon={CheckCircle2} variant="success" compact>
            <Badge value={latestStatusCode} label={latestStatusCode} size="xs" className="mt-1" />
          </StatCard>

          <StatCard title="Sessions" value={sessionCount} icon={BarChart3} variant="purple" compact />
        </div>

        <div className="p-2">
          <TeacherHoursTab
            data={currentMonthData}
            isLoading={isLoading}
            error={error}
            monthName={getPeriodLabel()}
          />
        </div>
      </div>
    </>
  );
}
