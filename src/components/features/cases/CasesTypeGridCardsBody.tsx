"use client";

import React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ICaseType } from "@/types/caseType";
import { CaseTypeCard } from "./CaseTypeCard";

interface CasesTypeGridCardsBodyProps {
  data: ICaseType[];
  isLoading?: boolean;
  // onEdit?: (item: ICaseType) => void;
  // onDelete?: (item: ICaseType) => void;
  onRefresh: () => Promise<void>;
}

export function CasesTypeGridCardsBody({
  data,
  isLoading = false,
  // onEdit,
  // onDelete,
  onRefresh,
}: CasesTypeGridCardsBodyProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="shadow-md border-slate-200 animate-pulse h-[260px]">
              <CardHeader className="space-y-3">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/4" />
              </CardHeader>
              <CardContent className="space-y-4">
                <Skeleton className="h-20 w-full rounded-lg" />
                <div className="flex justify-between mt-auto">
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-3 w-20" />
                </div>
              </CardContent>
            </Card>
          ))
        ) : data.length > 0 ? (
          data.map((item) => (
            <CaseTypeCard
              key={item.case_type_code}
              item={item}
              // onEditClick={onEdit}
              // onDeleteClick={onDelete}
               onRefresh={onRefresh}
            />
          ))
        ) : (
          <div className="col-span-full py-20 text-center border-2 border-dashed border-slate-200 rounded-xl text-slate-400">
            Aucun type de cas trouvé.
          </div>
        )}
      </div>
    </div>
  );
}