"use client";

import React, { useState } from 'react';
import { AlertCircle, GraduationCap } from 'lucide-react';
import ContentLayout from '@/layout/ContentLayout'; 
import { TeacherTimesheet } from '@/types/teacherTimesheetTypes';
import TeacherHoursCards from './TeacherHoursCards';
import TeacherHoursCardsSkeleton from './TeacherHoursCardsSkeleton'; // Import the skeleton

interface TeacherHoursTabProps {
  data: TeacherTimesheet[];
  isLoading: boolean;
  error: string | null;
  monthName: string;
}

export default function TeacherHoursTab({ data, isLoading, error, monthName }: TeacherHoursTabProps) {
  const [expandedWeeks, setExpandedWeeks] = useState<Set<string>>(new Set());

  const toggleWeek = (code: string) => {
    const newExpanded = new Set(expandedWeeks);
    if (newExpanded.has(code)) {
      newExpanded.delete(code);
    } else {
      newExpanded.add(code);
    }
    setExpandedWeeks(newExpanded);
  };

  // Keep the Error state as is, or move it inside ContentLayout if you prefer
  if (error) {
    return (
      <div className="p-10 text-center bg-red-50 rounded-xl border border-red-100">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-bold text-red-800">Erreur de chargement</h3>
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <ContentLayout 
      title="Détails Hebdomadaires" 
      description={isLoading ? "Chargement en cours..." : `Relevé pour ${monthName || 'le mois sélectionné'}`}
    >
      {/* 1. Show Skeletons if loading */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <TeacherHoursCardsSkeleton key={n} />
          ))}
        </div>
      ) : 
      /* 2. Show Empty State if not loading and no data */
      (!data || data.length === 0) ? (
        <div className="text-center p-16 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
          <GraduationCap className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-600">Aucune session trouvée</h3>
          <p className="text-sm text-slate-400 max-w-xs mx-auto mt-1">
            Il n&apos;y a pas encore d&apos;interventions enregistrées pour cette période.
          </p>
        </div>
      ) : (
        /* 3. Show Actual Data */
        <div className="space-y-4">
          {data.map((week) => (
            <TeacherHoursCards 
              key={week.timesheet_code} 
              week={week} 
              isExpanded={expandedWeeks.has(week.timesheet_code)}
              onToggle={toggleWeek}
            />
          ))}
        </div>
      )}
    </ContentLayout>
  );
}