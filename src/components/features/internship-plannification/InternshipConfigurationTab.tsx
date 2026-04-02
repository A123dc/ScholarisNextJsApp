"use client";

import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import Badge, { BadgeVariant } from '@/components/custom-ui/Badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Edit, Eye, MapPin, Trash2, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import ContentLayout from "@/layout/ContentLayout";
import { IAssociateLocationToInternship, IUpdateInternshipPlanning, PlannificationItem } from "@/types/plannificationInternshipAreasTypes";
import { Separator } from "@/components/ui/separator";
import { InternshipStatusCode, InternshipStatusCodeType, InternshipTypeOptions } from "@/constant";
import { DialogAssociateLocationModal } from "./modal/DialogAssociateLocationModal";
import { associateLocationToInternship, updateInternshipPlanning, deleteInternshipPlanning, generateInternshipFeedback } from "@/actions/plannificationInternshipAreaAction";
import { showToast } from "@/components/ui/showToast";
import { DialogUpdateInternshipPlanningModal } from "./modal/DialogUpdateInternshipModal";
import { ConfirmActionDialog } from "@/components/ConfirmActionDialog";
import { DialogGenerateFeedbackModal } from "./modal/DialogGenerateFeedbackModal";
import { translateInternshipStatus } from "@/lib/utils";


type InternshipConfigurationTabProps = {
  internships: PlannificationItem[];
  loading: boolean;
  /** Refetch en arrière-plan (liste déjà affichée) */
  isRefetching?: boolean;
  refresh: () => void | Promise<unknown>;
};

