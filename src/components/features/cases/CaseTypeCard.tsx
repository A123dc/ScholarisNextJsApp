"use client";

import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Edit, Trash2, Calendar, FileText, Activity, Eye, CheckCircle2, XCircle } from "lucide-react";
import {
    DropdownMenu, DropdownMenuContent, DropdownMenuItem,
    DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { ICaseType, IUpdateCaseType } from "@/types/caseType";
import Badge from "@/components/custom-ui/Badge";
import InfoCard from "@/layout/InfoCard";
import { deleteCaseType, updateCaseType } from "@/actions/casesAction";
import { showToast } from "@/components/ui/showToast";
import { ConfirmActionDialog } from "@/components/ConfirmActionDialog";
import { DialogUpdateCaseTypeModal } from "./modal/DialogUpdateCaseTypeModal";

interface CaseTypeCardProps {
    item: ICaseType;
    onEditClick?: (item: ICaseType) => void;
    onDeleteClick?: (item: ICaseType) => void;
    onRefresh: () => Promise<void>;
}

export function CaseTypeCard({ item, onEditClick, onDeleteClick, onRefresh }: CaseTypeCardProps) {
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [selectedCaseType, setSelectedCase] = useState<ICaseType | null>(null);

    const handleDeleteClick = (row: ICaseType) => {
        setSelectedCase(row);
        setIsDeleteModalOpen(true);
    };

    const handleEditClick = (row: ICaseType) => {
        setSelectedCase(row);
        setIsEditModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!selectedCaseType) return;

        setIsDeleting(true);
        try {
            const result = await deleteCaseType(selectedCaseType.case_type_code);

            if (result.code === "success") {
                showToast({
                    variant: 'success-solid',
                    message: "Dossier supprimé",
                    description: "Le dossier a été supprimé avec succès.",
                    position: 'top-center'
                });
                setIsDeleteModalOpen(false);
                onRefresh(); // Refresh your table data
            } else {
                showToast({
                    variant: 'error-solid',
                    message: "Erreur",
                    description: result.error || "Impossible de supprimer le dossier.",
                    position: 'top-center'
                });
            }
        } catch (error) {
            showToast({
                variant: 'error-solid',
                message: "Erreur",
                description: "Une erreur inattendue est survenue.",
                position: 'top-center'
            });
        } finally {
            setIsDeleting(false);
        }
    };

    const handleSaveUpdate = async (formData: IUpdateCaseType) => {
        if (!selectedCaseType) return false;

        setIsUpdating(true);
        try {
            const result = await updateCaseType(selectedCaseType.case_type_code, formData);

            if (result.code === "success") {
                showToast({
                    variant: 'success-solid',
                    message: "Dossier mis à jour avec succès",
                    description: "Dossier mis à jour avec succès",
                    position: 'top-center'
                });
                onRefresh();
                return true;
            } else {
                showToast({
                    variant: 'error-solid',
                    message: "Erreur lors de l'envoi",
                    description: result.error || "Erreur lors de la mise à jour",
                    position: 'top-center'
                });
                return false;
            }
        } catch (error) {
            showToast({
                variant: 'error-solid',
                message: "Erreur lors de l'envoi",
                description: "Une erreur inattendue est survenue",
                position: 'top-center'
            });
            return false;
        } finally {
            setIsUpdating(false);
        }
    };
    const isActive = Number(item.is_active) === 1;



    return (
        <>
            <Card className="shadow-md border-slate-200 dark:border-slate-800 hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden h-full">
                <CardHeader className="space-y-4 flex-shrink-0">
                    <div className="flex items-start justify-between gap-x-3 w-full overflow-hidden">
                        <div className="flex-1 min-w-0 overflow-hidden">
                            <CardTitle className="text-base font-semibold dark:text-indigo-400 group-hover:text-indigo-600 transition-colors">
                                <span
                                    className="block truncate w-full"
                                    title={item.title}
                                >
                                    {item.title}
                                </span>
                            </CardTitle>

                            <div className="mt-1 flex items-center">
                                <span className="text-xs text-slate-600 truncate block">
                                    #{item.case_type_code}
                                </span>
                            </div>
                        </div>

                        <div className="shrink-0 pt-0.5">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0 hover:bg-slate-100 dark:hover:bg-slate-800">
                                        <MoreHorizontal className="h-4 w-4" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-48">
                                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                    <DropdownMenuItem onClick={() => handleEditClick(item)}>
                                        <Edit className="mr-2 h-4 w-4" /> Modifier
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                        onClick={() => handleDeleteClick(item)}
                                        className="text-red-600 focus:text-red-600 focus:bg-red-50"
                                    >
                                        <Trash2 className="mr-2 h-4 w-4" /> Supprimer
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>

                    <div>
                        <Badge
                            variant={isActive ? "success" : "danger"}
                            label={isActive ? "Actif" : "Inactif"}
                            icon={isActive ? CheckCircle2 : XCircle}
                            size="sm"
                        />
                    </div>
                </CardHeader>

                <CardContent className="pt-0 flex-1 flex flex-col space-y-3">
                    <div className="flex-1">
                        <InfoCard
                            title="Description"
                            value={
                                <span className=" truncate line-clamp-2 w-full" title={item.description}>
                                    {item.description || "Aucune description fournie."}
                                </span>
                            }
                            icon={FileText}
                            variant="purple"
                            compact={true}
                        />
                    </div>


                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                        <div className="flex items-center justify-between text-xs text-slate-600">
                            <div className="flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5" />
                                <span>{new Date(item.created_at).toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <Activity className="w-3.5 h-3.5" />
                                <span>{new Date(item.updated_at).toLocaleDateString()}</span>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <DialogUpdateCaseTypeModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                onSave={handleSaveUpdate}
                initialData={selectedCaseType}
                isUpdating={isUpdating}
            />

            <ConfirmActionDialog
                open={isDeleteModalOpen}
                onOpenChange={setIsDeleteModalOpen}
                onConfirm={handleConfirmDelete}
                variant="danger"
                title="Supprimer le dossier"
                description={`Êtes-vous sûr de vouloir supprimer le dossier de "${selectedCaseType?.title}" ? Cette action est irréversible.`}
                confirmLabel="Supprimer"
                cancelLabel="Annuler"
                loading={isDeleting}
                loadingText="Suppression..."
            />
        </>
    );
}