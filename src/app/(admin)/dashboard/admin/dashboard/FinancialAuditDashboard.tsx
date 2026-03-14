"use client";

import React from "react";
import {  
  TrendingUp, 
  Users, 
  AlertCircle, 
  Banknote, 
  Calendar,
  ArrowUpRight,
  RefreshCw
} from "lucide-react";
import { useFinancialGlobalData } from "@/hooks/feature/dashboard/useDashboardData";
import { Button } from "@/components/ui/button";
import ContentLayout from "@/layout/ContentLayout";
import CompactContentLayout from "@/layout/CompactContentLayout";

const FinancialAuditDashboard = () => {
  const { data, loading, error, refresh } = useFinancialGlobalData();

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-center">
        <p className="text-red-600 mb-4">{error}</p>
        <Button onClick={refresh} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" /> Réessayer
        </Button>
      </div>
    );
  }

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const FinancialRow = ({ icon, label, value, loading }: any) => (
  <div className="flex items-center justify-between border-b border-dashed border-slate-200 pb-3 last:border-0 last:pb-0">
    <div className="flex items-center gap-3">
      <div className="p-1.5 bg-slate-50 rounded-md">
        {icon}
      </div>
      <span className="text-sm font-medium text-slate-600">{label}</span>
    </div>
    {loading ? (
      <div className="h-4 w-20 bg-slate-100 animate-pulse rounded" />
    ) : (
      <span className="text-sm font-bold text-slate-900">{value}</span>
    )}
  </div>
);

  return (
    <ContentLayout
      title="Audit Financier"
      description="Suivi des recouvrements, encaissements et dettes étudiantes"
      actions={
        <Button onClick={refresh} variant="ghost" size="sm" disabled={loading}>
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </Button>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-4">
        
        {/* Recouvrement et Flux */}
        <div className="lg:col-span-5 space-y-6">
          <CompactContentLayout
            title="Encaissements"
            description="Suivi des collectes par période"
          >
            <div className="flex flex-col space-y-4 p-1">
              <FinancialRow 
                icon={<Calendar className="w-4 h-4 text-blue-500" />}
                label="Aujourd'hui"
                value={`${data?.collections.today.toLocaleString() || 0} FCFA`}
                loading={loading}
              />
              <FinancialRow 
                icon={<TrendingUp className="w-4 h-4 text-indigo-500" />}
                label="Cette Semaine"
                value={`${data?.collections.thisWeek.toLocaleString() || 0} FCFA`}
                loading={loading}
              />
              <FinancialRow 
                icon={<ArrowUpRight className="w-4 h-4 text-green-500" />}
                label="Ce Mois"
                value={`${data?.collections.thisMonth.toLocaleString() || 0} FCFA`}
                loading={loading}
              />
              <FinancialRow 
                icon={<Banknote className="w-4 h-4 text-orange-500" />}
                label="Virements en attente"
                value={data?.pendingBankTransfers || 0}
                loading={loading}
              />
            </div>
          </CompactContentLayout>

          <CompactContentLayout
            title="État des Impayés"
            icon={<AlertCircle className="w-4 h-4 text-red-500" />}
          >
            <div className="p-2 bg-red-50 rounded-lg border border-red-100">
               <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-red-700">Total Impayés</span>
                  <span className="text-lg font-bold text-red-700">
                    {data ? `${data.unpaidAmount.toLocaleString()} FCFA` : "0 FCFA"}
                  </span>
               </div>
            </div>
          </CompactContentLayout>
        </div>

        {/*  Top Débiteurs */}
        <div className="lg:col-span-7">
          <CompactContentLayout
            title="Top 10 des Débiteurs"
            icon={<Users className="w-4 h-4 text-slate-500" />}
            description="Étudiants ayant les dettes les plus élevées"
          >
            <div className="space-y-1">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <div key={i} className="h-10 w-full bg-slate-50 animate-pulse rounded-md mb-2" />
                ))
              ) : (
                <div className="overflow-hidden rounded-md border border-slate-100">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-slate-600">
                      <tr>
                        <th className="text-left p-3 font-semibold">Étudiant</th>
                        <th className="text-right p-3 font-semibold">Dette (FCFA)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data?.topDebtors.map((debtor, idx) => (
                        <tr key={idx} className="hover:bg-slate-50 transition-colors">
                          <td className="p-3 text-slate-700 uppercase text-[12px] font-medium">
                            {debtor.student_name}
                          </td>
                          <td className="p-3 text-right font-bold text-red-600">
                            {debtor.debt.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                      {data?.topDebtors.length === 0 && (
                        <tr>
                          <td colSpan={2} className="p-8 text-center text-slate-400">
                            Aucun débiteur trouvé
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </CompactContentLayout>
        </div>
      </div>
    </ContentLayout>
  );
};

export default FinancialAuditDashboard;