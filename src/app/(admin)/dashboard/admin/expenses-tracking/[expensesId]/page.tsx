'use client';

import React, { useMemo } from 'react';
import { useParams } from 'next/navigation';
import PageHeader from '@/layout/PageHeader';
import Badge from "@/components/custom-ui/Badge";
import CompactContentLayout from '@/layout/CompactContentLayout';
import InfoCard from '@/layout/InfoCard';
import { IExpense } from "@/types/expensesTrackingType";

const ExpensesMockData: IExpense[] = [
    {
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

    const expenseCode = params.expensesId as string;

    // Finding mock data based on index or title
    const expense = useMemo(() => {
        const index = parseInt(expenseCode);
        return isNaN(index)
            ? ExpensesMockData.find(e => e.title.includes(expenseCode)) || ExpensesMockData[0]
            : ExpensesMockData[index] || ExpensesMockData[0];
    }, [expenseCode]);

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
                backUrl='/dashboard/expenses-tracking'
                status={
                    <Badge
                        size='sm'
                        value={expense.status}
                        label={getStatusLabel(expense.status)}
                        variant={getStatusVariant(expense.status)}
                    />
                }
                description={`Visualisation détaillée de la dépense`}
            />

            <div className="p-2">
                <div className="p-2 md:p-4 grid grid-cols-1 xl:grid-cols-2 gap-6">

                    {/* Financial Summary */}
                    <CompactContentLayout
                        title="Détails Financiers"
                        cardClassName="shadow-sm border-slate-200"
                    >
                        <div className="space-y-3">
                            <div className="flex justify-between items-center border-b border-slate-50">
                                <span>Montant Total :</span>
                                <span className=" font-semibold text-slate-900">
                                    {new Intl.NumberFormat('fr-FR').format(Number(expense.Total))} FCFA
                                </span>
                            </div>
                            <div className="flex justify-between items-center border-b border-slate-50">
                                <span>Quantité :</span>
                                <span className="text-sm font-medium text-slate-700">{expense.quantity}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span>Prix Unitaire :</span>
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
                            <div className="flex justify-between items-center border-b border-slate-50">
                                <span>Date de l'opération :</span>
                                <span className="text-sm font-medium text-slate-700">{expense.Date}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span>Mode de paiement :</span>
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

                </div >
            </div >
        </>
    );
};

export default ExpenseDetailPage;