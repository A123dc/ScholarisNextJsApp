"use client";

import React, { useState } from "react";
import { Mail, ClipboardCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/custom-ui/Avatar";
import Badge from "@/components/custom-ui/Badge";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import { IPlacementForEvaluation } from "@/types/plannificationInternshipAreasTypes";
import type { UIStudentFeedbackForm } from "@/types/feedbackTypes";
import { DialogTeacherPlacementEvaluation } from "./DialogTeacherPlacementEvaluation";

interface PlacementEvaluationListSectionProps {
    placements: IPlacementForEvaluation[];
    isLoading: boolean;
    feedbackForm: UIStudentFeedbackForm | null;
    formLoading?: boolean;
    maxGrade: number;
    onSuccess?: () => void;
}

export const PlacementEvaluationListSection: React.FC<PlacementEvaluationListSectionProps> = ({
    placements,
    isLoading,
    feedbackForm,
    formLoading = false,
    maxGrade,
    onSuccess,
}) => {
    const [evaluationDialogOpen, setEvaluationDialogOpen] = useState(false);
    const [selectedPlacement, setSelectedPlacement] = useState<IPlacementForEvaluation | null>(null);

    const translatePlacementStatus = (status?: string) => {
        switch (status) {
            case "PLANNED":
                return "Planifié";
            case "DONE":
                return "Terminé";
            default:
                return status ?? "N/A";
        }
    };

    const handleEvaluateClick = (placement: IPlacementForEvaluation) => {
        setSelectedPlacement(placement);
        setEvaluationDialogOpen(true);
    };

    const handleEvaluationClose = (open: boolean) => {
        setEvaluationDialogOpen(open);
        if (!open) setSelectedPlacement(null);
    };
    const columns: TableColumn<IPlacementForEvaluation>[] = [
        {
            key: "student",
            label: "Étudiant",
            priority: "medium",
            render: (_, row) => (
                <div className="flex flex-row gap-2 items-center">
                    <Avatar
                        variant="info"
                        fallback={`${row.student_first_name} ${row.student_last_name}`}
                        className="hidden md:flex"
                        size="sm"
                    />
                    <div>
                        <span className="font-semibold uppercase text-sm">
                            {row.student_first_name} {row.student_last_name}
                        </span>
                        {row.student_number && (
                            <div className="text-xs text-slate-500">{row.student_number}</div>
                        )}
                    </div>
                </div>
            ),
        },
        {
            key: "student_email",
            label: "Email",
            priority: "medium",
            render: (_, row) => (
                <div className="flex items-center gap-1.5 text-sm">
                    <Mail size={12} className="shrink-0" />
                    <span>{row.student_email}</span>
                </div>
            ),
        },
        {
            key: "placement_start_date",
            label: "Période",
            priority: "low",
            render: (_, row) => (
                <span className="text-sm">
                    {new Date(row.placement_start_date).toLocaleDateString("fr-FR")} –{" "}
                    {new Date(row.placement_end_date).toLocaleDateString("fr-FR")}
                </span>
            ),
        },
        {
            key: "response_status",
            label: "Statut réponse",
            priority: "low",
            render: (_, row) => (
                row.response_status ?
                <Badge
                    size="xs"
                    label={translatePlacementStatus(row.placement_status)}
                    value={row.response_status}
                    variant={row.placement_status === "PLANNED" ? "purple" : "success"}
                /> :
                <div>NA</div>
            ),
        },
        {
            key: "action",
            label: "Action",
            priority: "medium",
            render: (_, row) => (
                <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5"
                    onClick={() => handleEvaluateClick(row)}
                    disabled={row.placement_status !== "PLANNED"}
                >
                    <ClipboardCheck size={14} />
                    Évaluer
                </Button>
            ),
        },
    ];

    return (
        <>
            <ResponsiveTable<IPlacementForEvaluation>
                columns={columns}
                data={placements}
                isLoading={isLoading}
                searchKey={["student_first_name", "student_last_name", "student_email", "student_number"]}
                paginate={10}
                locale="fr"
                keyField="placement_code"
            />
            <DialogTeacherPlacementEvaluation
                open={evaluationDialogOpen}
                onOpenChange={handleEvaluationClose}
                maxGrade={maxGrade}
                placement={selectedPlacement}
                feedbackForm={feedbackForm}
                formLoading={formLoading}
                onSuccess={onSuccess}
            />
        </>
    );
};
