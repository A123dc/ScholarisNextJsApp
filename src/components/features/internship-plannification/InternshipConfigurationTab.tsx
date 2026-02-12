/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import Badge from '@/components/custom-ui/Badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Edit, Eye, Download, Plus, CheckCircle2, MapPin, FileText, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import ContentLayout from "@/layout/ContentLayout";
import { IAssociateLocationToInternship, IUpdateInternshipPlanning, PlannificationItem } from "@/types/plannificationInternshipAreasTypes";
import { Separator } from "@/components/ui/separator";
import { InternshipTypeOptions } from "@/constant";
import { DialogAssociateLocationModal } from "./modal/DialogAssociateLocationModal";
import { associateLocationToInternship, updateInternshipPlanning, deleteInternshipPlanning, generateInternshipFeedback } from "@/actions/plannificationInternshipAreaAction";
import { showToast } from "@/components/ui/showToast";
import { DialogVerifyLocationModal } from "./modal/DialogVerifyLocationModal";
import { DialogUpdateInternshipPlanningModal } from "./modal/DialogUpdateInternshipModal";
import { ConfirmActionDialog } from "@/components/ConfirmActionDialog";
import { useFeedbackForms } from "@/hooks/feature/feedback/useFeedbackForms";
import { DialogGenerateFeedbackModal } from "./modal/DialogGenerateFeedbackModal";


type InternshipConfigurationTabProps = {
  internships: PlannificationItem[];
  loading: boolean;
  refresh: () => void; 
};

export default function InternshipConfigurationTab({
  internships = [],
  loading,
  refresh, 
}: InternshipConfigurationTabProps) {
  const router = useRouter();
// Modals States
  const [associateDialog, setAssociateDialog] = useState(false); 
  const [selectedInternshipCode, setSelectedInternshipCode] = useState<string>("");
  const [selectedEvaluatorCode, setSelectedEvaluatorCode] = useState<string>("");
  // const [verifiedLocationCode, setVerifiedLocationCode] = useState<string | null>(null);
  const [verifyModalOpen, setVerifyModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [selectedInternship, setSelectedInternship] = useState<PlannificationItem | null>(null);
  
  // Delete States
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [internshipToDelete, setInternshipToDelete] = useState<PlannificationItem | null>(null);

  // Feedback Generation States
  const [isFeedbackLoading, setIsFeedbackLoading] = useState(false);
  const [feedbackModal, setFeedbackModal] = useState({ open: false, code: "", title: "" });
const { formsList, loading: loadingTemplates } = useFeedbackForms();
const [selectedFormCode, setSelectedFormCode] = useState<string>("");
  // 2. Update the handle function to send the form code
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
            description:"Le serveur n'a pas pu générer les formulaires."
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
    } catch (err) {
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

  const handleViewDetails = (id: string) =>
    router.push(`/dashboard/admin/internships/planning/${id}`);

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

  // const handleVerifiedSuccess = (locationCode: string) => {
  //   setVerifiedLocationCode(locationCode);
  //   showToast({
  //     variant: "success-solid",
  //     message: "Validation terminée",
  //     description: `Le terrain ${locationCode} est maintenant prêt pour l'assignation.`,
  //   });
  // };
const columns: TableColumn<PlannificationItem>[] = [
  {
    key: "internship.title",
    label: "Stage & UE",
    priority: 'medium',
    render: (_, row) => (
      <div className="flex flex-col min-w-[180px]">
        <span className="font-semibold text-gray-900 leading-none mb-1">
          {row.internship.title}
        </span>
        <span className="text-[11px] text-muted-foreground truncate">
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
        <div className="text-xs font-medium text-gray-700 leading-tight max-w-[150px]">
          {row.curriculum?.curriculum_name || "N/A"}
        </div>
        <div className="flex items-center gap-1.5">
          <Badge size="sm" variant="info" label={row.curriculum?.study_level || "N/A"}/>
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
      <div className="text-[11px] font-medium text-gray-600 whitespace-nowrap">
        <div className="flex items-center gap-1">
          <span className="text-[9px] text-gray-400 uppercase">Du</span>
          {new Date(row.internship.start_date).toLocaleDateString()}
        </div>
        <div className="flex items-center gap-1">
          <span className="text-[9px] text-gray-400 uppercase">Au</span>
          {new Date(row.internship.end_date).toLocaleDateString()}
        </div>
      </div>
    )
  },
  {
    key: "internship.is_mandatory",
    label: "Statut",
    priority: 'low',
    render: (_, row) => (
      <Badge
        size="sm"
        variant={row.internship.is_mandatory === 1 ? "danger" : "neutral"}
        label={row.internship.is_mandatory === 1 ? "Obligatoire" : "Optionnel"}
        className="text-[10px]"
      />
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
          <DropdownMenuLabel className="text-xs">Options</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => router.push(`/dashboard/admin/internship-planification/${row.internship.internship_code}`)}>
            <Eye className="mr-2 h-3.5 w-3.5" /> <span className="text-sm">Détails</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => { setSelectedInternship(row); setIsUpdateModalOpen(true); }}>
            <Edit className="mr-2 h-3.5 w-3.5" /> <span className="text-sm">Modifier</span>
          </DropdownMenuItem>
          <DropdownMenuItem 
  onClick={() => { 
    setSelectedInternshipCode(row.internship.internship_code);
    // Assuming 'row' contains the evaluator assigned during the 'Create' step
    setSelectedEvaluatorCode(row.evaluator?.user_code || ""); 
    setAssociateDialog(true); 
  }}
>
            <MapPin className="mr-2 h-3.5 w-3.5" /> <span className="text-sm">Assigner Terrain</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setFeedbackModal({ open: true, code: row.internship.internship_code, title: row.internship.title })}>
            <FileText className="mr-2 h-3.5 w-3.5 text-green-600" /> <span className="text-sm">Feedback</span>
          </DropdownMenuItem>
          <Separator className="my-1" />
          <DropdownMenuItem 
             className="text-red-600 focus:text-red-600 focus:bg-red-50"
             onClick={() => { setInternshipToDelete(row); setIsDeleteDialogOpen(true); }}
          >
            <Trash2 className="mr-2 h-3.5 w-3.5" /> <span className="text-sm">Supprimer</span>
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
        // actions={
        //   <div className="mt-4 md:mt-0">
        //     <Button
        //       size="lg"
        //       className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white"
        //       onClick={() => setVerifyModalOpen(true)} // Opens the verification modal
        //     >
        //       <CheckCircle2 className="h-4 w-4 mr-2" />
        //       Vérifier Stage
        //     </Button>
        //   </div>
        // }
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
              values: curriculumFilters,
            },
            {
              key: 'curriculum.study_level',
              values: studyLevelFilters,
            }
          ]}
        />
      </ContentLayout>

      {/* MODAL 1: VERIFICATION GATEKEEPER */}
      {/* <DialogVerifyLocationModal
        isOpen={verifyModalOpen}
        onClose={() => setVerifyModalOpen(false)}
        onVerified={handleVerifiedSuccess}
      /> */}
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