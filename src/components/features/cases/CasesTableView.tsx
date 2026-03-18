"use client";

import React, { useState, useMemo } from "react";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import { Button } from "@/components/ui/button";
import Badge from "@/components/custom-ui/Badge";
import {
    MoreHorizontal, Edit,
    CheckCircle2, Clock,
    Calendar, Eye, Trash2,
    User, Mail, RefreshCw, Filter
} from "lucide-react";
// Import Select components for the filter UI
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IGetCases, IUpdateCase } from "@/types/caseType";
import { useRouter } from "@bprogress/next/app";
import { showToast } from '@/components/ui/showToast';
import { updateCase, deleteCases } from "@/actions/casesAction";
import { DialogUpdateCaseModal } from "./modal/DialogUpdateCaseModal";
import { useListCasesData } from "@/hooks/feature/cases/useCasesData";
import { ConfirmActionDialog } from "@/components/ConfirmActionDialog";
import ContentLayout from "@/layout/ContentLayout";

interface CasesTableViewProps {
    data: IGetCases[];
    isLoading?: boolean;
    onRefresh: () => void;
}

export function CasesTableView({
    data,
    isLoading = false,
    onRefresh,
}: CasesTableViewProps) {
    const router = useRouter();

    // --- Modal State ---
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedCase, setSelectedCase] = useState<IGetCases | null>(null);
    const [isUpdating, setIsUpdating] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [categoryFilter, setCategoryFilter] = useState<string>("all");

    const { dataCases, loadingCases, refreshCases } = useListCasesData();

    // --- Filtering Logic ---
    const filteredData = useMemo(() => {
        if (categoryFilter === "all") return data;
        return data.filter((item) => item.case_type_title === categoryFilter);
    }, [data, categoryFilter]);

    // Get unique categories for the filter dropdown
    const uniqueCategories = useMemo(() => {
        const categories = data.map(item => item.case_type_title).filter(Boolean);
        return Array.from(new Set(categories));
    }, [data]);

    const handleEditClick = (row: IGetCases) => {
        setSelectedCase(row);
        setIsEditModalOpen(true);
    };

    const handleDeleteClick = (row: IGetCases) => {
        setSelectedCase(row);
        setIsDeleteModalOpen(true);
    };

    const handleSaveUpdate = async (formData: IUpdateCase) => {
        if (!selectedCase) return false;

        setIsUpdating(true);
        try {
            const result = await updateCase(selectedCase.case_code, formData);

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

    const handleConfirmDelete = async () => {
        if (!selectedCase) return;

        setIsDeleting(true);
        try {
            const result = await deleteCases(selectedCase.case_code);

            if (result.code === "success") {
                showToast({
                    variant: 'success-solid',
                    message: "Dossier supprimé",
                    description: "Le dossier a été supprimé avec succès.",
                    position: 'top-center'
                });
                setIsDeleteModalOpen(false);
                onRefresh(); // Refresh your table data
                router.refresh();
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

    const tableColumns: TableColumn<IGetCases>[] = [
        {
            key: "full_name",
            label: "Expéditeur",
            priority: "medium",
            render: (_, row: IGetCases) => (
                <div className="flex flex-col gap-0.5">
                    <div className="font-medium flex items-center gap-2">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        {row.full_name}
                    </div>
                    <div className="text-xs flex items-center gap-1 text-slate-600">
                        <Mail className="w-3 h-3" />
                        {row.email}
                    </div>
                </div>
            ),
        },
        {
            key: "subject",
            label: "Sujet & Message",
            priority: "medium",
            render: (_, row: IGetCases) => (
                <div className="flex flex-col gap-1 max-w-[250px]">
                    <span className="font-medium truncate">{row.subject}</span>
                    <p className="text-xs text-slate-600 line-clamp-1">
                        "{row.message}"
                    </p>
                </div>
            ),
        },
        {
            key: "case_type_title",
            label: "Catégorie",
            priority: "medium",
            render: (_, row: IGetCases) => {
                return (
                    <Badge
                        size="sm"
                        variant="neutral"
                        value={row.case_type_code}
                        label={row.case_type_title}
                    />
                );
            },
        },
        {
            key: "status_code",
            label: "Statut",
            priority: "low",
            render: (_, row: IGetCases) => {
                const isPending = row.status_code === "PENDING";
                return (
                    <Badge
                        size="sm"
                        variant={isPending ? "warning" : "success"}
                        label={isPending ? "En attente" : row.status_code}
                        icon={isPending ? Clock : CheckCircle2}
                    />
                );
            },
        },
        {
            key: "created_at",
            label: "Reçu le",
            priority: "medium",
            render: (_, row: IGetCases) => {
                const date = new Date(row.created_at);

                return (
                    <div className="flex items-center gap-1 text-sm">
                        <Calendar className="w-3 h-3" />
                        {date.toLocaleDateString("fr-FR")} à{" "}
                        {date.toLocaleTimeString("fr-FR", {
                            hour: "2-digit",
                            minute: "2-digit",
                        })}
                    </div>
                );
            }
        },
        {
            key: "actions",
            label: "Actions",
            priority: "high",
            render: (_, row: IGetCases) => (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            className="h-8 w-8 p-0 hover:bg-slate-100"
                        >
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuItem onClick={() => router.push(`/dashboard/admin/cases/${row.case_code}`)}>
                            <Eye className="mr-2 h-4 w-4" /> Détail
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleEditClick(row)}>
                            <Edit className="mr-2 h-4 w-4" /> Modifier
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            onClick={() => handleDeleteClick(row)}
                            className="text-red-600 focus:text-red-600 focus:bg-red-50"
                        >
                            <Trash2 className="mr-2 h-4 w-4" /> Supprimer
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            ),
        },
    ];

    return (
        <ContentLayout
            title="Messages"
            description="Consultez les Messages envoyés via la page Contact"
           actions={
                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-2 bg-white border rounded-lg px-2 h-9">
                        <Filter className="w-4 h-4 text-slate-400" />
                        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                            <SelectTrigger className="border-none focus:ring-0 w-[180px] h-8 shadow-none">
                                <SelectValue placeholder="Filtrer par catégorie" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Toutes les catégories</SelectItem>
                                {uniqueCategories.map((cat) => (
                                    <SelectItem key={cat} value={cat}>
                                        {cat}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <Button onClick={refreshCases} variant="outline" size="sm" disabled={loadingCases}>
                        <RefreshCw className={`w-4 h-4 mr-2 ${loadingCases ? 'animate-spin' : ''}`} />Actualiser
                    </Button>
                </div>
            }
        >
            <ResponsiveTable
                columns={tableColumns}
                data={filteredData}
                searchKey={["full_name", "email", "subject", "message"]}
                paginate={10}
                isLoading={isLoading}
                locale="fr"
                keyField="case_code"
            />

            <DialogUpdateCaseModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                initialData={selectedCase}
                onSave={handleSaveUpdate}
                isUpdating={isUpdating}
            />

            <ConfirmActionDialog
                open={isDeleteModalOpen}
                onOpenChange={setIsDeleteModalOpen}
                onConfirm={handleConfirmDelete}
                variant="danger"
                title="Supprimer le dossier"
                description={`Êtes-vous sûr de vouloir supprimer le dossier de "${selectedCase?.full_name}" ? Cette action est irréversible.`}
                confirmLabel="Supprimer"
                cancelLabel="Annuler"
                loading={isDeleting}
                loadingText="Suppression..."
            />
        </ContentLayout>
    );
}