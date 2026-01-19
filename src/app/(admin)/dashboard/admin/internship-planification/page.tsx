"use client";

import React, { useState } from "react";
import { Calendar, CheckCircle2, Building2, Target, FileText, Clock, Users, BarChart3, Sparkles } from "lucide-react";
import { addDays } from "date-fns";
import { DateRange } from "react-day-picker";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Types & Constants
import { Student, InternshipSite, TimelineBlock, IAffectationPlannificationInternshipArea, IPlannificationStudent } from "@/types/plannificationInternshipAreasTypes";
import { Level, Specialty, Month } from "@/constant";

// Components
import PlannificationInternshipAreasOverviewTab from "@/components/features/internship-plannification/OverviewTab";
import { ManualAssignmentTab } from "@/components/features/internship-plannification/ManualAssignmentTab";
import { AutoAssignmentTab } from "@/components/features/internship-plannification/AutoAssignmentTab";
import { AssignmentListTab } from "@/components/features/internship-plannification/AssignmentListTab";
import PageHeader from "@/layout/PageHeader";
import StatCard from "@/components/cards/StatCard";
import { IGetInternshipAreas } from "@/types/internshipAreaType";

export default function InternshipPlanningManagement() {
  // Convert Enums to Arrays
  const LEVELS = Object.values(Level);
  const SPECIALTIES = Object.values(Specialty);
  const MONTHS = Object.values(Month);

  // --- CORE DATA STATE ---
  const [students, setStudents] = useState<IPlannificationStudent[]>([]);
  const [sites, setSites] = useState<IGetInternshipAreas[]>([]);
  const [assignments, setAssignments] = useState<IAffectationPlannificationInternshipArea[]>([]);

  const [timelineBlocks, setTimelineBlocks] = useState<TimelineBlock[]>([]);

  // --- TAB 1 STATE (Overview) ---
  const [selectedYear, setSelectedYear] = useState("2024-2025");
  const [overviewLevel, setOverviewLevel] = useState("Tous");

  // --- TAB 2 STATE (Manual) ---
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [searchStudent, setSearchStudent] = useState("");
  const [filterLevel, setFilterLevel] = useState("Tous");
  const [filterSpecialty, setFilterSpecialty] = useState("Tous");

  // --- TAB 3 STATE (Auto) ---
  const [autoStep, setAutoStep] = useState(1);
  const [autoParams, setAutoParams] = useState({ level: "", internshipType: "", startDate: "", endDate: "" });
  const [autoConstraints, setAutoConstraints] = useState({ 
    equalDistribution: true, 
    respectPreferences: false, 
    rotationMandatory: true, 
    respectCapacity: true 
  });
  const [isCalculating, setIsCalculating] = useState(false);
  const [autoResults, setAutoResults] = useState<IAffectationPlannificationInternshipArea[]>([]);

  // --- TAB 4 STATE (List) ---
  const [listFilterLevel, setListFilterLevel] = useState("Tous");
  const [listFilterSpecialty, setListFilterSpecialty] = useState("Tous");
  const [listFilterStatus, setListFilterStatus] = useState("Tous");
  const [selectedAssignment, setSelectedAssignment] = useState<IAffectationPlannificationInternshipArea | null>(null);
  const [detailDialog, setDetailDialog] = useState(false);
  const [editDialog, setEditDialog] = useState(false);

  // --- HANDLERS ---

  const handleSelectAllStudents = (currentFilteredList: any[]) => {
    const availableIds = currentFilteredList.filter(s => !s.isAssigned).map(s => s.id);
    if (selectedStudents.length === availableIds.length) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(availableIds);
    }
  };

  const handleSelectStudent = (id: string) => {
    setSelectedStudents((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleLaunchAutoAssignment = () => {
  setIsCalculating(true);
  
  setTimeout(() => {
    // 1. Get a list of codes for students who already have an assignment
    const assignedUserCodes = assignments.map(a => a.student_user_code);

    // 2. Filter students: 
    // - Must match the selected level
    // - Their user_code must NOT be in the assignedUserCodes list
    const targetStudents = students.filter((s) => {
      const isAlreadyAssigned = assignedUserCodes.includes(s.user_code);
      const matchesLevel = s.cirriculum?.study_level === autoParams.level;
      
      return !isAlreadyAssigned && matchesLevel;
    });

    // 3. Map to results (Same as before)
    const mockResults: IAffectationPlannificationInternshipArea[] = targetStudents.map((student, index) => {
      const site = sites[index % sites.length];
      return {
        student_user_code: student.user_code,
        location_id: site?.location_id || "unknown",
        placement_id: `auto-${Date.now()}-${index}`,
        start_date: autoParams.startDate,
        end_date: autoParams.endDate,
        status: "planned",
        created_at: new Date().toISOString(),
        final_grade: null,
        inscription_id: 0,
        ue_id: 0
      };
    });

    setAutoResults(mockResults);
    setIsCalculating(false);
    setAutoStep(3);
  }, 1500);
};

  const handleValidateAutoAssignments = () => {
  // Add the new assignments to the main list
  setAssignments((prev) => [...prev, ...autoResults]);
  
  // Update the student local state to show they are now assigned
  const assignedCodes = autoResults.map((r) => r.student_user_code);
  setStudents((prev) => 
    prev.map((s) => (assignedCodes.includes(s.user_code) ? { ...s, isAssigned: true } : s))
  );
  
  setAutoResults([]);
  setAutoStep(1);
};

  // Logic for filtering IAffectationPlannificationInternshipArea
  const filteredAssignments = assignments.filter((assignment) => {
    // Note: Since IAffectationPlannificationInternshipArea doesn't have 'level' or 'specialty' directly,
    // you might need to cross-reference with students data in a real app. 
    // For now, we apply status filtering directly.
    if (listFilterStatus !== "Tous" && assignment.status !== listFilterStatus) return false;
    return true;
  });
  
  return (
    <>
      <PageHeader
        title="Planification des Stages"
        description="Planifiez et gérez efficacement les stages des étudiants."
        Icon={Calendar}
      />

      <div className="space-y-6 p-2 md:px-4">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <StatCard title="Total Étudiants" value={students.length} icon={Users} variant="info" compact />
          <StatCard title="Affectés" value={assignments.length} icon={CheckCircle2} variant="success" compact />
          <StatCard title="Terrains" value={sites.length} icon={Building2} variant="purple" compact />
          <StatCard title="Places Dispos" value={0} icon={Target} variant="warning" compact />
          <StatCard title="Affectations" value={assignments.length} icon={FileText} variant="neutral" compact />
          <StatCard title="En attente" value={students.length - assignments.length} icon={Clock} variant="danger" compact />
        </div>

        <Tabs defaultValue="overview">
          <TabsList className="bg-white rounded-xl border border-slate-200 p-1.5 shadow-sm h-auto w-full mb-2 grid grid-cols-4 gap-1">
            <TabsTrigger value="overview" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white"><BarChart3 className="w-4 h-4 mr-2" /> Vue d'ensemble</TabsTrigger>
            <TabsTrigger value="manual" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white"><Target className="w-4 h-4 mr-2" /> Affectation</TabsTrigger>
            <TabsTrigger value="auto" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white"><Sparkles className="w-4 h-4 mr-2" /> Auto-assignation</TabsTrigger>
            <TabsTrigger value="list" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white"><FileText className="w-4 h-4 mr-2" /> Toutes les affectations</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <PlannificationInternshipAreasOverviewTab 
              selectedYear={selectedYear} setSelectedYear={setSelectedYear}
              overviewLevel={overviewLevel} setOverviewLevel={setOverviewLevel}
              levels={LEVELS} months={MONTHS} timelineBlocks={timelineBlocks}
              sites={sites} students={students}
            />
          </TabsContent>

          <TabsContent value="manual">
            <ManualAssignmentTab 
              assignments={assignments} 
              setAssignments={setAssignments}
              selectedStudents={selectedStudents} 
              setSelectedStudents={setSelectedStudents}
              handleSelectStudent={handleSelectStudent}
              handleSelectAllStudents={handleSelectAllStudents}
              searchStudent={searchStudent} 
              setSearchStudent={setSearchStudent}
              filterLevel={filterLevel} 
              setFilterLevel={setFilterLevel}
              filterSpecialty={filterSpecialty} 
              setFilterSpecialty={setFilterSpecialty}
            />
          </TabsContent>

          <TabsContent value="auto">
            <AutoAssignmentTab 
              students={students}
              sites={sites}
              autoStep={autoStep} setAutoStep={setAutoStep}
              autoParams={autoParams} setAutoParams={setAutoParams}
              autoConstraints={autoConstraints} setAutoConstraints={setAutoConstraints}
              isCalculating={isCalculating} autoResults={autoResults} setAutoResults={setAutoResults}
              handleLaunchAutoAssignment={handleLaunchAutoAssignment}
              handleValidateAutoAssignments={handleValidateAutoAssignments}
              LEVELS={LEVELS} SPECIALTIES={SPECIALTIES}
            />
          </TabsContent>

          <TabsContent value="list">
           <TabsContent value="list">
             <AssignmentListTab
  // Pass the reference data lists here
  students={students} // The state containing IPlannificationStudent[]
  sites={sites}       // The state containing IGetInternshipAreas[]
  
  // Existing props
  listFilterLevel={listFilterLevel} 
  setListFilterLevel={setListFilterLevel}
  listFilterSpecialty={listFilterSpecialty} 
  setListFilterSpecialty={setListFilterSpecialty}
  listFilterStatus={listFilterStatus} 
  setListFilterStatus={setListFilterStatus}
  LEVELS={LEVELS} 
  SPECIALTIES={SPECIALTIES}
  onViewDetail={(item) => {
    setSelectedAssignment(item);
    setDetailDialog(true);
  }}
  onEdit={(item) => {
    setSelectedAssignment(item);
    setEditDialog(true);
  }}
  onDelete={(id) => {
    console.log("Delete ID:", id);
  }}
/>
            </TabsContent>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}