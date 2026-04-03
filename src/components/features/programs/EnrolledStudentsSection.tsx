"use client";

import { useMemo } from "react";
import { AlertCircle, CheckCircle, Download, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ContentLayout from "@/layout/ContentLayout";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import { Avatar } from "@/components/custom-ui/Avatar";
import { getStatusColor, formatDateToText } from "@/lib/utils";
import { ACTUAL_STUDENT_STATUS } from "@/constant";
import type { IGetEnrolledStudent } from "@/types/userType";

interface Props {
  students: IGetEnrolledStudent[];
  loading: boolean;
  error: string | null;
  selectedAcademicYear: string;
  onExportClick: () => void;
}

export function EnrolledStudentsSection({ students, loading, error, selectedAcademicYear, onExportClick }: Props) {
  const columns = useMemo<TableColumn<IGetEnrolledStudent>[]>(
    () => [
      {
        key: "first_name",
        label: "Étudiant",
        priority: "medium",
        render: (_, data) => (
          <div className="flex items-center gap-3">
            <Avatar
              fallback={`${data.first_name} ${data.last_name}`}
              variant="info"
              className="hidden md:flex"
            />
            <div>
              <div className="font-semibold text-gray-900">
                {data.first_name} {data.last_name}
              </div>
              <div className="text-sm text-gray-500">{data.student_number}</div>
            </div>
          </div>
        ),
      },
      {
        key: "gender",
        label: "Genre",
        priority: "medium",
        render: (value) => {
          const g = value?.toUpperCase();
          if (g === "MALE") return "Masculin";
          if (g === "FEMALE") return "Féminin";
          return value || "Non précisé";
        },
      },
      {
        key: "enrollment_date",
        label: "Date d'inscription",
        priority: "medium",
        render: (value) => formatDateToText(value),
      },
      {
        key: "status_code",
        label: "Statut",
        priority: "low",
        render: (value) => {
          const status = ACTUAL_STUDENT_STATUS.find((s) => s.code === value);
          return (
            <Badge className={getStatusColor(value)} variant="secondary">
              {status ? status.label : value}
            </Badge>
          );
        },
      },
      {
        key: "inscription_paid",
        label: "Inscription payée",
        priority: "high",
        render: (value) =>
          value ? (
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <span className="text-green-600 font-medium">Oui</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <XCircle className="w-4 h-4 text-red-600" />
              <span className="text-red-600 font-medium">Non</span>
            </div>
          ),
      },
    ],
    [],
  );

  const actions = (
    <Button variant="outline" className="w-full md:w-auto" onClick={onExportClick}>
      <Download className="h-4 w-4 mr-2" />
      Exporter
    </Button>
  );

  return (
    <ContentLayout
      title="Étudiants inscrits"
      description={`Liste des étudiants inscrits pour l'année académique ${selectedAcademicYear}`}
      actions={actions}
    >
      {error ? (
        <div className="flex items-center gap-3 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          {error}
        </div>
      ) : (
        <ResponsiveTable
          columns={columns}
          data={students}
          searchKey={["student_number", "first_name", "last_name"]}
          keyField="enrollment_code"
          locale="fr"
          isLoading={loading}
          paginate={10}
        />
      )}
    </ContentLayout>
  );
}
