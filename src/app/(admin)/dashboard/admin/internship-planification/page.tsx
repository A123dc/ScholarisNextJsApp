"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Calendar, CheckCircle2, Building2, Target, FileText, Clock, Users, BarChart3, Sparkles, Plus, MapPin } from "lucide-react";
import { addDays } from "date-fns";
import { DateRange } from "react-day-picker";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { Button } from "@/components/ui/button";
import { ICreateInternship, IAssociateLocationToInternship } from "@/types/plannificationInternshipAreasTypes";
import { Level, Specialty, Month } from "@/constant";

import { showToast } from "@/components/ui/showToast";
// import PlannificationInternshipAreasOverviewTab from "@/components/features/internship-plannification/OverviewTab";
import { ManualAssignmentTab } from "@/components/features/internship-plannification/ManualAssignmentTab";
import PageHeader from "@/layout/PageHeader";
import StatCard from "@/components/cards/StatCard";
import { IGetInternshipAreas } from "@/types/internshipAreaType";
import { associateLocationToInternship, createInternship } from "@/actions/plannificationInternshipAreaAction";
import { DialogCreateInternshipModal } from "@/components/features/internship-plannification/modal/DialogCreateInternshipModal";
import { DialogAssociateLocationModal } from "@/components/features/internship-plannification/modal/DialogAssociateLocationModal";
import InternshipConfigurationTab from "@/components/features/internship-plannification/InternshipConfigurationTab";
import { useInternships, useVerifyPartnerLocation } from "@/hooks/feature/plannification-area/useplanningInternshipArea";

export default function InternshipPlanningManagement() {
  // NEW CREATE INTERNSHIP STATE
  const { data, loading, error, refresh } = useInternships();
  const { verify, datav, loadingv, errorv } = useVerifyPartnerLocation();
  const [createDialog, setCreateDialog] = useState(false);
  const [activeInternshipCode, setActiveInternshipCode] = useState<string>("");
  const [activeCurriculum, setActiveCurriculum] = useState<string>("");
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [searchStudent, setSearchStudent] = useState("");
  const [filterSpecialty, setFilterSpecialty] = useState("Tous");

  // 1. Calculate Statistics from the "data" array (PlannificationItem[])
  const stats = useMemo(() => {
    if (!data) return { totalStages: 0, totalMandatory: 0, totalOptional: 0 };
    
    return {
      totalStages: data.length,
      totalMandatory: data.filter(item => item.internship.is_mandatory === 1).length,
      totalOptional: data.filter(item => item.internship.is_mandatory === 0).length,
    };
  }, [data]);

  // Note: For "Total Students" and "Affectés", these usually depend on a SPECIFIC internship.
  // If you want GLOBAL stats, you would need a custom hook or sum up the candidates from all sessions.
  // For now, let's display the Configuration Stats:

  // EFFECT A: Trigger the call on mount for debugging
  useEffect(() => {
    // Replace "SOME_EXISTING_CODE" with a real code from your database
    verify("LOC_PARTNER_001");
  }, [verify]);
  // EFFECT B: Log the result when it arrives
  // useEffect(() => {
  //   if (datav) {
  //     console.log(" FRONTEND SITES DATA:", datav);
  //   }
  //   if (errorv) {
  //     console.error(" FRONTEND ERROR:", errorv);
  //   }
  // }, [datav, errorv]);

  const handleSelectStudent = (id: string) => {
    setSelectedStudents((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSave = async (data: ICreateInternship) => {
    const result = await createInternship(data);
    if (result.code === "success") {
      showToast({ variant: "success-solid", message: 'Succès', description: 'Stage créé.', position: 'top-center' });
      refresh();

      return true;
    }
    return false;
  };
  return (
    <>
      <PageHeader
        title="Planification des Stages"
        description="Planifiez et gérez efficacement les stages des étudiants."
        Icon={Calendar}
      >
        <Button
          size="lg"
          className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white"
          onClick={() => setCreateDialog(true)}
        >
          <Plus className="h-5 w-5" /> Nouveau Stage
        </Button>
      </PageHeader>

      <div className="space-y-6 p-2 md:px-4">
        {/* Stats */}
        {/* Statistics Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard 
            title="Total Sessions" 
            value={stats.totalStages} 
            icon={Target} 
            variant="info" 
            compact 
          />
          <StatCard 
            title="Stages Obligatoires" 
            value={stats.totalMandatory} 
            icon={FileText} 
            variant="danger" 
            compact 
          />
          <StatCard 
            title="Stages Optionnels" 
            value={stats.totalOptional} 
            icon={Sparkles} 
            variant="success" 
            compact 
          />
        </div>

        <Tabs defaultValue="configuration">
          <TabsList className="bg-white rounded-xl border border-slate-200 p-1.5 shadow-sm h-auto w-full mb-2 grid grid-cols-3 gap-1">
            {/* <TabsTrigger value="overview" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white"><BarChart3 className="w-4 h-4 mr-2" /> Vue d'ensemble</TabsTrigger> */}
            <TabsTrigger value="configuration" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white"><FileText className="w-4 h-4 mr-2" /> Configuration des stages</TabsTrigger>
            <TabsTrigger value="manual" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white"><Target className="w-4 h-4 mr-2" /> Affectation</TabsTrigger>
            <TabsTrigger value="auto" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white"><Sparkles className="w-4 h-4 mr-2" /> Auto-assignation</TabsTrigger>
            {/* <TabsTrigger value="list" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white"><FileText className="w-4 h-4 mr-2" /> Toutes les affectations</TabsTrigger> */}
          </TabsList>


          <TabsContent value="configuration">
            {/* 2. Pass the data and loading state as props */}
            <InternshipConfigurationTab
              internships={data}
              loading={loading}
              refresh={refresh} // 3. Pass refresh down to handle updates/deletes
            />
          </TabsContent>

          <TabsContent value="manual">
            <ManualAssignmentTab
              selectedStudents={selectedStudents}
              handleSelectStudent={handleSelectStudent}
              searchStudent={searchStudent}
              setSearchStudent={setSearchStudent}
              filterSpecialty={filterSpecialty}
              setFilterSpecialty={setFilterSpecialty}
              internship_code={activeInternshipCode}
              setInternshipCode={setActiveInternshipCode}
              activeCurriculum={activeCurriculum}
              setActiveCurriculum={setActiveCurriculum}
            />

          </TabsContent>

        </Tabs>
      </div>

      <DialogCreateInternshipModal
        isOpen={createDialog}
        onClose={() => setCreateDialog(false)}
        onSave={handleSave}
      />
    </>
  );
}