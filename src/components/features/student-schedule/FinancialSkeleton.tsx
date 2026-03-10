"use client";

import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import CompactContentLayout from '@/layout/CompactContentLayout';
import { Wallet, ListChecks, History } from 'lucide-react';

export const FinancialSkeleton = () => {
  return (
    <div className="space-y-6 animate-pulse">
      {/* 1. TOP SUMMARY SKELETON */}
      <CompactContentLayout
        title="Résumé Financier"
        icon={<Wallet size={18} className="text-muted-foreground/50" />}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 border rounded-xl p-4 bg-slate-50/50">
              <Skeleton className="h-4 w-24 mb-3" />
              <Skeleton className="h-8 w-32" />
            </div>
          ))}
        </div>
      </CompactContentLayout>

      {/* 2. DEBTS LIST SKELETON */}
      <CompactContentLayout
        title="Détails des Échéances"
        icon={<ListChecks size={18} className="text-muted-foreground/50" />}
      >
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="p-3 border rounded-lg bg-white space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-10 w-10 rounded" />
                  <Skeleton className="h-5 w-40" />
                </div>
                <div className="flex gap-4">
                  <div className="space-y-2">
                    <Skeleton className="h-3 w-16 ml-auto" />
                    <Skeleton className="h-5 w-24" />
                  </div>
                  <Skeleton className="h-6 w-20 rounded-full" />
                </div>
              </div>
              <div className="pt-2 border-t flex justify-between">
                <Skeleton className="h-3 w-32" />
                <Skeleton className="h-3 w-28" />
              </div>
            </div>
          ))}
        </div>
      </CompactContentLayout>

      {/* 3. PAYMENTS HISTORY SKELETON */}
      <CompactContentLayout
        title="Historique des Paiements"
        icon={<History size={18} className="text-muted-foreground/50" />}
      >
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 border rounded-xl p-4 bg-white flex justify-between items-center">
              <div className="space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-24" />
              </div>
              <div className="text-right space-y-2">
                <Skeleton className="h-5 w-20 ml-auto" />
                <Skeleton className="h-6 w-24 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </CompactContentLayout>
    </div>
  );
};

export default FinancialSkeleton;