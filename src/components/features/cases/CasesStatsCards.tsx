"use client";

import React, { useMemo } from 'react';
import { Activity, CheckCircle2, Clock, FileText, MessageSquare } from "lucide-react";
import StatCard from '@/components/cards/StatCard';
import { useListCasesData, useListCasesTypeData } from '@/hooks/feature/cases/useCasesData';
import { IGetCases, ICaseType } from '@/types/caseType';

interface CasesStatsCardsProps {
  casesList: IGetCases[];
  caseTypesList: ICaseType[]; // Replace 'any' with your actual type
}

export const CasesStatsCards: React.FC<CasesStatsCardsProps> = ({ 
  casesList, 
  caseTypesList 
}) => {

  const stats = useMemo(() => {
    return {
      total: caseTypesList.length,
      active: caseTypesList.filter((item) => Number(item.is_active) === 1).length,
      inactive: caseTypesList.filter((item) => Number(item.is_active) === 0).length,
    };
  }, [caseTypesList]);

  const statsCases = useMemo(() => {
    return {
      // Stats pour les Types
      totalTypes: caseTypesList.length,

      // Stats pour les Messages (Cases)
      totalMessages: casesList.length,
      pendingMessages: casesList.filter(c => c.status_code === "PENDING").length,
      closedMessages: casesList.filter(c => c.status_code === "CLOSED").length,
    };
  }, [caseTypesList, casesList]);


  return (
    <>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <StatCard 
          title="Total Types" 
          value={stats.total} 
          icon={FileText} 
          variant="info" 
          compact 
        />
        <StatCard
          title="Total Messages"
          value={statsCases.totalMessages}
          icon={MessageSquare}
          variant="purple"
          compact
        />
        <StatCard
          title="Messages En attente"
          value={statsCases.pendingMessages}
          icon={Clock}
          variant="warning"
          compact
        />
        <StatCard
          title="Messages Traités"
          value={statsCases.closedMessages}
          icon={CheckCircle2}
          variant="success"
          compact
        />
      </div>

      {/* <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatCard title="Total Types" value={stats.total} icon={FileText} variant="info" compact />
        <StatCard title="Actifs" value={stats.active} icon={CheckCircle2} variant="success" compact />
        <StatCard title="Inactifs" value={stats.inactive} icon={Activity} variant="warning" compact />
      </div> */}
    </>
  );
};

