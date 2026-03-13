"use client";

import React from "react";
import {
  Wallet,
  CalendarClock,
  User,
  RefreshCw,
  Clock,
  Bell,
  ShieldCheck,
  CreditCard
} from "lucide-react";
import { useStudentGlobalData } from "@/hooks/feature/dashboard/useDashboardData";
import { IStudentDashboardBody } from "@/types/dashboardType";
import { Button } from "@/components/ui/button";
import ContentLayout from "@/layout/ContentLayout";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import Badge from "@/components/custom-ui/Badge";

const StudentAuditDashboard = () => {
  const { data, loading, error, refresh } = useStudentGlobalData();

  const columns: TableColumn<IStudentDashboardBody>[] = [
    {
      key: "student_name",
      label: "Étudiant",
      priority: 'medium',
      render: (value, row) => (
        <div className="flex flex-col">
          <span className="font-medium text-sm">{value}</span>
          <span className="text-xs text-slate-600 font-mono">{row.student_user_code}</span>
        </div>
      )
    },
    {
      key: "financial",
      label: "Situation Financière",
      priority: 'medium',
      render: (financial) => {
        const status = financial?.totalBalance > 0 ? "UNPAID" : "PAID";
        return (
          <Badge
            value={status}
            // label={`${(financial?.totalBalance ?? 0).toLocaleString()} FCFA`} 
            description={status} 
            size="sm"
          />
        );
      }
    },
    {
      key: "attendance",
      label: "Assiduité",
      priority: 'medium',
      render: (attendance) => {
        const status = attendance?.absencePercentage > 15 ? "OVERDUE" : "ACTIVE";
        return (
          <Badge
            value={status} 
            // label={`${attendance?.totalAbsenceHours ?? 0}h`} 
            description={status} 
            size="sm"
          />
        );
      }
    },
    {
      key: "notifications",
      label: "Alertes",
      priority: 'low',
      render: (notifications) => (
        <Badge
          variant={notifications?.length > 0 ? "purple" : "neutral"}
          label={notifications?.length ?? 0}
          description="Notification(s)"
          size="xs"
          icon={Bell}
        />
      )
    }
  ];

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-center">
        <p className="text-red-600 mb-4 font-medium">{error}</p>
        <Button onClick={refresh} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" /> Réessayer
        </Button>
      </div>
    );
  }

  return (
    <ContentLayout
      title="Audit Étudiant"
      description="Récapitulatif complet des données académiques et financières"
      actions={
        <Button onClick={refresh} variant="ghost" size="sm" disabled={loading}>
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </Button>
      }
    >
      <div className="mt-6 bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <ResponsiveTable
          columns={columns}
          data={data ? [data] : []}
          isLoading={loading}
          keyField="student_user_code"
        />
      </div>
    </ContentLayout>
  );
};

export default StudentAuditDashboard;