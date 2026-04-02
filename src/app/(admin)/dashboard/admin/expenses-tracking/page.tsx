"use client"

import { Plus } from "lucide-react"
import PageHeader from "@/layout/PageHeader"
import { Tabs, TabsContent } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import ExpensesSection from "@/components/features/expenses-tracking/ExpensesSection"
import StatCard from "@/components/cards/StatCard";
import { useState, useMemo } from "react"
import { DialogCreateExpensesModal } from "@/components/features/expenses-tracking/modal/DialogCreateExpensesModal"
import { showToast } from "@/components/ui/showToast";
import { handleCreateExpenses } from "@/actions/expensesTrackingAction"
import { IExpenseTransaction } from "@/types/expensesTrackingType"
import { useExpensesList } from "@/hooks/feature/expenses-tracking/useAdminExpensesData";

export default function ExpenseManagementPage() {
    // 1. Initialize the hook in the parent page (pattern from your example)
    const { expenses, isLoading, refresh } = useExpensesList("EXPENSE");
    const [isOpenModal, setIsOpenModal] = useState(false);

    // 2. Derive stats directly from the hook data
    const stats = useMemo(() => ({
        total: expenses.length,
        pending: expenses.filter(e => e.status_code === "PENDING").length,
        approved: expenses.filter(e => e.status_code === "COMPLETED" || e.status_code === "APPROVED").length,
        rejected: expenses.filter(e => e.status_code === "REJECTED").length,
        paid: expenses.filter(e => e.status_code === "PAID").length,
    }), [expenses]);

    const handleSaveExpenses = async (expensesData: IExpenseTransaction): Promise<boolean> => {
        const result = await handleCreateExpenses(expensesData);
    
        if (result.code === "success") {
            showToast({
                variant: "success-solid",
                message: 'Succès',
                description: 'Dépense créée avec succès.',
                position: 'top-center',
            });
            refresh();
            return true;
        } else {
            showToast({
                variant: "error-solid",
                message: 'Erreur',
                description: result.error || 'Une erreur est survenue.',
                position: 'top-center',
            });
            return false;
        }
    };

    return (
        <>
            <PageHeader
                title="Gestion des dépenses"
                description="Suivi et gestion des dépenses liées aux activités académiques et administratives."
            >
                <div className="flex flex-col sm:flex-row gap-2 space-x-2 w-full">
                    <Button variant={"info"} onClick={() => setIsOpenModal(true)}>
                        <Plus /> Nouvelle dépense
                    </Button>
                </div>
            </PageHeader>

            <div className="space-y-4 p-4 md:p-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {/* <StatCard title="Total dépenses" value={stats.total} variant="info" compact /> */}
                    <StatCard title="Payé" value={stats.paid} variant="info" compact />
                    <StatCard title="En attente" value={stats.pending} variant="neutral" compact />
                    <StatCard title="Approuvées" value={stats.approved} variant="success" compact />
                    <StatCard title="Rejetées" value={stats.rejected} variant="danger" compact />
                </div>

                <Tabs defaultValue="dépenses">
                    <TabsContent value="dépenses" className="space-y-4">
                        <div className="space-y-4 p-2 -ml-3">
                            <ExpensesSection 
                                expenses={expenses} 
                                isLoading={isLoading} 
                                refresh={refresh} 
                            />
                        </div>
                    </TabsContent>
                </Tabs>
            </div>

            <DialogCreateExpensesModal
                open={isOpenModal}
                onOpenChange={setIsOpenModal}
                onSave={handleSaveExpenses}
            />
        </>
    )
}