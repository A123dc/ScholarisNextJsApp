'use client';

import React, { useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import PageHeader from '@/layout/PageHeader';
import Badge from "@/components/custom-ui/Badge";
import CompactContentLayout from '@/layout/CompactContentLayout';
import InfoCard from '@/layout/InfoCard';
import { Button } from "@/components/ui/button";
import { Edit, Trash2 } from "lucide-react";
import { IExpense, IUpdateExpense } from "@/types/expensesTrackingType";
import { DialogUpdateExpensesModal } from '@/components/features/expenses-tracking/modal/DialogUpdateExpensesModal';
import { ConfirmActionDialog } from "@/components/ConfirmActionDialog";

const ExpensesMockData: IExpense[] = [
    {
        expenseCode: "0",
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
        expenseCode: "1",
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
        expenseCode: "2",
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
        expenseCode: "5",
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

const ExpenseDetailPage = () => {
    const params = useParams();
    const router = useRouter();
    const expenseId = params.expensesId as string;

    // Modal States
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    // Finding mock data strictly by expenseCode
    const expense = useMemo(() => {
        return ExpensesMockData.find(e => e.expenseCode === expenseId) || ExpensesMockData[0];
    }, [expenseId]);

    const onUpdateSave = async (data: IUpdateExpense) => {
        console.log("Updating from detail page:", data);
        // Add your API call here
        return true;
    };

    const onConfirmDelete = async () => {
        setIsDeleting(true);
        try {
            console.log("Deleting:", expense.title);
            // After delete, redirect back to list
            router.push('/dashboard/admin/expenses-tracking');
        } finally {
            setIsDeleting(false);
            setIsDeleteDialogOpen(false);
        }
    };

    const getStatusVariant = (status: string) => {
        switch (status) {
            case "APPROVED": return "success";
            case "PENDING": return "neutral";
            case "REJECTTED": return "danger";
            default: return "neutral";
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case "APPROVED": return "Payé";
            case "PENDING": return "En attente";
            case "REJECTTED": return "Non payé";
            default: return status;
        }
    };

    return (
        <>
            <PageHeader
                title={
                    <span className="block truncate" title={expense.title}>
                        {expense.title}
                    </span>
                }
                backLabel='Retour'
                backUrl='/dashboard/admin/expenses-tracking'
                status={
                    <Badge
                        size='sm'
                        value={expense.status}
                        label={getStatusLabel(expense.status)}
                        variant={getStatusVariant(expense.status)}
                    />
                }
                description={`Visualisation détaillée de la dépense`}
            >
                <div className="flex items-center gap-2">
                    <Button
                        variant="info"
                        size="sm"
                        onClick={() => setIsUpdateModalOpen(true)}
                        className="hidden sm:flex"
                    >
                        <Edit className="mr-2 h-4 w-4" /> Modifier
                    </Button>
                    <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => setIsDeleteDialogOpen(true)}
                    >
                        <Trash2 className="mr-2 h-4 w-4" /> Supprimer
                    </Button>
                </div>

            </PageHeader>
            <div className="p-2">
                <div className="p-2 md:p-4 grid grid-cols-1 xl:grid-cols-2 gap-6">
                    {/* Financial Summary */}
                    <CompactContentLayout
                        title="Détails Financiers"
                        cardClassName="shadow-sm border-slate-200"
                    >
                        <div className="space-y-3">
                            <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                                <span className="text-slate-500">Montant Total :</span>
                                <span className="font-semibold text-slate-900">
                                    {new Intl.NumberFormat('fr-FR').format(Number(expense.Total))} FCFA
                                </span>
                            </div>
                            <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                                <span className="text-slate-500">Quantité :</span>
                                <span className="text-sm font-medium text-slate-700">{expense.quantity}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-slate-500">Prix Unitaire :</span>
                                <span className="text-sm font-medium text-slate-700">
                                    {new Intl.NumberFormat('fr-FR').format(Number(expense.unit_price))} FCFA
                                </span>
                            </div>
                        </div>
                    </CompactContentLayout>

                    {/* Transaction Details */}
                    <CompactContentLayout
                        title="Transaction et Date"
                        cardClassName="shadow-sm border-slate-200"
                    >
                        <div className="space-y-4">
                            <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                                <span className="text-slate-500">Date de l&apos;opération :</span>
                                <span className="text-sm font-medium text-slate-700">{expense.Date}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-slate-500">Mode de paiement :</span>
                                <Badge
                                    size="sm"
                                    value={expense.Payment_Method}
                                    label={expense.Payment_Method}
                                />
                            </div>
                        </div>
                    </CompactContentLayout>

                    <div className="xl:col-span-2">
                        <CompactContentLayout
                            title="Notes et Description"
                            cardClassName="shadow-sm border-slate-200"
                        >
                            <InfoCard
                                title="Description détaillée"
                                value={expense.Description || "Aucune description fournie."}
                                variant="info"
                                compact
                                quote={!!expense.Description}
                            />
                        </CompactContentLayout>
                    </div>
                </div>
            </div>

            {/* Modals */}
            <DialogUpdateExpensesModal
                open={isUpdateModalOpen}
                onOpenChange={setIsUpdateModalOpen}
                onUpdate={onUpdateSave}
                // Cast to the specific interface, not 'any'
                defaultValues={expense as IUpdateExpense}
            />

            <ConfirmActionDialog
                open={isDeleteDialogOpen}
                onOpenChange={setIsDeleteDialogOpen}
                onConfirm={onConfirmDelete}
                title="Supprimer la dépense"
                description={`Êtes-vous sûr de vouloir supprimer "${expense?.title}" ?`}
                variant="danger"
                confirmLabel="Supprimer"
                loading={isDeleting}
            />
        </>
    );
};

export default ExpenseDetailPage;