export default function InternshipConfigurationTab({
  internships = [],
  loading,
  isRefetching = false,
  refresh,
}: InternshipConfigurationTabProps) {
  const router = useRouter();
  // Modals States
  const [associateDialog, setAssociateDialog] = useState(false);
  const [selectedInternshipCode, setSelectedInternshipCode] = useState<string>("");
  const [selectedEvaluatorCode, setSelectedEvaluatorCode] = useState<string>("");
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [selectedInternship, setSelectedInternship] = useState<PlannificationItem | null>(null);

  // Delete States
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [internshipToDelete, setInternshipToDelete] = useState<PlannificationItem | null>(null);

  // Feedback Generation States
  const [isFeedbackLoading, setIsFeedbackLoading] = useState(false);
  const [feedbackModal, setFeedbackModal] = useState({ open: false, code: "", title: "" });
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    try {
      await Promise.resolve(refresh());
    } finally {
      setIsRefreshing(false);
    }
  };
  const handleGenerateFeedback = async (formCode: string) => {
    setIsFeedbackLoading(true);
    const result = await generateInternshipFeedback({
      internship_code: feedbackModal.code,
      form_code: formCode
    });

    if (result.code === "success") {
      showToast({ variant: "success-solid", message: "Génération réussie" });
      setFeedbackModal({ ...feedbackModal, open: false });
    } else {
      // Show the actual error message from the backend (the D1 error)
      showToast({
        variant: "error-solid",
        message: "Erreur de génération",
        description: "Le serveur n'a pas pu générer les formulaires."
      });
    }
    setIsFeedbackLoading(false);
  };
  const handleDeleteConfirm = async () => {
    if (!internshipToDelete) return;

    setIsDeleting(true);
    try {
      const result = await deleteInternshipPlanning(internshipToDelete.internship.internship_code);

      if (result.code === "success") {
        showToast({
          variant: "success-solid",
          message: 'Supprimé',
          description: 'Le stage a été supprimé avec succès.',
          position: 'top-center'
        });
        refresh(); // Trigger the table refresh
      } else {
        showToast({
          variant: "error-solid",
          message: 'Erreur',
          description: result.error || 'Impossible de supprimer.',
          position: 'top-center'
        });
      }
    } catch (err: unknown) {
      console.error("handleDeleteConfirm error:", err);
      showToast({
        variant: "error-solid",
        message: 'Erreur',
        description: "Une erreur inattendue est survenue",
        position: 'top-center'
      });
    } finally {
      setIsDeleting(false);
      setIsDeleteDialogOpen(false);
      setInternshipToDelete(null);
    }
  };

  const handleUpdateSubmit = async (formData: IUpdateInternshipPlanning, code: string) => {
    try {
      const result = await updateInternshipPlanning(code, formData);

      if (result.code === "success") {
        showToast({
          variant: "success-solid",
          message: 'Succès',
          description: 'Planification mise à jour avec succès.',
          position: 'top-center'
        });

        // Close modal and refresh (Note: if you have a refresh function from your parent page, call it here)
        setIsUpdateModalOpen(false);
        refresh(); // Or your custom refresh hook
      } else {
        showToast({
          variant: "error-solid",
          message: 'Erreur',
          description: result.error || 'Erreur lors de la mise à jour.',
          position: 'top-center'
        });
      }
    } catch (err) {
      console.error("handleUpdateSubmit error:", err);
      showToast({
        variant: "error-solid",
        message: 'Erreur',
        description: "Une erreur inattendue est survenue",
        position: 'top-center'
      });
    }
  };
  // 1. Safe extraction of curriculum filters
  const curriculumFilters = useMemo(() => {
    if (!internships || internships.length === 0) return [];

    const unique = Array.from(new Set(internships.map(i => i?.curriculum?.curriculum_code)));
    return unique
      .filter(Boolean) // Remove null/undefined values
      .map(code => {
        const item = internships.find(i => i.curriculum.curriculum_code === code);
        return {
          label: item?.curriculum.curriculum_name || code,
          value: code
        };
      });
  }, [internships]);

  // 2. Study Level Filter
  const studyLevelFilters = useMemo(() => {
    if (!internships || internships.length === 0) return [];

    const uniqueLevels = Array.from(new Set(internships.map(i => i?.curriculum?.study_level)));

    return uniqueLevels
      .filter(Boolean)
      .map(level => ({
        label: level, // e.g., "Licence 3"
        value: level  // The actual value to filter by
      }));
  }, [internships]);

  const handleAssociateLocation = async (data: IAssociateLocationToInternship) => {
    const result = await associateLocationToInternship(data);
    if (result.code === "success") {
      showToast({
        variant: "success-solid",
        message: 'Succès',
        description: 'Le terrain a été associé au stage.',
        position: 'top-center'
      });

      setAssociateDialog(false);

      refresh()
      return true;
    }
    return false;
  };

  // const mandatoryStatusVariants: Record<number, BadgeVariant> = {
  //   1: "success", // Maps to 'Planifié'
  //   0: "warning", // Maps to 'Terminé'
  // };

  
    const statusVariants: Record<string, "success" | "warning" | "info" | "neutral"> = {
      [InternshipStatusCode.PLANNED]: "warning",           // Blue
      [InternshipStatusCode.FEBACK_GENERATED]: "neutral", // Orange/Yellow
      [InternshipStatusCode.DONE]: "success",            // Green
    };

  const columns: TableColumn<PlannificationItem>[] = [
    {
      key: "internship.title",
      label: "Stage & UE",
      priority: 'medium',
      render: (_, row) => (
        <div className="flex flex-col">
          <span className="leading-relaxed font-medium mb-1 ">
            {row.internship.title}
          </span>

          <span className="truncate text-sm">
            {row.ue?.course_unit_name || "UE non définie"}
          </span>
        </div>
      ),
    },
    {
      key: "curriculum.curriculum_name",
      label: "Formation",
      priority: 'medium',
      render: (_, row) => (
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5">
            <Badge size="sm" variant="purple" label={InternshipTypeOptions.find(opt => opt.value === row.internship.internship_type_code)?.label || row.internship.internship_type_code} />
          </div>
        </div>
      )
    },
    {
      key: "internship.start_date",
      label: "Période",
      priority: 'medium',
      render: (_, row) => (
        <div className="whitespace-nowrap">
          <div className="flex items-center gap-1">
            <span className=" text-slate-600">Du</span>
            {new Date(row.internship.start_date).toLocaleDateString()}
          </div>
          <div className="flex items-center gap-1">
            <span className=" text-slate-600">Au</span>
            {new Date(row.internship.end_date).toLocaleDateString()}
          </div>
        </div>
      )
    },
    // {
    //   key: "internship.is_mandatory",
    //   label: "Statut",
    //   priority: 'low',
    //   render: (_, row) => {
    //     const isMandatory = row.internship.is_mandatory;

    //     return (
    //       <Badge
    //         size="xs"
    //         // If 1 -> Planifié, If 0 -> Terminé
    //         label={isMandatory === 1 ? "Planifié" : "Terminé"}
    //         value={isMandatory.toString()}
    //         variant={mandatoryStatusVariants[isMandatory] || "neutral"}
    //       />
    //     );
    //   }
    // },
    {
      key: "internship.status_code",
      label: "Statut",
      priority: "low",
      render: (_, row) => (
        row?.internship ? (
          <Badge
            size="xs"
            label={translateInternshipStatus(row.internship.status_code)}
            value={row.internship.status_code}
            variant={statusVariants[row.internship.status_code] || "neutral"}
          />
        ) : (
          <div className="text-slate-400 italic text-xs">N/A</div>
        )
      )
    },
    {
      key: "actions",
      label: "Actions",
      priority: 'high',
      render: (_, row) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-7 w-7 p-0 hover:bg-gray-100">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-[180px]">
            <DropdownMenuLabel className="">Options</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => router.push(`/dashboard/admin/internship-planification/${row.internship.internship_code}`)}>
              <Eye className="mr-2 h-3.5 w-3.5" /> <span>Détails</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => { setSelectedInternship(row); setIsUpdateModalOpen(true); }}>
              <Edit className="mr-2 h-3.5 w-3.5" /> <span>Modifier</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                setSelectedInternshipCode(row.internship.internship_code);
                // Assuming 'row' contains the evaluator assigned during the 'Create' step
                setSelectedEvaluatorCode(row.internship.evaluator_code || "");
                setAssociateDialog(true);
              }}
            >
              <MapPin className="mr-2 h-3.5 w-3.5" /> <span className="">Assigner Terrain</span>
            </DropdownMenuItem>
            {/* <DropdownMenuItem onClick={() => setFeedbackModal({ open: true, code: row.internship.internship_code, title: row.internship.title })}>
              <FileText className="mr-2 h-3.5 w-3.5 text-green-600" /> <span className="">Feedback</span>
            </DropdownMenuItem> */}
            <Separator className="my-1" />
            <DropdownMenuItem
              className="text-red-600 focus:text-red-600 focus:bg-red-50"
              onClick={() => { setInternshipToDelete(row); setIsDeleteDialogOpen(true); }}
            >
              <Trash2 className="mr-2 h-3.5 w-3.5" /> <span className="">Supprimer</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    }
  ];

  return (
    <>
      <ContentLayout
        title="Planification des Stages"
        description="Gérez les modèles et les périodes de stages académiques"
        actions={(
          <Button
            variant="outline"
            onClick={handleRefresh}
            disabled={loading || isRefreshing || isRefetching}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing || isRefetching ? "animate-spin" : ""}`} /> Rafraîchir
          </Button>
        )}
      >
        <ResponsiveTable<PlannificationItem>
          columns={columns}
          data={internships}
          searchKey={[
            "internship.title",
            "ue.course_unit_name",
            "curriculum.curriculum_name",
            "internship.internship_code"
          ]}
          paginate={10}
          isLoading={loading}
          filters={[
            {
              key: 'curriculum.curriculum_code',
              label: "Curriculum",
              values: curriculumFilters,
            },
            {
              key: 'curriculum.study_level',
              label: "Niveau d'études",
              values: studyLevelFilters,
            },
            {
              key: "internship.is_mandatory",
              label: "Statut",
              values: [
                { label: "En cours", value: "1" },
                { label: "Passés", value: "0" },
              ],
            },
          ]}
        />
      </ContentLayout>

      {/* MODAL 1: VERIFICATION GATEKEEPER */}
      {/* MODAL 2: ASSOCIATION (Only works if MODAL 1 finished) */}
      <DialogAssociateLocationModal
        isOpen={associateDialog}
        onClose={() => setAssociateDialog(false)}
        onSave={handleAssociateLocation}
        internshipCode={selectedInternshipCode}
        // You can even pass the verifiedLocationCode here to auto-fill the form!
        defaultEvaluatorCode={selectedEvaluatorCode}
      />
      <DialogUpdateInternshipPlanningModal
        isOpen={isUpdateModalOpen}
        onClose={() => {
          setIsUpdateModalOpen(false);
          setSelectedInternship(null);
        }}
        internshipData={selectedInternship}
        onUpdate={handleUpdateSubmit}
      />
      <ConfirmActionDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={handleDeleteConfirm}
        title="Supprimer la planification"
        description={`Êtes-vous sûr de vouloir supprimer "${internshipToDelete?.internship.title}" ? Cette action est irréversible.`}
        variant="danger"
        confirmLabel="Supprimer"
        loading={isDeleting}
        loadingText="Suppression..."
      />
      {/* Replace the old feedback ConfirmActionDialog with this: */}
      <DialogGenerateFeedbackModal
        isOpen={feedbackModal.open}
        onClose={() => setFeedbackModal({ ...feedbackModal, open: false })}
        onConfirm={handleGenerateFeedback}
        internshipTitle={feedbackModal.title}
        loading={isFeedbackLoading}
      />
    </>
  );
}