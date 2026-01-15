import React from "react";
import { FileText } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TabsContent } from "@/components/ui/tabs";
import { ResponsiveTable } from "@/components/tables/ResponsiveTable";

interface AssignmentListTabProps {
  // Filtres
  listFilterLevel: string;
  setListFilterLevel: (value: string) => void;
  listFilterSpecialty: string;
  setListFilterSpecialty: (value: string) => void;
  listFilterStatus: string;
  setListFilterStatus: (value: string) => void;
  
  // Données et Config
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
    <TabsContent value="list" className="mt-6 space-y-4">
      {/* Barre de Filtres */}
      <Card className="shadow-md border-gray-200 dark:border-gray-700">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Filtre Niveau */}
            <Select value={listFilterLevel} onValueChange={setListFilterLevel}>
              <SelectTrigger>
                <SelectValue placeholder="Niveau" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Tous">Tous les niveaux</SelectItem>
                {LEVELS.map((level) => (
                  <SelectItem key={level} value={level}>
                    {level}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Filtre Spécialité */}
            <Select value={listFilterSpecialty} onValueChange={setListFilterSpecialty}>
              <SelectTrigger>
                <SelectValue placeholder="Spécialité" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Tous">Toutes spécialités</SelectItem>
                {SPECIALTIES.map((spec) => (
                  <SelectItem key={spec} value={spec}>
                    {spec}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Filtre Statut */}
            <Select value={listFilterStatus} onValueChange={setListFilterStatus}>
              <SelectTrigger>
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Tous">Tous statuts</SelectItem>
                <SelectItem value="planned">Planifié</SelectItem>
                <SelectItem value="ongoing">En cours</SelectItem>
                <SelectItem value="completed">Terminé</SelectItem>
                <SelectItem value="validated">Validé</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Table des résultats */}
      <Card className="shadow-xl border-gray-200 dark:border-gray-700">
        <CardHeader className="border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-blue-50/30 dark:from-gray-900 dark:to-blue-900/10">
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" />
            Liste Complète des Affectations
          </CardTitle>
          <CardDescription>
            {filteredAssignments.length} résultat(s)
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <ResponsiveTable
            columns={assignmentColumns}
            data={filteredAssignments}
            searchKey={["studentName", "siteName", "internshipType"]}
            paginate={10}
            locale="fr"
            keyField="id"
          />
        </CardContent>
      </Card>
    </TabsContent>
  );
};