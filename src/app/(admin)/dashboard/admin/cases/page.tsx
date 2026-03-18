'use client'
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/no-unescaped-entities */
import { useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { showToast } from "@/components/ui/showToast";
import PageHeader from "@/layout/PageHeader";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CasesStatsCards } from "@/components/features/cases/CasesStatsCards";
import CaseTypesTab from "@/components/features/cases/CaseTypesTab";
import { DialogCreateCaseTypeModal } from "@/components/features/cases/modal/DialogCreateCaseTypeModal";
import { ICreateCaseType } from "@/types/caseType";
import { CreateCasesType } from "@/actions/casesAction";
import { useListCasesData, useListCasesTypeData } from "@/hooks/feature/cases/useCasesData";
import { CasesTableView } from "@/components/features/cases/CasesTableView";


export default function CasesPage() {
    const [activeTab, setActiveTab] = useState("cases");
    const { data, loading, refresh } = useListCasesTypeData();
    const {dataCases, loadingCases, refreshCases } = useListCasesData();
    const [createDialog, setCreateDialog] = useState(false);

    const handleSave = async (formData: ICreateCaseType): Promise<boolean> => {
        const result = await CreateCasesType(formData);

        if (result.code === "success") {
            showToast({
                variant: "success-solid",
                message: 'Succès',
                description: 'Type de cas enregistré.',
                position: 'top-center'
            });

            await refresh();

            return true;
        } else {
            showToast({
                variant: "error-solid",
                message: 'Erreur',
                description: 'Impossible de créer le type de cas.',
                position: 'top-center'
            });
            return false;
        }
    };

const caseTypesArray = Array.isArray(data) 
    ? data 
    : (data && typeof data === 'object' && 'body' in data) 
        ? (data as any).body 
        : [];

const casesArray = dataCases?.items || [];

    return (
        <>

            {/* Header */}
            <PageHeader
                title='Gestion des Messages'
                description='Consultez les Messages envoyés via la page Contact'
            >
                <div className="flex items-center gap-2 md:gap-3 w-full sm:w-auto">
                    {activeTab === "casesType" && (
                        <Button
                            variant="info"
                            onClick={() => setCreateDialog(true)}
                        >
                            <Plus className="w-4 h-4" />
                            Nouveau Type
                        </Button>
                    )}
                </div>

            </PageHeader>


            <div className="md:p-4 space-y-4 mx-auto">
                <CasesStatsCards 
                casesList={casesArray} 
                caseTypesList={caseTypesArray} 
            />

                <Tabs value={activeTab}
                    onValueChange={setActiveTab}
                    className="space-y-4 p-0">
                    <TabsList
                        className="bg-white rounded-xl border border-slate-200 p-1 flex flex-nowrap space-x-1 w-full overflow-x-auto scroll-smooth shadow-sm h-auto mb-2">
                        
                        <TabsTrigger value="cases"
                            className="inline-block text-center px-3 py-1.5 rounded-lg font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
                        >
                            Messages ({casesArray.length})
                        </TabsTrigger>
                        <TabsTrigger value="casesType"
                            className="inline-block text-center px-3 py-1.5 rounded-lg font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
                        >
                            Types de Cas ({caseTypesArray.length})
                        </TabsTrigger>
                        
                    </TabsList>

                    <TabsContent value="casesType" className="space-y-4">
                        <CaseTypesTab
                            data={caseTypesArray}
                            isLoading={loading}
                            onRefresh={refresh}
                        />
                    </TabsContent>
                    {/* Enrollment Requests Tab */}
                   <TabsContent value="cases" className="space-y-4">
                        <CasesTableView 
                            data={dataCases?.items || []}
                            isLoading={loading} 
                            onRefresh={refreshCases}
                        />
                    </TabsContent>
                </Tabs>

            </div>

            <DialogCreateCaseTypeModal
                isOpen={createDialog}
                onClose={() => setCreateDialog(false)}
                onSave={handleSave}
            />
        </>
    );
}
