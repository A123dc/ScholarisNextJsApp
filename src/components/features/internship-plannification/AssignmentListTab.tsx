"use client";

import React from "react";
import { FileText, Filter, LayoutList, Search, GraduationCap, ClipboardCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TabsContent } from "@/components/ui/tabs";
import { ResponsiveTable } from "@/components/tables/ResponsiveTable";
import ContentLayout from "@/layout/ContentLayout";

interface AssignmentListTabProps {
  listFilterLevel: string;
  setListFilterLevel: (value: string) => void;
  listFilterSpecialty: string;
  setListFilterSpecialty: (value: string) => void;
  listFilterStatus: string;
  setListFilterStatus: (value: string) => void;
  filteredAssignments: any[];
  assignmentColumns: any[];
  LEVELS: string[];
  SPECIALTIES: string[];
}

export const AssignmentListTab = ({
  listFilterLevel,
  setListFilterLevel,
  listFilterSpecialty,
  setListFilterSpecialty,
  listFilterStatus,
  setListFilterStatus,
  filteredAssignments,
  assignmentColumns,
  LEVELS,
  SPECIALTIES,
}: AssignmentListTabProps) => {
  return (
    <TabsContent value="list" className="mt-0 space-y-6 outline-none">
      
      {/* SECTION 1: Filters styled like your Absence Dashboard */}
      <ContentLayout
        title="Filtres de recherche"
        icon={<Filter className="h-6 w-6 text-blue-600" />}
        description="Affinez la liste des affectations en filtrant par niveau, spécialité et statut."
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Filter Niveau */}
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-1">
               <GraduationCap className="w-4 h-4" />
               Niveau Académique
            </div>
            <Select value={listFilterLevel} onValueChange={setListFilterLevel}>
              <SelectTrigger className="w-full h-10 bg-background border shadow-sm">
                <SelectValue placeholder="Sélectionner un niveau" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Tous">Tous les niveaux</SelectItem>
                {LEVELS.map((level) => (
                  <SelectItem key={level} value={level}>{level}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Filter Spécialité */}
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-1">
               <LayoutList className="w-4 h-4" />
               Spécialité / Service
            </div>
            <Select value={listFilterSpecialty} onValueChange={setListFilterSpecialty}>
              <SelectTrigger className="w-full h-10 bg-background border shadow-sm">
                <SelectValue placeholder="Toutes les spécialités" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Tous">Toutes spécialités</SelectItem>
                {SPECIALTIES.map((spec) => (
                  <SelectItem key={spec} value={spec}>{spec}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Filter Statut */}
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-1">
               <ClipboardCheck className="w-4 h-4" />
               Statut de l'affectation
            </div>
            <Select value={listFilterStatus} onValueChange={setListFilterStatus}>
              <SelectTrigger className="w-full h-10 bg-background border shadow-sm">
                <SelectValue placeholder="État du dossier" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Tous">Tous les statuts</SelectItem>
                <SelectItem value="planned">Planifié</SelectItem>
                <SelectItem value="ongoing">En cours</SelectItem>
                <SelectItem value="completed">Terminé</SelectItem>
                <SelectItem value="validated">Validé</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </ContentLayout>

      {/* SECTION 2: Results List */}
      <ContentLayout
        title="Liste des Affectations"
        description={`${filteredAssignments.length} affectation(s) trouvée(s)`}
        icon={<FileText className="w-6 h-6 text-blue-600" />}
      >
        <div className="mt-4">
          {filteredAssignments.length === 0 ? (
            <div className="border-2 border-dashed rounded-xl bg-gray-50/50">
              <div className="flex flex-col items-center justify-center p-10 text-center space-y-4">
                <div className="rounded-full bg-background p-5 border shadow-sm">
                  <Search className="h-10 w-10 text-muted-foreground" />
                </div>
                <div className="max-w-md">
                  <h3 className="text-lg font-semibold text-card-foreground">
                    Aucune donnée trouvée
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Essayez de modifier vos filtres pour obtenir des résultats.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="border rounded-lg overflow-hidden shadow-sm">
              <ResponsiveTable
                columns={assignmentColumns}
                data={filteredAssignments}
                searchKey={["studentName", "siteName", "internshipType"]}
                paginate={10}
                locale="fr"
                keyField="id"
              />
            </div>
          )}
        </div>
      </ContentLayout>
    </TabsContent>
  );
};