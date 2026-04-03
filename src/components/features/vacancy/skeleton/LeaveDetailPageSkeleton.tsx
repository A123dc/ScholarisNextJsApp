"use client";

import { Skeleton } from "@/components/ui/skeleton";
import ContentLayout from "@/layout/ContentLayout";

export function LeaveDetailPageSkeleton() {
  return (
    <div className="p-6">
      <div className="space-y-6">
        {/* Détails de la demande skeleton */}
        <ContentLayout
          title="Détails de la demande"
          description="Demandeur et informations du congé"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex flex-wrap gap-x-2 gap-y-0.5 text-sm">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-4" />
                  <Skeleton className="h-4 flex-1 min-w-[120px]" />
                </div>
              ))}
            </div>
            <div className="space-y-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="flex flex-wrap gap-x-2 gap-y-0.5 text-sm">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-4" />
                  <Skeleton className="h-4 flex-1 min-w-[120px]" />
                </div>
              ))}
            </div>
          </div>
        </ContentLayout>

        {/* Conversation skeleton */}
        <ContentLayout
          title="Conversation"
          description="Messages et échanges concernant cette demande"
        >
          <div className="space-y-4">
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
              <div className="flex justify-start items-start gap-3">
                <Skeleton className="w-6 h-6 rounded-full flex-shrink-0" />
                <div className="max-w-[70%] rounded-2xl px-3 py-2">
                  <Skeleton className="h-3 w-20 mb-2" />
                  <Skeleton className="h-4 w-full mb-1" />
                  <Skeleton className="h-4 w-4/5" />
                  <Skeleton className="h-3 w-12 mt-2" />
                </div>
              </div>
              <div className="flex justify-end items-start gap-3">
                <div className="max-w-[70%] rounded-2xl px-3 py-2">
                  <Skeleton className="h-4 w-full mb-1" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-12 mt-2 ml-auto" />
                </div>
              </div>
            </div>
            <div className="flex items-end gap-1 rounded-2xl p-1 border">
              <Skeleton className="h-9 w-9 rounded flex-shrink-0" />
              <Skeleton className="h-10 flex-1 rounded-xl" />
              <Skeleton className="h-9 w-9 rounded-full flex-shrink-0" />
            </div>
          </div>
        </ContentLayout>
      </div>
    </div>
  );
}
