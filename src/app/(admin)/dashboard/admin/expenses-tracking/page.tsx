"use client"

import { Plus } from "lucide-react"
import PageHeader from "@/layout/PageHeader"
import { Tabs, TabsContent } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import ExpensesSection from "@/components/features/expenses-tracking/ExpensesSection"
import StatCard from "@/components/cards/StatCard";
import { useState } from "react"
import { DialogCreateExpensesModal } from "@/components/features/expenses-tracking/modal/DialogCreateExpensesModal"
import { showToast } from "@/components/ui/showToast";
import { handleCreateExpenses } from "@/actions/expensesTrackingAction"
import { ICreateExpense } from "@/types/expensesTrackingType"

export default function ExpenseManagementPage() {

    const[isOpenModal, setIsOpenModal] = useState(false);

    const handleSaveExpenses = async (expenses: ICreateExpense): Promise<boolean> => {
        const result = await handleCreateExpenses(expenses);
    
        if (result.code === "success") {
          showToast({
            variant: "success-solid",
            message: 'Utilisateur créé',
            description: 'Dépenses créé avec succès.',
            position: 'top-center',
          });
          return true;
        } else {
          showToast({
            variant: "error-solid",
            message: 'Erreur',
            description: result.error || 'Une erreur est survenue lors de la création de la Dépenses.',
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
            <Button
            variant={"info"}
            onClick={() => setIsOpenModal(true)}
            >
            <Plus/> Nouvelle dépense
            </Button>
       </div>
    </PageHeader>

       <div className="space-y-4 p-2 md:p-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard 
            title="Total dépenses" 
            value={4}
            variant="info" 
            compact 
          />
          <StatCard 
            title="Dépenses En attente" 
            value={2}
            variant="neutral" 
            compact 
          />
          <StatCard 
            title="Dépenses Approver" 
            value={1}
            variant="success" 
            compact 
          />

          <StatCard 
            title="Dépenses Rejetter" 
            value={1}
            variant="danger" 
            compact 
          />
        </div>

        <Tabs defaultValue="dépenses" className="">
            <TabsContent value="dépenses" className="space-y-4">
                <div className="space-y-4 p-2 -ml-3">
                    <ExpensesSection/>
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