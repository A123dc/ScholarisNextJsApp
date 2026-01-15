"use client";

import React, { useState } from "react";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import { Button } from "@/components/ui/button";
import {Card,CardContent,CardDescription,CardHeader,CardTitle,} from "@/components/ui/card";
import {Dialog,DialogContent,DialogDescription,DialogFooter,DialogHeader,DialogTitle,} from "@/components/ui/dialog";
import {DropdownMenu,DropdownMenuContent,DropdownMenuItem,DropdownMenuLabel,DropdownMenuSeparator,DropdownMenuTrigger,} from "@/components/ui/dropdown-menu";
import {Select,SelectContent,SelectItem,SelectTrigger,SelectValue,} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {Calendar as CalendarIcon,Users,Building2,Calendar,MoreHorizontal,Edit,Eye,FileText,Trash2,Download,Mail,Printer,CheckCircle2,AlertCircle,Clock,Sparkles,BarChart3,ChevronRight,Loader2,
  Target,
  Search,
  UserPlus,
  MapPin,
  TrendingUp,
  Award,
  Zap,
  Check,
  XCircle,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import { format, addDays } from "date-fns";
import { fr } from "date-fns/locale";
import { DateRange } from "react-day-picker";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import {Popover,PopoverContent,PopoverTrigger,} from "@/components/ui/popover";
import PlannificationInternshipAreasOverviewTab from "@/components/features/internship-plannification/OverviewTab";
import { ManualAssignmentTab } from "@/components/features/internship-plannification/ManualAssignmentTab";
import { AutoAssignmentTab } from "@/components/features/internship-plannification/AutoAssignmentTab";
import { AssignmentListTab } from "@/components/features/internship-plannification/AssignmentListTab";

// ============================================================================
// TYPES
// ============================================================================

interface Student {
  id: string;
  name: string;
  level: string;
  email: string;
  completedInternships: string[];
  isAssigned: boolean;
  gpa?: number;
}

interface InternshipSite {
  id: string;
  name: string;
  hospital: string;
  specialty: string;
  capacity: number;
  currentOccupancy: number;
  assignedStudents: string[];
  supervisor: string;
  location: string;
}

interface Assignment {
  id: string;
  studentId: string;
  studentName: string;
  level: string;
  internshipType: string;
  siteId: string;
  siteName: string;
  startDate: string;
  endDate: string;
  status: "planned" | "ongoing" | "completed" | "validated";
  evaluation?: number;
}

interface TimelineBlock {
  id: string;
  level: string;
  internshipType: string;
  startMonth: number;
  endMonth: number;
  studentsCount: number;
  sitesCount: number;
  color: string;
}

// ============================================================================
// MOCK DATA
// ============================================================================

const STUDENTS: Student[] = [
  {
    id: "1",
    name: "Marie Kouam",
    level: "Année 3",
    email: "marie.kouam@student.cm",
    completedInternships: ["Cardiologie", "Pédiatrie"],
    isAssigned: false,
    gpa: 3.8,
  },
  {
    id: "2",
    name: "Jean Nkongho",
    level: "Année 3",
    email: "jean.nkongho@student.cm",
    completedInternships: ["Chirurgie"],
    isAssigned: true,
    gpa: 3.6,
  },
  {
    id: "3",
    name: "Aminata Sow",
    level: "Année 2",
    email: "aminata.sow@student.cm",
    completedInternships: ["Médecine Interne"],
    isAssigned: false,
    gpa: 3.9,
  },
  {
    id: "4",
    name: "Paul Essomba",
    level: "Année 3",
    email: "paul.essomba@student.cm",
    completedInternships: ["Radiologie"],
    isAssigned: false,
    gpa: 3.5,
  },
  {
    id: "5",
    name: "Fatou Diallo",
    level: "Année 2",
    email: "fatou.diallo@student.cm",
    completedInternships: [],
    isAssigned: false,
    gpa: 3.7,
  },
  {
    id: "6",
    name: "Laurent Biya",
    level: "Année 3",
    email: "laurent.biya@student.cm",
    completedInternships: ["Urgences"],
    isAssigned: false,
    gpa: 3.4,
  },
];

const SITES: InternshipSite[] = [
  {
    id: "1",
    name: "Service de Cardiologie",
    hospital: "CHU de Yaoundé",
    specialty: "Cardiologie",
    capacity: 10,
    currentOccupancy: 7,
    assignedStudents: ["Jean Nkongho"],
    supervisor: "Dr. Marie Kouam",
    location: "Yaoundé",
  },
  {
    id: "2",
    name: "Service de Pédiatrie",
    hospital: "Hôpital Central de Yaoundé",
    specialty: "Pédiatrie",
    capacity: 8,
    currentOccupancy: 8,
    assignedStudents: [],
    supervisor: "Dr. Jean Nkongho",
    location: "Yaoundé",
  },
  {
    id: "3",
    name: "Service de Chirurgie",
    hospital: "Hôpital Général de Douala",
    specialty: "Chirurgie Générale",
    capacity: 6,
    currentOccupancy: 4,
    assignedStudents: [],
    supervisor: "Prof. Aminata Sow",
    location: "Douala",
  },
  {
    id: "4",
    name: "Service de Radiologie",
    hospital: "Clinique des Spécialités",
    specialty: "Imagerie Médicale",
    capacity: 5,
    currentOccupancy: 2,
    assignedStudents: [],
    supervisor: "Dr. Paul Essomba",
    location: "Yaoundé",
  },
];

const ASSIGNMENTS: Assignment[] = [
  {
    id: "1",
    studentId: "2",
    studentName: "Jean Nkongho",
    level: "Année 3",
    internshipType: "Cardiologie",
    siteId: "1",
    siteName: "CHU de Yaoundé - Cardiologie",
    startDate: "2025-02-01",
    endDate: "2025-04-30",
    status: "planned",
  },
];

const TIMELINE_BLOCKS: TimelineBlock[] = [
  {
    id: "1",
    level: "Année 1",
    internshipType: "Soins de base",
    startMonth: 0,
    endMonth: 2,
    studentsCount: 45,
    sitesCount: 8,
    color: "#3b82f6",
  },
  {
    id: "2",
    level: "Année 2",
    internshipType: "Médecine Interne",
    startMonth: 1,
    endMonth: 4,
    studentsCount: 38,
    sitesCount: 6,
    color: "#10b981",
  },
  {
    id: "3",
    level: "Année 3",
    internshipType: "Cardiologie",
    startMonth: 3,
    endMonth: 6,
    studentsCount: 32,
    sitesCount: 5,
    color: "#f59e0b",
  },
  {
    id: "4",
    level: "Année 3",
    internshipType: "Chirurgie",
    startMonth: 7,
    endMonth: 9,
    studentsCount: 28,
    sitesCount: 4,
    color: "#ef4444",
  },
];

const LEVELS = ["Année 1", "Année 2", "Année 3", "Année 4"];
const SPECIALTIES = [
  "Cardiologie",
  "Pédiatrie",
  "Chirurgie Générale",
  "Médecine Interne",
  "Radiologie",
  "Urgences",
  "Gynécologie",
  "Anesthésie",
];
const MONTHS = [
  "Jan",
  "Fév",
  "Mar",
  "Avr",
  "Mai",
  "Juin",
  "Juil",
  "Août",
  "Sep",
  "Oct",
  "Nov",
  "Déc",
];

// ============================================================================
// COMPOSANT PRINCIPAL
// ============================================================================

export default function InternshipPlanningManagement() {

  // États globaux
  const [students, setStudents] = useState<Student[]>(STUDENTS);
  const [sites, setSites] = useState<InternshipSite[]>(SITES);
  const [assignments, setAssignments] = useState<Assignment[]>(ASSIGNMENTS);

  // États Tab 1
  const [selectedYear, setSelectedYear] = useState("2024-2025");
  const [overviewLevel, setOverviewLevel] = useState("Tous");

  // États Tab 2
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [selectedSite, setSelectedSite] = useState<string>("");
  const [assignmentDialog, setAssignmentDialog] = useState(false);
  const [searchStudent, setSearchStudent] = useState("");
  const [filterLevel, setFilterLevel] = useState("Tous");
  const [filterSpecialty, setFilterSpecialty] = useState("Tous");
  const [filterStatus, setFilterStatus] = useState("Non affecté");
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: new Date(),
    to: addDays(new Date(), 90),
  });

  // États Tab 3
  const [autoStep, setAutoStep] = useState(1);
  const [autoParams, setAutoParams] = useState({
    level: "",
    internshipType: "",
    startDate: "",
    endDate: "",
  });
  const [autoConstraints, setAutoConstraints] = useState({
    equalDistribution: true,
    respectPreferences: false,
    rotationMandatory: true,
    respectCapacity: true,
  });
  const [isCalculating, setIsCalculating] = useState(false);
  const [autoResults, setAutoResults] = useState<Assignment[]>([]);

  // États Tab 4
  const [listFilterLevel, setListFilterLevel] = useState("Tous");
  const [listFilterSpecialty, setListFilterSpecialty] = useState("Tous");
  const [listFilterStatus, setListFilterStatus] = useState("Tous");

  // États modales
  const [detailDialog, setDetailDialog] = useState(false);
  const [conventionDialog, setConventionDialog] = useState(false);
  const [editDialog, setEditDialog] = useState(false);
  const [selectedAssignment, setSelectedAssignment] =
    useState<Assignment | null>(null);

  // Stats
  const stats = {
    totalStudents: students.length,
    assignedStudents: students.filter((s) => s.isAssigned).length,
    totalSites: sites.length,
    availableCapacity: sites.reduce(
      (acc, s) => acc + (s.capacity - s.currentOccupancy),
      0
    ),
    totalAssignments: assignments.length,
    pendingAssignments: assignments.filter((a) => a.status === "planned").length,
  };

  // ============================================================================
  // HANDLERS TAB 2
  // ============================================================================

  const handleSelectStudent = (id: string) => {
    setSelectedStudents((prev) =>
      prev.includes(id) ? prev.filter((sid) => sid !== id) : [...prev, id]
    );
  };

  const handleSelectAllStudents = () => {
    const unassignedStudents = filteredStudentsTab2
      .filter((s) => !s.isAssigned)
      .map((s) => s.id);
    setSelectedStudents((prev) =>
      prev.length === unassignedStudents.length ? [] : unassignedStudents
    );
  };

  // const handleOpenAssignmentDialog = () => {
  //   if (selectedStudents.length === 0) {
  //   //   toast({
  //   //     title: "Aucun étudiant sélectionné",
  //   //     description: "Veuillez sélectionner au moins un étudiant",
  //   //     variant: "destructive",
  //   //   });
  //     return;
  //   }
  //   setAssignmentDialog(true);
  // };

  const handleConfirmAssignment = () => {
    if (!selectedSite || !dateRange?.from || !dateRange?.to) {
    //   toast({
    //     title: "Informations incomplètes",
    //     description: "Veuillez remplir tous les champs",
    //     variant: "destructive",
    //   });
      return;
    }

    const site = sites.find((s) => s.id === selectedSite);
    if (!site) return;

    if (site.currentOccupancy + selectedStudents.length > site.capacity) {
    //   toast({
    //     title: "Capacité dépassée",
    //     description: `Le terrain ne peut accueillir que ${
    //       site.capacity - site.currentOccupancy
    //     } étudiant(s) supplémentaire(s)`,
    //     variant: "destructive",
    //   });
      return;
    }

    const newAssignments: Assignment[] = selectedStudents.map((studentId) => {
      const student = students.find((s) => s.id === studentId)!;
      return {
        id: `${Date.now()}-${studentId}`,
        studentId: student.id,
        studentName: student.name,
        level: student.level,
        internshipType: site.specialty,
        siteId: site.id,
        siteName: `${site.hospital} - ${site.name}`,
        startDate: format(dateRange.from!, "yyyy-MM-dd"),
        endDate: format(dateRange.to!, "yyyy-MM-dd"),
        status: "planned",
      };
    });

    setAssignments([...assignments, ...newAssignments]);

    setSites((prev) =>
      prev.map((s) =>
        s.id === selectedSite
          ? {
              ...s,
              currentOccupancy: s.currentOccupancy + selectedStudents.length,
              assignedStudents: [
                ...s.assignedStudents,
                ...selectedStudents.map(
                  (id) => students.find((st) => st.id === id)!.name
                ),
              ],
            }
          : s
      )
    );

    setStudents((prev) =>
      prev.map((s) =>
        selectedStudents.includes(s.id) ? { ...s, isAssigned: true } : s
      )
    );

    setSelectedStudents([]);
    setSelectedSite("");
    setAssignmentDialog(false);

    // toast({
    //   title: "Affectation réussie",
    //   description: `${selectedStudents.length} étudiant(s) affecté(s) à ${site.name}`,
    // });
  };

  // ============================================================================
  // HANDLERS TAB 3
  // ============================================================================

  const handleLaunchAutoAssignment = () => {
    setIsCalculating(true);

    setTimeout(() => {
      const unassignedStudents = students.filter(
        (s) => !s.isAssigned && s.level === autoParams.level
      );

      const mockResults: Assignment[] = unassignedStudents.map(
        (student, index) => {
          const site = sites[index % sites.length];
          return {
            id: `auto-${Date.now()}-${index}`,
            studentId: student.id,
            studentName: student.name,
            level: student.level,
            internshipType: autoParams.internshipType,
            siteId: site.id,
            siteName: `${site.hospital} - ${site.name}`,
            startDate: autoParams.startDate,
            endDate: autoParams.endDate,
            status: "planned",
          };
        }
      );

      setAutoResults(mockResults);
      setIsCalculating(false);
      setAutoStep(3);

    //   toast({
    //     title: "Calcul terminé",
    //     description: `${mockResults.length} affectation(s) générée(s)`,
    //   });
    }, 2500);
  };

  const handleValidateAutoAssignments = () => {
    setAssignments([...assignments, ...autoResults]);

    const assignedStudentIds = autoResults.map((r) => r.studentId);
    setStudents((prev) =>
      prev.map((s) =>
        assignedStudentIds.includes(s.id) ? { ...s, isAssigned: true } : s
      )
    );

    autoResults.forEach((result) => {
      setSites((prev) =>
        prev.map((s) =>
          s.id === result.siteId
            ? {
                ...s,
                currentOccupancy: s.currentOccupancy + 1,
                assignedStudents: [...s.assignedStudents, result.studentName],
              }
            : s
        )
      );
    });

    setAutoResults([]);
    setAutoStep(1);
    setAutoParams({
      level: "",
      internshipType: "",
      startDate: "",
      endDate: "",
    });

    // toast({
    //   title: "Affectations validées",
    //   description: `${autoResults.length} affectation(s) enregistrée(s)`,
    // });
  };

  // ============================================================================
  // HANDLERS TAB 4
  // ============================================================================

  const handleGenerateConvention = (assignment: Assignment) => {
    setSelectedAssignment(assignment);
    setConventionDialog(true);
  };

  const handleDownloadConvention = () => {
    // toast({
    //   title: "Convention générée",
    //   description: "Le document a été téléchargé avec succès",
    // });
    setConventionDialog(false);
  };

  const handleDeleteAssignment = (id: string) => {
    const assignment = assignments.find((a) => a.id === id);
    if (!assignment) return;

    setAssignments((prev) => prev.filter((a) => a.id !== id));

    setStudents((prev) =>
      prev.map((s) =>
        s.id === assignment.studentId ? { ...s, isAssigned: false } : s
      )
    );

    setSites((prev) =>
      prev.map((s) =>
        s.id === assignment.siteId
          ? {
              ...s,
              currentOccupancy: Math.max(0, s.currentOccupancy - 1),
              assignedStudents: s.assignedStudents.filter(
                (name) => name !== assignment.studentName
              ),
            }
          : s
      )
    );

    // toast({
    //   title: "Affectation supprimée",
    //   description: "L'affectation a été annulée",
    //   variant: "destructive",
    // });
  };

  // ============================================================================
  // FILTRES
  // ============================================================================

  const filteredStudentsTab2 = students.filter((student) => {
    if (filterLevel !== "Tous" && student.level !== filterLevel) return false;
    if (filterStatus === "Affecté" && !student.isAssigned) return false;
    if (filterStatus === "Non affecté" && student.isAssigned) return false;
    if (
      searchStudent &&
      !student.name.toLowerCase().includes(searchStudent.toLowerCase())
    )
      return false;
    return true;
  });

  const filteredSites = sites.filter((site) => {
    if (filterSpecialty !== "Tous" && site.specialty !== filterSpecialty)
      return false;
    return true;
  });

  const filteredAssignments = assignments.filter((assignment) => {
    if (listFilterLevel !== "Tous" && assignment.level !== listFilterLevel)
      return false;
    if (
      listFilterSpecialty !== "Tous" &&
      assignment.internshipType !== listFilterSpecialty
    )
      return false;
    if (listFilterStatus !== "Tous" && assignment.status !== listFilterStatus)
      return false;
    return true;
  });

  const assignmentColumns: TableColumn<Assignment>[] = [
    {
      key: "studentName",
      label: "Étudiant",
      priority: "high",
      render: (_, row) => (
        <div>
          <div className="font-semibold text-gray-900 dark:text-gray-100">
            {row.studentName}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            {row.level}
          </div>
        </div>
      ),
    },
    {
      key: "internshipType",
      label: "Type de stage",
      priority: "high",
      render: (value) => (
        <Badge className="bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300">
          {value}
        </Badge>
      ),
    },
    {
      key: "siteName",
      label: "Terrain",
      priority: "high",
      render: (value) => (
        <span className="font-medium text-gray-900 dark:text-gray-100">
          {value}
        </span>
      ),
    },
    {
      key: "startDate",
      label: "Dates",
      priority: "medium",
      render: (_, row) => (
        <div className="text-sm">
          <div className="font-medium">
            {row.startDate &&
              format(new Date(row.startDate), "dd MMM yyyy", { locale: fr })}
          </div>
          <div className="text-gray-500 dark:text-gray-400">
            {row.endDate &&
              format(new Date(row.endDate), "dd MMM yyyy", { locale: fr })}
          </div>
        </div>
      ),
    },
    {
      key: "status",
      label: "Statut",
      priority: "high",
      render: (value) => {
        const statusConfig = {
          planned: {
            label: "Planifié",
            color:
              "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300",
            icon: Clock,
          },
          ongoing: {
            label: "En cours",
            color:
              "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300",
            icon: AlertCircle,
          },
          completed: {
            label: "Terminé",
            color:
              "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300",
            icon: CheckCircle2,
          },
          validated: {
            label: "Validé",
            color:
              "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300",
            icon: CheckCircle2,
          },
        };
        const config = statusConfig[value as keyof typeof statusConfig];
        const Icon = config.icon;

        return (
          <Badge
            className={`${config.color} border font-medium flex items-center gap-1 w-fit`}
          >
            <Icon className="w-3.5 h-3.5" />
            {config.label}
          </Badge>
        );
      },
    },
    {
      key: "actions",
      label: "Actions",
      priority: "high",
      render: (_, row) => (
        <div onClick={(e) => e.stopPropagation()}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem
                onClick={() => {
                  setSelectedAssignment(row);
                  setDetailDialog(true);
                }}
              >
                <Eye className="mr-2 h-4 w-4" />
                Voir détail
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleGenerateConvention(row)}>
                <FileText className="mr-2 h-4 w-4" />
                Générer convention
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setSelectedAssignment(row);
                  setEditDialog(true);
                }}
              >
                <Edit className="mr-2 h-4 w-4" />
                Modifier dates
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => handleDeleteAssignment(row.id)}
                className="text-red-600"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Annuler
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ];
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/20 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 p-4 md:p-8">
      <div className="max-w-[1800px] mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div className="flex-1">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
                  <Calendar className="w-6 h-6 text-white" />
                </div>
                Planification des Stages
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Système intelligent de gestion et d'affectation
              </p>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            <Card className="border-l-4 border-l-blue-500 shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Users className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                </div>
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
                  Total Étudiants
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                  {stats.totalStudents}
                </p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-green-500 shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <CheckCircle2 className="w-8 h-8 text-green-600 dark:text-green-400" />
                </div>
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
                  Affectés
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                  {stats.assignedStudents}
                </p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-indigo-500 shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Building2 className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
                </div>
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
                  Terrains
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                  {stats.totalSites}
                </p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-amber-500 shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Target className="w-8 h-8 text-amber-600 dark:text-amber-400" />
                </div>
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
                  Places Dispos
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                  {stats.availableCapacity}
                </p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-purple-500 shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <FileText className="w-8 h-8 text-purple-600 dark:text-purple-400" />
                </div>
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
                  Affectations
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                  {stats.totalAssignments}
                </p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-orange-500 shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <Clock className="w-8 h-8 text-orange-600 dark:text-orange-400" />
                </div>
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
                  En Attente
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                  {stats.pendingAssignments}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4 lg:w-auto">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Vue d'ensemble
            </TabsTrigger>
            <TabsTrigger value="manual" className="flex items-center gap-2">
              <Target className="w-4 h-4" />
              Affectation
            </TabsTrigger>
            <TabsTrigger value="auto" className="flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              Auto-assignation
            </TabsTrigger>
            <TabsTrigger value="list" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Toutes les affectations
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: Vue d'ensemble */}
        <TabsContent value="overview">
          <PlannificationInternshipAreasOverviewTab 
            selectedYear={selectedYear}
            setSelectedYear={setSelectedYear}
            overviewLevel={overviewLevel}
            setOverviewLevel={setOverviewLevel}
            levels={LEVELS}
            months={MONTHS}
            timelineBlocks={TIMELINE_BLOCKS}
            sites={sites}
            students={students}
          />
        </TabsContent>

          {/* TAB 2: Affectation manuelle */}
        <TabsContent value="manual">
          <ManualAssignmentTab 
            // --- Add these new required props ---
            students={students}           // The raw list of students
            setStudents={setStudents}     // State setter for students
            sites={sites}                 // The raw list of sites
            setSites={setSites}           // State setter for sites
            assignments={assignments}     // The list of assignments
            setAssignments={setAssignments} // State setter for assignments
            setSelectedStudents={setSelectedStudents} // Setter for selected IDs

            // --- Your existing props ---
            filteredStudents={filteredStudentsTab2}
            selectedStudents={selectedStudents}
            searchStudent={searchStudent}
            setSearchStudent={setSearchStudent}
            filterLevel={filterLevel}
            setFilterLevel={setFilterLevel}
            filterStatus={filterStatus}
            setFilterStatus={setFilterStatus}
            handleSelectStudent={handleSelectStudent}
            handleSelectAllStudents={handleSelectAllStudents}
            filteredSites={filteredSites}
            filterSpecialty={filterSpecialty}
            setFilterSpecialty={setFilterSpecialty}
            levels={LEVELS}
            specialties={SPECIALTIES}
          />
        </TabsContent>

          {/* TAB 3: Affectation automatique */}
          <TabsContent value="auto">
              <AutoAssignmentTab 
              autoStep={autoStep}
              setAutoStep={setAutoStep}
              autoParams={autoParams}
              setAutoParams={setAutoParams}
              autoConstraints={autoConstraints}
              setAutoConstraints={setAutoConstraints}
              isCalculating={isCalculating}
              autoResults={autoResults}
              setAutoResults={setAutoResults}
              handleLaunchAutoAssignment={handleLaunchAutoAssignment}
              handleValidateAutoAssignments={handleValidateAutoAssignments}
              LEVELS={LEVELS}
              SPECIALTIES={SPECIALTIES}
            />
          </TabsContent>
          {/* TAB 4: Liste */}
          <TabsContent value="list">
          <AssignmentListTab
              listFilterLevel={listFilterLevel}
              setListFilterLevel={setListFilterLevel}
              listFilterSpecialty={listFilterSpecialty}
              setListFilterSpecialty={setListFilterSpecialty}
              listFilterStatus={listFilterStatus}
              setListFilterStatus={setListFilterStatus}
              filteredAssignments={filteredAssignments}
              assignmentColumns={assignmentColumns}
              LEVELS={LEVELS}
              SPECIALTIES={SPECIALTIES}
            />
          </TabsContent>
        </Tabs>

        {/* MODALES */}
        {/* Modal: Détails */}
        <Dialog open={detailDialog} onOpenChange={setDetailDialog}>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Eye className="w-6 h-6 text-blue-600" />
                Détails de l'affectation
              </DialogTitle>
            </DialogHeader>

            {selectedAssignment && (
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <Card className="border-gray-200 dark:border-gray-700">
                    <CardContent className="p-4">
                      <Label className="text-xs text-gray-500">Étudiant</Label>
                      <p className="font-semibold text-gray-900 dark:text-gray-100 mt-1">
                        {selectedAssignment.studentName}
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="border-gray-200 dark:border-gray-700">
                    <CardContent className="p-4">
                      <Label className="text-xs text-gray-500">Niveau</Label>
                      <p className="font-semibold text-gray-900 dark:text-gray-100 mt-1">
                        {selectedAssignment.level}
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="border-gray-200 dark:border-gray-700">
                    <CardContent className="p-4">
                      <Label className="text-xs text-gray-500">Type</Label>
                      <Badge className="bg-blue-100 text-blue-700 mt-1">
                        {selectedAssignment.internshipType}
                      </Badge>
                    </CardContent>
                  </Card>

                  <Card className="border-gray-200 dark:border-gray-700">
                    <CardContent className="p-4">
                      <Label className="text-xs text-gray-500">Statut</Label>
                      <div className="mt-1">
                        {selectedAssignment.status === "planned" && (
                          <Badge className="bg-blue-100 text-blue-700">
                            <Clock className="w-3 h-3 mr-1" />
                            Planifié
                          </Badge>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Card className="border-gray-200 dark:border-gray-700">
                  <CardContent className="p-4">
                    <Label className="text-xs text-gray-500">Terrain</Label>
                    <p className="font-semibold text-gray-900 dark:text-gray-100 mt-1">
                      {selectedAssignment.siteName}
                    </p>
                  </CardContent>
                </Card>

                <div className="grid grid-cols-2 gap-4">
                  <Card className="border-gray-200 dark:border-gray-700">
                    <CardContent className="p-4">
                      <Label className="text-xs text-gray-500">Date début</Label>
                      <p className="font-semibold text-gray-900 dark:text-gray-100 mt-1">
                        {selectedAssignment.startDate &&
                          format(
                            new Date(selectedAssignment.startDate),
                            "dd MMMM yyyy",
                            { locale: fr }
                          )}
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="border-gray-200 dark:border-gray-700">
                    <CardContent className="p-4">
                      <Label className="text-xs text-gray-500">Date fin</Label>
                      <p className="font-semibold text-gray-900 dark:text-gray-100 mt-1">
                        {selectedAssignment.endDate &&
                          format(
                            new Date(selectedAssignment.endDate),
                            "dd MMMM yyyy",
                            { locale: fr }
                          )}
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}

            <DialogFooter>
              <Button onClick={() => setDetailDialog(false)}>Fermer</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Modal: Convention */}
        <Dialog open={conventionDialog} onOpenChange={setConventionDialog}>
          <DialogContent className="sm:max-w-3xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileText className="w-6 h-6 text-blue-600" />
                Générer une convention
              </DialogTitle>
              <DialogDescription>
                Créez et téléchargez la convention
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Type de document</Label>
                  <Select defaultValue="convention">
                    <SelectTrigger className="h-10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="convention">Convention</SelectItem>
                      <SelectItem value="mission">Ordre de mission</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Template</Label>
                  <Select defaultValue="standard">
                    <SelectTrigger className="h-10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="standard">Standard</SelectItem>
                      <SelectItem value="detaille">Détaillé</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Separator />

              <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 bg-gray-50 dark:bg-gray-800 min-h-[400px] flex items-center justify-center">
                <div className="text-center">
                  <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-400 font-medium">
                    Aperçu du PDF
                  </p>
                </div>
              </div>
            </div>

            <DialogFooter className="flex-col sm:flex-row gap-2">
              <Button
                variant="outline"
                onClick={() => setConventionDialog(false)}
                className="w-full sm:w-auto"
              >
                Annuler
              </Button>
              <Button
                variant="outline"
                onClick={handleDownloadConvention}
                className="w-full sm:w-auto"
              >
                <Download className="w-4 h-4 mr-2" />
                Télécharger
              </Button>
              <Button variant="outline" className="w-full sm:w-auto">
                <Mail className="w-4 h-4 mr-2" />
                Envoyer
              </Button>
              <Button className="w-full sm:w-auto">
                <Printer className="w-4 h-4 mr-2" />
                Imprimer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}