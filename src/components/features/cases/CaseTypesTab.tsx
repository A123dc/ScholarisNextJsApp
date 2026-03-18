"use client";

import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Grid3x3, List} from "lucide-react";
import ContentLayout from "@/layout/ContentLayout";
import { CasesTypeGridCardsBody } from "./CasesTypeGridCardsBody";
import { CaseTypesTableView } from "./CaseTypesTableView";
import { useListCasesTypeData } from "@/hooks/feature/cases/useCasesData"; 
import { ICaseType } from "@/types/caseType";

interface CaseTypesTabProps {
  data: ICaseType[];
  isLoading: boolean;
  onRefresh: () => Promise<void>;
}

export default function CaseTypesTab({ data, isLoading, onRefresh }: CaseTypesTabProps) {
  const [viewMode, setViewMode] = useState<"grid" | "table">("table");
 
  // Sécurité : on s'assure que 'data' est traité comme un tableau
  const caseTypesList = Array.isArray(data) ? data : [];



  return (
    <>
      <div className="p-2">
        <ContentLayout
          title="Liste des Configurations"
          description="Gérez les types de dossiers disponibles dans le système"
          actions={
            <div className="flex items-center gap-2 border rounded-lg p-1.5 bg-white dark:bg-slate-950">
              <Button
                variant={viewMode === "grid" ? "info" : "ghost"}
                onClick={() => setViewMode("grid")}
              >
                <Grid3x3 className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === "table" ? "info" : "ghost"}
                onClick={() => setViewMode("table")}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          }
        >
          {viewMode === "grid" ? (
            <CasesTypeGridCardsBody
              data={caseTypesList}
              isLoading={isLoading}
              onRefresh={onRefresh}
            />
          ) : (
            <CaseTypesTableView
              data={caseTypesList}
              isLoading={isLoading}
              onRefresh={onRefresh}
            />
          )}
        </ContentLayout>

      </div>
    </>
  );
}