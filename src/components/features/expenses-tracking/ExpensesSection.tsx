'use client';

import React, { useCallback, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import Badge from '@/components/custom-ui/Badge';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Trash2, Eye, Edit, Settings2 } from "lucide-react";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import CompactContentLayout from "@/layout/CompactContentLayout";
import { IExpense, IUpdateExpense, IUpdateStatus } from "@/types/expensesTrackingType";
import { DialogUpdateExpensesModal } from "./modal/DialogUpdateExpensesModal";
import { ConfirmActionDialog } from "@/components/ConfirmActionDialog";
import { useRouter } from "@bprogress/next/app";
import { handleDeleteExpense, handleUpdateExpense, handleUpdateExpenseStatus } from "@/actions/expensesTrackingAction";
import { showToast } from "@/components/ui/showToast";
import { DialogUpdateStatusModal } from "./modal/DialogUpdateStatusModal";
import { EXPENSES_STATUS } from "@/constant";

interface ExpensesSectionProps {
    expenses: IExpense[];
    isLoading: boolean;
    refresh: () => void;
}
export default function ExpensesSection({ expenses, isLoading, refresh }: ExpensesSectionProps) {
    const router = useRouter();

    // States for Update and Delete
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
    const [selectedExpense, setSelectedExpense] = useState<IExpense | null>(null);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [expenseToDelete, setExpenseToDelete] = useState<IExpense | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const handleEditClick = (expense: IExpense) => {
        setSelectedExpense(expense);
        setIsUpdateModalOpen(true);
    }, []);

    const handleDeleteClick = (expense: IExpense) => {
        setExpenseToDelete(expense);
        setIsDeleteDialogOpen(true);
    }, []);

    const handleStatusClick = (expense: IExpense) => {
        setSelectedExpense(expense);
        setIsStatusModalOpen(true);
    };

    const handleUpdateSave = async (data: IUpdateExpense) => {

        if (!selectedExpense?.transaction_code)
            return false;

        try {
            const result = await handleUpdateExpense(
                selectedExpense.transaction_code,
                data
            );

            if (result.code === "success") {
                showToast({
                    variant: "success-solid",
                    message: 'Succès',
                    description: 'Dépense mise à jour avec succès',
                    position: 'top-center',
                });
                refresh();
                return true; // Closes the modal
            } else {
                showToast({
                    variant: "error-solid",
                    message: 'Erreur',
                    description: 'Une erreur est survenue lors de la mise à jour.',
                    position: 'top-center',
                });
                return false; // Keeps modal open so user doesn't lose data
            }
        } catch (error) {
            console.error("Update failed:", error);
            showToast({
                variant: "error-solid",
                message: 'Erreur',
                description: 'Erreur de connexion au serveur',
                position: 'top-center',
            });
            return false;
        }
    };

    const handleStatusUpdateSave = async (data: IUpdateStatus) => {
        if (!selectedExpense?.transaction_code) return false;
        try {
            const result = await handleUpdateExpenseStatus(selectedExpense.transaction_code, data);
            if (result.code === "success") {
                showToast({
                    variant: "success-solid",
                    message: 'Succès',
                    description: 'Statut mis à jour avec succès',
                    position: 'top-center',
                });
                refresh();
                return true;
            } else {
                showToast({
                    variant: "error-solid",
                    message: 'Erreur',
                    description: result.error || 'Erreur lors du changement de statut',
                    position: 'top-center',
                });
                return false;
            }
        } catch (error) {
            console.error("Status update failed:", error);
            return false;
        }
    };

    const onConfirmDelete = async () => {
        if (!expenseToDelete?.transaction_code) return;

        setIsDeleting(true);
        try {
            const result = await handleDeleteExpense(expenseToDelete.transaction_code);

            if (result.code === "success") {
                showToast({
                    variant: "success-solid",
                    message: 'Succès',
                    description: 'La dépense a été supprimée avec succès.',
                    position: 'top-center',
                });
                setIsDeleteDialogOpen(false);
                refresh();
            } else {
                showToast({
                    variant: "error-solid",
                    message: 'Erreur',
                    description: result.error || 'Impossible de supprimer cette dépense.',
                    position: 'top-center',
                });
            }
        } catch (error) {
            console.error("Delete operation failed:", error);
            showToast({
                variant: "error-solid",
                message: 'Erreur technique',
                description: 'Une erreur inattendue est survenue.',
                position: 'top-center',
            });
        } finally {
            setIsDeleting(false);
            setExpenseToDelete(null);
        }
    };

    const getVariant = (code: string) => {
        switch (code) {
            case "PAID":
                return "info";
            case "APPROVED":
                return "success";
            case "PENDING":
                return "neutral";
            case "REJECTED":
                return "danger";
            default:
                return "neutral";
        }
    };

    const expenseColumns: TableColumn<IExpense>[] = useMemo(() => [
        {
            key: "transaction_label",
            label: "Libellé",
            render: (value) => <span>{value}</span>,
            priority: "medium"
        },
        {
            key: "quantity",
            label: "Qté",
            render: (value) => <span>{value}</span>,
            priority: "medium"
        },
        {
            key: "amount",
            label: "Prix Unitaire",
            render: (value) => (
                <span>
                    {new Intl.NumberFormat('fr-FR').format(Number(value))}
                </span>
            ),
            priority: "medium"
        },
        {
            key: "total",
            label: "Total",
            render: (value) => (
                <span>
                    {new Intl.NumberFormat('fr-FR').format(Number(value))} XAF
                </span>
            ),
            priority: "medium"
        },
        {
            key: "payment_method",
            label: "Paiement",
            render: (value) => <Badge size="sm" value={value} label={value} variant="neutral" />,
            priority: "medium"
        },
        {
            key: "transaction_date",
            label: "Date",
            render: (value) => <span>{value}</span>,
            priority: "medium"
        },
        {
            key: "status_code",
            label: "Statut",
            render: (value) => {
                const status = EXPENSES_STATUS.find((s) => s.code === value);
                return (
                    <Badge
                        size="sm"
                        value={value}
                        label={status?.label || (value === "PENDING" ? "En attente" : value)}
                        variant={getVariant(value)}
                    />
                );
            },
            priority: "low"
        },
        {
            key: "actions",
            label: "Actions",
            render: (_, expense) => {
                const isPaid = expense.status_code === "PAID";

                return (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>

                            <DropdownMenuItem onClick={() => handleEditClick(expense)}>
                                <Edit className="mr-2 h-4 w-4" /> Modifier
                            </DropdownMenuItem>
                            {!isPaid && (
                                <DropdownMenuItem onClick={() => handleStatusClick(expense)}>
                                    <Settings2 className="mr-2 h-4 w-4" /> Changer Statut
                                </DropdownMenuItem>
                            )}

                            <DropdownMenuSeparator />

                            <DropdownMenuItem
                                className="text-destructive"
                                onClick={() => handleDeleteClick(expense)}
                            >
                                <Trash2 className="mr-2 h-4 w-4" /> Supprimer
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                );
            },
            priority: "high"
        },
    ], [router]);

    return (
        <>
            <CompactContentLayout
                title={`Dépenses (${expenses.length})`}
                description="Liste synchronisée avec le serveur financier."
            >
                <ResponsiveTable
                    columns={expenseColumns}
                    data={expenses} // Real data from hook
                    searchKey={["transaction_label", "description", "payment_method"]}
                    paginate={10}
                    isLoading={isLoading} // Real loading state
                />
            </CompactContentLayout>

            {selectedExpense && (
                <DialogUpdateExpensesModal
                    open={isUpdateModalOpen}
                    onOpenChange={setIsUpdateModalOpen}
                    onUpdate={handleUpdateSave}
                    defaultValues={selectedExpense}
                />
            )}

            {selectedExpense && (
                <DialogUpdateStatusModal
                    open={isStatusModalOpen}
                    onOpenChange={setIsStatusModalOpen}
                    onUpdateStatus={handleStatusUpdateSave}
                    currentStatus={selectedExpense.status_code}
                    transactionLabel={selectedExpense.transaction_label}
                />
            )}

            <ConfirmActionDialog
                open={isDeleteDialogOpen}
                onOpenChange={setIsDeleteDialogOpen}
                onConfirm={onConfirmDelete}
                title="Supprimer la dépense"
                description={`Voulez-vous supprimer "${expenseToDelete?.transaction_label}" ?`}
                variant="danger"
                confirmLabel="Supprimer"
                loading={isDeleting}
            />
        </>
    );
}