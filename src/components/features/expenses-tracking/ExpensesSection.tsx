/* eslint-disable @typescript-eslint/no-unused-vars */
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
import { MoreHorizontal, Trash2, Eye, Edit, Edit2 } from "lucide-react";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import CompactContentLayout from "@/layout/CompactContentLayout";
import { IExpense, IUpdateExpense } from "@/types/expensesTrackingType";
import { DialogUpdateExpensesModal } from "./modal/DialogUpdateExpensesModal";
import { ConfirmActionDialog } from "@/components/ConfirmActionDialog";
import { useRouter } from "@bprogress/next/app"

const ExpensesMockData: IExpense[] = [
    {
        expenseCode:"0",
        title: "Frais nettoyage",
        quantity: 10,
        unit_price: "80000",
        Total: "800000",
        Payment_Method: "Mobile Money",
        Description: "Optional.",
        Date: "11/03/2026",
        status: "PENDING"
    },
    {
        expenseCode:"1",
        title: "Achat projecteur",
        quantity: 100,
        unit_price: "200000",
        Total: "20000000",
        Payment_Method: "Espèces",
        Description: "Achat d'un projecteur.",
        Date: "12/03/2026",
        status: "APPROVED"
    },
    {
        expenseCode:"2",
        title: "Achat des fornuture scholaire",
        quantity: 500,
        unit_price: "25000000",
        Total: "5000000",
        Payment_Method: "Virement",
        Description: "Achat d'un projecteur.",
        Date: "12/03/2026",
        status: "REJECTTED"
    },
     {
        expenseCode:"3",
        title: "Maintenance réseau",
        quantity: 30,
        unit_price: "1500000",
        Total: "5000000",
        Payment_Method: "Virement",
        Description: "Intervention technique sur le réseau internet",
        Date: "12/03/2026",
        status: "PENDING"
    },
    
];

export default function ExpensesSection() {
    const router = useRouter();

    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [selectedExpense, setSelectedExpense] = useState<IUpdateExpense | null>(null);

    // Delete Modal States
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [expenseToDelete, setExpenseToDelete] = useState<IExpense | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleEditClick = useCallback((expense: IExpense) => {
        setSelectedExpense(expense);
        setIsUpdateModalOpen(true);
    }, []);

    // Trigger Delete Dialog
    const handleDeleteClick = useCallback((expense: IExpense) => {
        setExpenseToDelete(expense);
        setIsDeleteDialogOpen(true);
    }, []);

    const onUpdateSave = async (data: IUpdateExpense) => {
        console.log("Updating expense:", data);
        return true;
    };

    // Confirm Delete Action
    const onConfirmDelete = async () => {
        if (!expenseToDelete) return;

        setIsDeleting(true);
        try {
            console.log("Deleting expense:", expenseToDelete.title);
            setIsDeleteDialogOpen(false);
        } catch (error) {
            console.error(error);
        } finally {
            setIsDeleting(false);
            setExpenseToDelete(null);
        }
    };

    const expenseColumns: TableColumn<IExpense>[] = useMemo(() => [
        {
            key: "title",
            label: "Libellé",
            render: (value, expense) => (
                <div className="flex flex-col">
                    <span className="font-medium text-sm">{value}</span>
                </div>
            ),
            priority: "medium"
        },
        {
            key: "quantity",
            label: "Quantité",
            render: (value, expense) => (
                <div className="flex flex-col">
                    <span className="font-medium text-sm">{value}</span>
                </div>
            ),
            priority: "medium"
        },
        {
            key: "unit_price",
            label: "Prix Unitaire",
            render: (value) => (
                <div className="flex flex-col">
                    <span className="font-medium text-sm">{value}</span>
                </div>
            ),
            priority: "medium"
        },
        {
            key: "Total",
            label: "Total",
            render: value => (
                <span className="font-medium text-sm">
                    {new Intl.NumberFormat('fr-FR').format(Number(value))} FCFA
                </span>
            ),
            priority: "medium"
        },
        {
            key: "Payment_Method",
            label: "Mode de paiement",
            render: (value) =>
                <Badge
                    size="sm"
                    value={value}
                    label={value}
                />,
            priority: "medium"
        },
        {
            key: "Date",
            label: "Date",
            priority: "medium"
        },
        {
            key: "status",
            label: "Statut",
            render: value => (
                <Badge
                    size="sm"
                    value={value}
                    label={
                        value === "APPROVED"
                            ? "Payé"
                            : value === "PENDING"
                                ? "En attente"
                                : "Non payé"
                    }
                    variant={
                        value === "APPROVED"
                            ? "success"
                            : value === "PENDING"
                                ? "neutral"
                                : "danger"
                    }
                />
            ),
            priority: "low"
        },
        {
            key: "actions",
            label: "Actions",
            render: (_, expense) => (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                       <DropdownMenuItem onClick={() => router.push(`/dashboard/expenses-tracking/${expense.expenseCode}`)}>
                            <Eye className="mr-2 h-4 w-4" /> Détails
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleEditClick(expense)}>
                            <Edit className="mr-2 h-4 w-4" /> Modifiér
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                            <Edit2 className="mr-2 h-4 w-4" /> Modifiér le statut
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => handleDeleteClick(expense)}
                        >
                            <Trash2 className="mr-2 h-4 w-4" /> Supprimer
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            ),
            priority: "high"
        },
    ], [router, handleEditClick, handleDeleteClick]);

    return (
        <>
            <CompactContentLayout
                title={`Dépenses (${ExpensesMockData.length})`}
                description="Liste de toutes les dépenses enregistrées."
            >
                <ResponsiveTable
                    columns={expenseColumns}
                    data={ExpensesMockData}
                    searchKey={["title", "category", "Description"]}
                    paginate={10}
                    isLoading={false}
                />
            </CompactContentLayout>

            {selectedExpense && (
                <DialogUpdateExpensesModal
                    open={isUpdateModalOpen}
                    onOpenChange={setIsUpdateModalOpen}
                    onUpdate={onUpdateSave}
                    defaultValues={selectedExpense}
                />
            )}

            {/* Delete Confirmation Dialog */}
            <ConfirmActionDialog
                open={isDeleteDialogOpen}
                onOpenChange={setIsDeleteDialogOpen}
                onConfirm={onConfirmDelete}
                title="Supprimer la dépense"
                description={`Êtes-vous sûr de vouloir supprimer "${expenseToDelete?.title}" ? Cette action est irréversible.`}
                variant="danger"
                confirmLabel="Supprimer"
                loading={isDeleting}
                loadingText="Suppression..."
            />
        </>
    );
}