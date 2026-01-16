"use client";

import React, { useState } from "react";
import { TableColumn } from "@/components/tables/ResponsiveTable";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Building2, Calendar, MoreHorizontal, Edit, Eye, FileText, Trash2, CheckCircle2, AlertCircle, Clock, Sparkles, BarChart3, Target 
} from "lucide-react";
import { format, addDays } from "date-fns";
import { fr } from "date-fns/locale";
import { DateRange } from "react-day-picker";
import { Student, InternshipSite, Assignment, TimelineBlock } from "@/types/plannificationInternshipAreasTypes";
import { Level, Specialty, Month } from "@/constant";
import PlannificationInternshipAreasOverviewTab from "@/components/features/internship-plannification/OverviewTab";
import { ManualAssignmentTab } from "@/components/features/internship-plannification/ManualAssignmentTab";
import { AutoAssignmentTab } from "@/components/features/internship-plannification/AutoAssignmentTab";
import { AssignmentListTab } from "@/components/features/internship-plannification/AssignmentListTab";
import PageHeader from "@/layout/PageHeader";
import StatCard from "@/components/cards/StatCard";

export default function InternshipPlanningManagement() {
  // Convert Enums to Arrays for the UI components
  const LEVELS = Object.values(Level);
  const SPECIALTIES = Object.values(Specialty);
  const MONTHS = Object.values(Month);

  // --- CORE DATA STATE ---
  const [students, setStudents] = useState<Student[]>([]);
  const [sites, setSites] = useState<InternshipSite[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [timelineBlocks, setTimelineBlocks] = useState<TimelineBlock[]>([]);

  // --- TAB 1 STATE (Overview) ---
  const [selectedYear, setSelectedYear] = useState("2024-2025");
  const [overviewLevel, setOverviewLevel] = useState("Tous");

  // --- TAB 2 STATE (Manual) ---
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [searchStudent, setSearchStudent] = useState("");
  const [filterLevel, setFilterLevel] = useState("Tous");
  const [filterSpecialty, setFilterSpecialty] = useState("Tous");
  const [filterStatus, setFilterStatus] = useState("Non affecté");
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: new Date(),
    to: addDays(new Date(), 90),
  });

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
  const [autoResults, setAutoResults] = useState<Assignment[]>([]);

  // --- TAB 4 STATE (List) ---
  const [listFilterLevel, setListFilterLevel] = useState("Tous");
  const [listFilterSpecialty, setListFilterSpecialty] = useState("Tous");
  const [listFilterStatus, setListFilterStatus] = useState("Tous");
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [detailDialog, setDetailDialog] = useState(false);
  const [editDialog, setEditDialog] = useState(false);

  // --- CALCULATED STATS ---
  const stats = {
    totalStudents: students.length,
    assignedStudents: students.filter((s) => s.isAssigned).length,
    totalSites: sites.length,
    availableCapacity: sites.reduce((acc, s) => acc + (s.capacity - s.currentOccupancy), 0),
    totalAssignments: assignments.length,
    pendingAssignments: assignments.filter((a) => a.status === "planned").length,
  };

  // --- HANDLERS ---

 const handleSelectAllStudents = (currentFilteredList: any[]) => {
  // Only select those who are not already assigned
  const availableIds = currentFilteredList
    .filter(s => !s.isAssigned)
    .map(s => s.id);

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
      const targetStudents = students.filter((s) => !s.isAssigned && s.level === autoParams.level);
      const mockResults: Assignment[] = targetStudents.map((student, index) => {
        const site = sites[index % sites.length];
        return {
          id: `auto-${Date.now()}-${index}`,
          studentId: student.id,
          studentName: student.name,
          level: student.level,
          internshipType: autoParams.internshipType,
          siteId: site?.id || "unknown",
          siteName: site ? `${site.hospital} - ${site.name}` : "Non défini",
          startDate: autoParams.startDate,
          endDate: autoParams.endDate,
          status: "planned",
        };
      });
      setAutoResults(mockResults);
      setIsCalculating(false);
      setAutoStep(3);
    }, 2000);
  };

  const handleValidateAutoAssignments = () => {
    setAssignments([...assignments, ...autoResults]);
    const assignedIds = autoResults.map((r) => r.studentId);
    setStudents((prev) => prev.map((s) => (assignedIds.includes(s.id) ? { ...s, isAssigned: true } : s)));
    setAutoResults([]);
    setAutoStep(1);
    setAutoParams({ level: "", internshipType: "", startDate: "", endDate: "" });
  };

  // --- FILTER LOGIC ---
  const filteredStudentsTab2 = students.filter((student) => {
    if (filterLevel !== "Tous" && student.level !== filterLevel) return false;
    if (filterStatus === "Affecté" && !student.isAssigned) return false;
    if (filterStatus === "Non affecté" && student.isAssigned) return false;
    if (searchStudent && !student.name.toLowerCase().includes(searchStudent.toLowerCase())) return false;
    return true;
  });

  const filteredSites = sites.filter((site) => {
    if (filterSpecialty !== "Tous" && site.specialty !== filterSpecialty) return false;
    return true;
  });

  const filteredAssignments = assignments.filter((assignment) => {
    if (listFilterLevel !== "Tous" && assignment.level !== listFilterLevel) return false;
    if (listFilterSpecialty !== "Tous" && assignment.internshipType !== listFilterSpecialty) return false;
    if (listFilterStatus !== "Tous" && assignment.status !== listFilterStatus) return false;
    return true;
  });

  const assignmentColumns: TableColumn<Assignment>[] = [
    {
      key: "studentName",
      label: "Étudiant",
      priority: "high",
      render: (_, row) => (
        <div>
          <div className="font-semibold text-gray-900 dark:text-gray-100">{row.studentName}</div>
          <div className="text-xs text-gray-500 dark:text-gray-400">{row.level}</div>
        </div>
      ),
    },
    {
      key: "internshipType",
      label: "Type de stage",
      priority: "high",
      render: (value) => <Badge className="bg-blue-100 text-blue-700 border-blue-200">{value}</Badge>,
    },
    {
      key: "siteName",
      label: "Terrain",
      priority: "high",
      render: (value) => <span className="font-medium">{value}</span>,
    },
    {
      key: "startDate",
      label: "Dates",
      priority: "medium",
      render: (_, row) => (
        <div className="text-sm">
          <div className="font-medium">{row.startDate && format(new Date(row.startDate), "dd MMM yyyy", { locale: fr })}</div>
          <div className="text-gray-500">{row.endDate && format(new Date(row.endDate), "dd MMM yyyy", { locale: fr })}</div>
        </div>
      ),
    },
    {
      key: "status",
      label: "Statut",
      priority: "high",
      render: (value) => {
        const config: any = {
          planned: { label: "Planifié", color: "bg-blue-100 text-blue-700", icon: Clock },
          ongoing: { label: "En cours", color: "bg-amber-100 text-amber-700", icon: AlertCircle },
          completed: { label: "Terminé", color: "bg-green-100 text-green-700", icon: CheckCircle2 },
          validated: { label: "Validé", color: "bg-green-100 text-green-700", icon: CheckCircle2 },
        };
        const current = config[value as keyof typeof config];
        const Icon = current.icon;
        return (
          <Badge className={`${current.color} flex items-center gap-1 w-fit`}>
            <Icon className="w-3.5 h-3.5" />
            {current.label}
          </Badge>
        );
      },
    },
    {
      key: "actions",
      label: "Actions",
      priority: "high",
      render: (_, row) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0"><MoreHorizontal className="h-4 w-4" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => { setSelectedAssignment(row); setDetailDialog(true); }}><Eye className="mr-2 h-4 w-4" /> Voir détail</DropdownMenuItem>
            <DropdownMenuItem><FileText className="mr-2 h-4 w-4" /> Générer convention</DropdownMenuItem>
            <DropdownMenuItem onClick={() => { setSelectedAssignment(row); setEditDialog(true); }}><Edit className="mr-2 h-4 w-4" /> Modifier</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-red-600"><Trash2 className="mr-2 h-4 w-4" /> Annuler</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <>
        {/* Header*/}
        <PageHeader
          title="Planification des Stages"
          description="Planifiez et gérez efficacement les stages des étudiants."
          Icon={Calendar}
        ></PageHeader>

      <div className="space-y-6 p-2 md:px-4">
       {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <StatCard
            title="Total Étudiants"
            value={stats.totalStudents}
            icon={Users}
            variant="info"
            compact
          />

          <StatCard
            title="Affectés"
            value={stats.assignedStudents}
            icon={CheckCircle2}
            variant="success"
            compact
          />

          <StatCard
            title="Terrains"
            value={stats.totalSites}
            icon={Building2}
            variant="purple"
            compact
          />

          <StatCard
            title="Places Dispos"
            value={stats.availableCapacity}
            icon={Target}
            variant="warning"
            compact
          />

          <StatCard
            title="Affectations"
            value={stats.totalAssignments}
            icon={FileText}
            variant="neutral"
            compact
          />

          <StatCard
            title="En attente"
            value={stats.pendingAssignments}
            icon={Clock}
            variant="danger"
            compact
          />
        </div>

        <Tabs defaultValue="overview" className="px-2 md:px-6">
           <TabsList className="bg-white rounded-xl border border-slate-200 p-1.5 shadow-sm h-auto w-full mt-6 mb-2 grid grid-cols-4 gap-1">
              <TabsTrigger value="overview" className="px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30 flex items-center justify-center"
              ><BarChart3 className="w-4 h-4" /> Vue d'ensemble</TabsTrigger>
              <TabsTrigger value="manual" className="px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30 flex items-center justify-center"
              ><Target className="w-4 h-4" /> Affectation</TabsTrigger>
              <TabsTrigger value="auto" className="px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30 flex items-center justify-center"
              ><Sparkles className="w-4 h-4" /> Auto-assignation</TabsTrigger>
              <TabsTrigger value="list" className="px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30 flex items-center justify-center"
              ><FileText className="w-4 h-4" /> Toutes les affectations</TabsTrigger>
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
                // Data States
                sites={sites} 
                setSites={setSites}
                assignments={assignments} 
                setAssignments={setAssignments}
                
                // Selection Logic
                selectedStudents={selectedStudents} 
                setSelectedStudents={setSelectedStudents}
                handleSelectStudent={handleSelectStudent}
                handleSelectAllStudents={handleSelectAllStudents}
                
                // Filter States
                searchStudent={searchStudent} 
                setSearchStudent={setSearchStudent}
                filterLevel={filterLevel} 
                setFilterLevel={setFilterLevel}
                filterSpecialty={filterSpecialty} 
                setFilterSpecialty={setFilterSpecialty}
                
                // Config & Derived Data
                filteredSites={filteredSites} // Pass your parent-filtered sites here
                levels={LEVELS} 
                specialties={SPECIALTIES}
              />
          </TabsContent>

          <TabsContent value="auto">
            <AutoAssignmentTab 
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
            <AssignmentListTab
              listFilterLevel={listFilterLevel} setListFilterLevel={setListFilterLevel}
              listFilterSpecialty={listFilterSpecialty} setListFilterSpecialty={setListFilterSpecialty}
              listFilterStatus={listFilterStatus} setListFilterStatus={setListFilterStatus}
              filteredAssignments={filteredAssignments} assignmentColumns={assignmentColumns}
              LEVELS={LEVELS} SPECIALTIES={SPECIALTIES}
            />
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}