"use client";

import React, { useState } from "react";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Calendar as CalendarIcon,
  Users,
  Building2,
  Calendar,
  MoreHorizontal,
  Edit,
  Eye,
  FileText,
  Trash2,
  Download,
  Mail,
  Printer,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
  BarChart3,
  ChevronRight,
  Loader2,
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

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

  const handleOpenAssignmentDialog = () => {
    if (selectedStudents.length === 0) {
    //   toast({
    //     title: "Aucun étudiant sélectionné",
    //     description: "Veuillez sélectionner au moins un étudiant",
    //     variant: "destructive",
    //   });
      return;
    }
    setAssignmentDialog(true);
  };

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

  // ============================================================================
  // COLONNES TABLEAU
  // ============================================================================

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

  // ============================================================================
  // RENDER
  // ============================================================================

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
          <TabsContent value="overview" className="mt-6 space-y-6">
            <Card className="shadow-md border-gray-200 dark:border-gray-700">
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <Select value={selectedYear} onValueChange={setSelectedYear}>
                    <SelectTrigger className="w-full sm:w-[200px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="2024-2025">Année 2024-2025</SelectItem>
                      <SelectItem value="2023-2024">Année 2023-2024</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={overviewLevel} onValueChange={setOverviewLevel}>
                    <SelectTrigger className="w-full sm:w-[200px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Tous">Tous les niveaux</SelectItem>
                      {LEVELS.map((level) => (
                        <SelectItem key={level} value={level}>
                          {level}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-xl border-gray-200 dark:border-gray-700">
              <CardHeader className="border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-blue-50/30 dark:from-gray-900 dark:to-blue-900/10">
                <CardTitle className="flex items-center gap-2">
                  <CalendarIcon className="w-5 h-5 text-blue-600" />
                  Calendrier Annuel des Stages
                </CardTitle>
                <CardDescription>
                  Visualisation chronologique des périodes de stage
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-6">
                  <div className="flex">
                    <div className="w-40 flex-shrink-0" />
                    <div className="flex-1 grid grid-cols-12 gap-1">
                      {MONTHS.map((month) => (
                        <div
                          key={month}
                          className="text-xs font-semibold text-gray-600 dark:text-gray-400 text-center"
                        >
                          {month}
                        </div>
                      ))}
                    </div>
                  </div>

                  {LEVELS.filter(
                    (level) => overviewLevel === "Tous" || level === overviewLevel
                  ).map((level) => (
                    <div key={level} className="space-y-2">
                      <div className="flex items-center gap-4">
                        <div className="w-40 flex-shrink-0">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-blue-600" />
                            <p className="text-sm font-bold text-gray-900 dark:text-gray-100">
                              {level}
                            </p>
                          </div>
                        </div>
                        <div className="flex-1 relative h-16 bg-gradient-to-r from-gray-100 to-gray-50 dark:from-gray-800 dark:to-gray-700 rounded-xl border border-gray-200 dark:border-gray-600">
                          {TIMELINE_BLOCKS.filter((block) => block.level === level).map(
                            (block) => {
                              const left = (block.startMonth / 12) * 100;
                              const width =
                                ((block.endMonth - block.startMonth) / 12) * 100;

                              return (
                                <div
                                  key={block.id}
                                  className="absolute top-2 bottom-2 rounded-lg cursor-pointer hover:scale-105 transition-transform group shadow-md"
                                  style={{
                                    left: `${left}%`,
                                    width: `${width}%`,
                                    backgroundColor: block.color,
                                  }}
                                >
                                  <div className="h-full flex flex-col justify-center px-3">
                                    <p className="text-white text-xs font-bold truncate">
                                      {block.internshipType}
                                    </p>
                                    <p className="text-white/90 text-[10px] font-medium">
                                      {block.studentsCount} étud.
                                    </p>
                                  </div>
                                </div>
                              );
                            }
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="shadow-lg border-gray-200 dark:border-gray-700">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <TrendingUp className="w-5 h-5 text-green-600" />
                    Taux de Remplissage
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {sites.slice(0, 4).map((site) => {
                      const percentage =
                        (site.currentOccupancy / site.capacity) * 100;
                      return (
                        <div key={site.id} className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="font-medium text-gray-700 dark:text-gray-300">
                              {site.hospital}
                            </span>
                            <span className="font-semibold text-gray-900 dark:text-gray-100">
                              {site.currentOccupancy}/{site.capacity}
                            </span>
                          </div>
                          <Progress value={percentage} className="h-2" />
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-lg border-gray-200 dark:border-gray-700">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Award className="w-5 h-5 text-amber-600" />
                    Top Performances
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {students
                      .filter((s) => s.gpa)
                      .sort((a, b) => (b.gpa || 0) - (a.gpa || 0))
                      .slice(0, 4)
                      .map((student, index) => (
                        <div
                          key={student.id}
                          className="flex items-center justify-between p-3 rounded-lg bg-gradient-to-r from-gray-50 to-blue-50/30 dark:from-gray-800 dark:to-blue-900/10 border border-gray-200 dark:border-gray-700"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white font-bold text-xs">
                              #{index + 1}
                            </div>
                            <div>
                              <p className="font-semibold text-sm text-gray-900 dark:text-gray-100">
                                {student.name}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                {student.level}
                              </p>
                            </div>
                          </div>
                          <Badge className="bg-amber-100 text-amber-700 border-amber-200 font-bold">
                            {student.gpa?.toFixed(1)}
                          </Badge>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* TAB 2: Affectation manuelle */}
          <TabsContent value="manual" className="mt-6 space-y-6">
            {selectedStudents.length > 0 && (
              <Alert className="border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 dark:border-blue-800">
                <CheckCircle2 className="h-5 w-5 text-blue-600" />
                <AlertDescription className="flex items-center justify-between">
                  <span className="font-semibold text-blue-900 dark:text-blue-100">
                    {selectedStudents.length} étudiant(s) sélectionné(s)
                  </span>
                  <Button
                    onClick={handleOpenAssignmentDialog}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <UserPlus className="w-4 h-4 mr-2" />
                    Affecter au terrain
                  </Button>
                </AlertDescription>
              </Alert>
            )}

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {/* PARTIE GAUCHE - Étudiants */}
              <Card className="shadow-xl border-gray-200 dark:border-gray-700">
                <CardHeader className="border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-blue-50/30 dark:from-gray-900 dark:to-blue-900/10">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Users className="w-5 h-5 text-blue-600" />
                        Étudiants
                      </CardTitle>
                      <CardDescription>
                        {filteredStudentsTab2.length} étudiant(s) •{" "}
                        {selectedStudents.length} sélectionné(s)
                      </CardDescription>
                    </div>
                    {filteredStudentsTab2.filter((s) => !s.isAssigned).length >
                      0 && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleSelectAllStudents}
                      >
                        {selectedStudents.length ===
                        filteredStudentsTab2.filter((s) => !s.isAssigned).length
                          ? "Tout désélectionner"
                          : "Tout sélectionner"}
                      </Button>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="p-4 space-y-4">
                  <div className="space-y-3">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        placeholder="Rechercher un étudiant..."
                        value={searchStudent}
                        onChange={(e) => setSearchStudent(e.target.value)}
                        className="pl-10"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <Select value={filterLevel} onValueChange={setFilterLevel}>
                        <SelectTrigger className="h-9">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Tous">Tous niveaux</SelectItem>
                          {LEVELS.map((level) => (
                            <SelectItem key={level} value={level}>
                              {level}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      <Select value={filterStatus} onValueChange={setFilterStatus}>
                        <SelectTrigger className="h-9">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Tous">Tous</SelectItem>
                          <SelectItem value="Affecté">Affectés</SelectItem>
                          <SelectItem value="Non affecté">Non affectés</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2">
                    {filteredStudentsTab2.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-12 text-center">
                        <Users className="w-12 h-12 text-gray-400 mb-3" />
                        <p className="font-medium text-gray-900 dark:text-gray-100">
                          Aucun étudiant trouvé
                        </p>
                      </div>
                    ) : (
                      filteredStudentsTab2.map((student) => (
                        <div
                          key={student.id}
                          className={cn(
                            "flex items-center gap-3 p-3 rounded-lg border-2 transition-all cursor-pointer",
                            selectedStudents.includes(student.id)
                              ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                              : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600",
                            student.isAssigned && "opacity-60"
                          )}
                          onClick={() =>
                            !student.isAssigned && handleSelectStudent(student.id)
                          }
                        >
                          <Checkbox
                            checked={selectedStudents.includes(student.id)}
                            disabled={student.isAssigned}
                            onCheckedChange={() => handleSelectStudent(student.id)}
                          />
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                            {student.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="font-semibold text-gray-900 dark:text-gray-100 truncate">
                                {student.name}
                              </p>
                              {student.gpa && (
                                <Badge className="text-xs bg-amber-100 text-amber-700 border-amber-200">
                                  {student.gpa.toFixed(1)}
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {student.level}
                            </p>
                            {student.completedInternships.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-1">
                                {student.completedInternships
                                  .slice(0, 2)
                                  .map((internship) => (
                                    <Badge
                                      key={internship}
                                      className="text-xs bg-green-100 text-green-700 border-green-200"
                                    >
                                      {internship}
                                    </Badge>
                                  ))}
                              </div>
                            )}
                          </div>
                          {student.isAssigned && (
                            <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* PARTIE DROITE - Terrains */}
              <Card className="shadow-xl border-gray-200 dark:border-gray-700">
                <CardHeader className="border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-indigo-50/30 dark:from-gray-900 dark:to-indigo-900/10">
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-indigo-600" />
                    Terrains de Stage
                  </CardTitle>
                  <CardDescription>
                    {filteredSites.length} terrain(s) disponible(s)
                  </CardDescription>
                </CardHeader>

                <CardContent className="p-4 space-y-4">
                  <Select value={filterSpecialty} onValueChange={setFilterSpecialty}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Tous">Toutes spécialités</SelectItem>
                      {SPECIALTIES.map((spec) => (
                        <SelectItem key={spec} value={spec}>
                          {spec}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Separator />

                  <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
                    {filteredSites.map((site) => {
                      const occupancyPercent =
                        (site.currentOccupancy / site.capacity) * 100;
                      const isFull = site.currentOccupancy >= site.capacity;
                      const isAlmostFull = occupancyPercent >= 80;

                      return (
                        <Card
                          key={site.id}
                          className={cn(
                            "transition-all cursor-pointer hover:shadow-lg",
                            isFull
                              ? "border-2 border-orange-300 bg-orange-50/50 dark:border-orange-700 dark:bg-orange-900/10"
                              : "border-2 border-gray-200 dark:border-gray-700 hover:border-indigo-300 dark:hover:border-indigo-600"
                          )}
                        >
                          <CardHeader className="pb-3">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <CardTitle className="text-base flex items-center gap-2">
                                  <Building2 className="w-4 h-4 text-indigo-600" />
                                  <span className="truncate">{site.hospital}</span>
                                </CardTitle>
                                <CardDescription className="mt-1">
                                  {site.name}
                                </CardDescription>
                              </div>
                              {isFull ? (
                                <Badge className="bg-orange-100 text-orange-700 border-orange-200">
                                  Complet
                                </Badge>
                              ) : isAlmostFull ? (
                                <Badge className="bg-amber-100 text-amber-700 border-amber-200">
                                  Presque plein
                                </Badge>
                              ) : (
                                <Badge className="bg-green-100 text-green-700 border-green-200">
                                  Disponible
                                </Badge>
                              )}
                            </div>
                          </CardHeader>

                          <CardContent className="space-y-3">
                            <div className="flex items-center gap-2 text-sm">
                              <Badge className="bg-blue-100 text-blue-700 border-blue-200">
                                {site.specialty}
                              </Badge>
                              <div className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                                <MapPin className="w-3.5 h-3.5" />
                                <span className="text-xs">{site.location}</span>
                              </div>
                            </div>

                            <div className="space-y-1">
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600 dark:text-gray-400">
                                  Occupation
                                </span>
                                <span className="font-semibold text-gray-900 dark:text-gray-100">
                                  {site.currentOccupancy}/{site.capacity}
                                </span>
                              </div>
                              <Progress value={occupancyPercent} className="h-2" />
                            </div>

                            <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
                              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                                Maître de stage :
                              </p>
                              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                {site.supervisor}
                              </p>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* TAB 3: Affectation automatique */}
          <TabsContent value="auto" className="mt-6">
            <Card className="shadow-xl max-w-4xl mx-auto border-gray-200 dark:border-gray-700">
              <CardHeader className="border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-indigo-50/30 dark:from-gray-900 dark:to-indigo-900/10">
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-indigo-600" />
                  Assistant d'Affectation Automatique
                </CardTitle>
                <CardDescription>
                  Algorithme intelligent pour optimiser les affectations
                </CardDescription>
              </CardHeader>

              <CardContent className="p-6">
                {/* Step 1 */}
                {autoStep === 1 && (
                  <div className="space-y-6">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="autoLevel" className="text-base font-semibold">
                          Promotion / Niveau *
                        </Label>
                        <Select
                          value={autoParams.level}
                          onValueChange={(value) =>
                            setAutoParams({ ...autoParams, level: value })
                          }
                        >
                          <SelectTrigger id="autoLevel" className="h-11">
                            <SelectValue placeholder="Sélectionnez" />
                          </SelectTrigger>
                          <SelectContent>
                            {LEVELS.map((level) => (
                              <SelectItem key={level} value={level}>
                                {level}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="autoType" className="text-base font-semibold">
                          Type de stage *
                        </Label>
                        <Select
                          value={autoParams.internshipType}
                          onValueChange={(value) =>
                            setAutoParams({ ...autoParams, internshipType: value })
                          }
                        >
                          <SelectTrigger id="autoType" className="h-11">
                            <SelectValue placeholder="Sélectionnez" />
                          </SelectTrigger>
                          <SelectContent>
                            {SPECIALTIES.map((spec) => (
                              <SelectItem key={spec} value={spec}>
                                {spec}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-base font-semibold">
                            Date de début *
                          </Label>
                          <Input
                            type="date"
                            value={autoParams.startDate}
                            onChange={(e) =>
                              setAutoParams({
                                ...autoParams,
                                startDate: e.target.value,
                              })
                            }
                            className="h-11"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label className="text-base font-semibold">
                            Date de fin *
                          </Label>
                          <Input
                            type="date"
                            value={autoParams.endDate}
                            onChange={(e) =>
                              setAutoParams({
                                ...autoParams,
                                endDate: e.target.value,
                              })
                            }
                            className="h-11"
                          />
                        </div>
                      </div>
                    </div>

                    <Separator />

                    <div className="flex justify-end">
                      <Button
                        onClick={() => setAutoStep(2)}
                        disabled={
                          !autoParams.level ||
                          !autoParams.internshipType ||
                          !autoParams.startDate ||
                          !autoParams.endDate
                        }
                        className="bg-indigo-600 hover:bg-indigo-700"
                        size="lg"
                      >
                        Configurer les contraintes
                        <ChevronRight className="w-4 h-4 ml-2" />
                      </Button>
                    </div>
                  </div>
                )}

                {/* Step 2 */}
                {autoStep === 2 && (
                  <div className="space-y-6">
                    <div className="space-y-4">
                      {[
                        {
                          id: "equalDistribution",
                          title: "Répartition équitable",
                          description: "Équilibrer le nombre d'étudiants par terrain",
                          icon: Target,
                        },
                        {
                          id: "respectPreferences",
                          title: "Préférences géographiques",
                          description: "Prendre en compte la localisation",
                          icon: MapPin,
                        },
                        {
                          id: "rotationMandatory",
                          title: "Rotation obligatoire",
                          description: "Éviter le même terrain deux fois",
                          icon: Zap,
                        },
                        {
                          id: "respectCapacity",
                          title: "Respecter les capacités",
                          description: "Ne jamais dépasser la capacité d'accueil",
                          icon: AlertCircle,
                        },
                      ].map((constraint) => {
                        const Icon = constraint.icon;
                        const isActive =
                          autoConstraints[
                            constraint.id as keyof typeof autoConstraints
                          ];

                        return (
                          <div
                            key={constraint.id}
                            className={cn(
                              "flex items-center justify-between p-4 rounded-xl border-2 transition-all",
                              isActive
                                ? "border-indigo-300 bg-indigo-50 dark:border-indigo-700 dark:bg-indigo-900/20"
                                : "border-gray-200 dark:border-gray-700"
                            )}
                          >
                            <div className="flex items-start gap-3 flex-1">
                              <div
                                className={cn(
                                  "w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0",
                                  isActive
                                    ? "bg-indigo-100 dark:bg-indigo-900/40"
                                    : "bg-gray-100 dark:bg-gray-800"
                                )}
                              >
                                <Icon
                                  className={cn(
                                    "w-5 h-5",
                                    isActive
                                      ? "text-indigo-600 dark:text-indigo-400"
                                      : "text-gray-400"
                                  )}
                                />
                              </div>
                              <div className="flex-1">
                                <p className="font-semibold text-gray-900 dark:text-gray-100">
                                  {constraint.title}
                                </p>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                  {constraint.description}
                                </p>
                              </div>
                            </div>
                            <Switch
                              checked={isActive}
                              onCheckedChange={(checked) =>
                                setAutoConstraints({
                                  ...autoConstraints,
                                  [constraint.id]: checked,
                                })
                              }
                            />
                          </div>
                        );
                      })}
                    </div>

                    <Separator />

                    <div className="flex justify-between">
                      <Button
                        variant="outline"
                        onClick={() => setAutoStep(1)}
                        size="lg"
                      >
                        Retour
                      </Button>
                      <Button
                        onClick={handleLaunchAutoAssignment}
                        className="bg-indigo-600 hover:bg-indigo-700"
                        size="lg"
                      >
                        <Sparkles className="w-4 h-4 mr-2" />
                        Lancer l'algorithme
                      </Button>
                    </div>
                  </div>
                )}

                {/* Step 3 */}
                {autoStep === 3 && (
                  <div className="space-y-6">
                    {isCalculating ? (
                      <div className="flex flex-col items-center justify-center py-16">
                        <div className="relative">
                          <Loader2 className="w-16 h-16 text-indigo-600 animate-spin" />
                          <Sparkles className="w-8 h-8 text-indigo-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                        </div>
                        <p className="text-xl font-bold text-gray-900 dark:text-gray-100 mt-6">
                          Calcul en cours...
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                          Optimisation des affectations
                        </p>
                      </div>
                    ) : (
                      <>
                        <Alert className="border-green-200 bg-green-50 dark:bg-green-900/20 dark:border-green-800">
                          <CheckCircle2 className="h-5 w-5 text-green-600" />
                          <AlertDescription className="text-green-800 dark:text-green-200 font-medium">
                            Algorithme terminé ! {autoResults.length} affectation(s)
                            générée(s).
                          </AlertDescription>
                        </Alert>

                        <div className="grid grid-cols-3 gap-4">
                          <Card className="border-l-4 border-l-green-500">
                            <CardContent className="p-4">
                              <div className="flex items-center gap-3">
                                <CheckCircle2 className="w-8 h-8 text-green-600" />
                                <div>
                                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                    {autoResults.length}
                                  </p>
                                  <p className="text-xs text-gray-600 dark:text-gray-400">
                                    Affectations
                                  </p>
                                </div>
                              </div>
                            </CardContent>
                          </Card>

                          <Card className="border-l-4 border-l-blue-500">
                            <CardContent className="p-4">
                              <div className="flex items-center gap-3">
                                <Building2 className="w-8 h-8 text-blue-600" />
                                <div>
                                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                    {new Set(autoResults.map((r) => r.siteId)).size}
                                  </p>
                                  <p className="text-xs text-gray-600 dark:text-gray-400">
                                    Terrains
                                  </p>
                                </div>
                              </div>
                            </CardContent>
                          </Card>

                          <Card className="border-l-4 border-l-indigo-500">
                            <CardContent className="p-4">
                              <div className="flex items-center gap-3">
                                <TrendingUp className="w-8 h-8 text-indigo-600" />
                                <div>
                                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                    100%
                                  </p>
                                  <p className="text-xs text-gray-600 dark:text-gray-400">
                                    Réussite
                                  </p>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </div>

                        <div className="border rounded-lg overflow-hidden">
                          <div className="bg-gray-50 dark:bg-gray-800 px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                            <p className="font-semibold text-gray-900 dark:text-gray-100">
                              Aperçu des affectations
                            </p>
                          </div>
                          <div className="max-h-[400px] overflow-y-auto">
                            {autoResults.map((result, index) => (
                              <div
                                key={result.id}
                                className={cn(
                                  "flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 last:border-0",
                                  index % 2 === 0
                                    ? "bg-white dark:bg-gray-900"
                                    : "bg-gray-50 dark:bg-gray-800"
                                )}
                              >
                                <div className="flex items-center gap-3 flex-1">
                                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-xs">
                                    {index + 1}
                                  </div>
                                  <div>
                                    <p className="font-medium text-gray-900 dark:text-gray-100">
                                      {result.studentName}
                                    </p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                      {result.siteName}
                                    </p>
                                  </div>
                                </div>
                                <Badge className="bg-green-100 text-green-700 border-green-200">
                                  <CheckCircle2 className="w-3 h-3 mr-1" />
                                  OK
                                </Badge>
                              </div>
                            ))}
                          </div>
                        </div>

                        <Separator />

                        <div className="flex justify-between">
                          <Button
                            variant="outline"
                            onClick={() => {
                              setAutoStep(1);
                              setAutoResults([]);
                            }}
                            size="lg"
                          >
                            Recommencer
                          </Button>
                          <Button
                            onClick={handleValidateAutoAssignments}
                            className="bg-green-600 hover:bg-green-700"
                            size="lg"
                          >
                            <Check className="w-4 h-4 mr-2" />
                            Valider toutes les affectations
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* Progress */}
                <div className="flex items-center justify-center gap-3 mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                  {[
                    { step: 1, label: "Paramètres" },
                    { step: 2, label: "Contraintes" },
                    { step: 3, label: "Résultats" },
                  ].map((item) => (
                    <div key={item.step} className="flex flex-col items-center gap-2">
                      <div
                        className={cn(
                          "w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all",
                          autoStep === item.step
                            ? "bg-indigo-600 text-white scale-110"
                            : autoStep > item.step
                            ? "bg-green-600 text-white"
                            : "bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                        )}
                      >
                        {autoStep > item.step ? (
                          <Check className="w-5 h-5" />
                        ) : (
                          item.step
                        )}
                      </div>
                      <p
                        className={cn(
                          "text-xs font-medium",
                          autoStep >= item.step
                            ? "text-gray-900 dark:text-gray-100"
                            : "text-gray-500 dark:text-gray-400"
                        )}
                      >
                        {item.label}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 4: Liste */}
          <TabsContent value="list" className="mt-6 space-y-4">
            <Card className="shadow-md border-gray-200 dark:border-gray-700">
              <CardContent className="p-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Select
                    value={listFilterLevel}
                    onValueChange={setListFilterLevel}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Tous">Tous les niveaux</SelectItem>
                      {LEVELS.map((level) => (
                        <SelectItem key={level} value={level}>
                          {level}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select
                    value={listFilterSpecialty}
                    onValueChange={setListFilterSpecialty}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Tous">Toutes spécialités</SelectItem>
                      {SPECIALTIES.map((spec) => (
                        <SelectItem key={spec} value={spec}>
                          {spec}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select
                    value={listFilterStatus}
                    onValueChange={setListFilterStatus}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Tous">Tous statuts</SelectItem>
                      <SelectItem value="planned">Planifié</SelectItem>
                      <SelectItem value="ongoing">En cours</SelectItem>
                      <SelectItem value="completed">Terminé</SelectItem>
                      <SelectItem value="validated">Validé</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-xl border-gray-200 dark:border-gray-700">
              <CardHeader className="border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-blue-50/30 dark:from-gray-900 dark:to-blue-900/10">
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-600" />
                  Liste Complète des Affectations
                </CardTitle>
                <CardDescription>
                  {filteredAssignments.length} résultat(s)
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <ResponsiveTable
                  columns={assignmentColumns}
                  data={filteredAssignments}
                  searchKey={["studentName", "siteName", "internshipType"]}
                  paginate={10}
                  locale="fr"
                  keyField="id"
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* MODALES */}

        {/* Modal: Affectation */}
        <Dialog open={assignmentDialog} onOpenChange={setAssignmentDialog}>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <UserPlus className="w-6 h-6 text-blue-600" />
                Affecter au terrain
              </DialogTitle>
              <DialogDescription>
                Affectez {selectedStudents.length} étudiant(s)
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-5 py-4">
              <div className="space-y-2">
                <Label className="text-sm font-semibold">
                  Étudiants sélectionnés ({selectedStudents.length})
                </Label>
                <div className="flex flex-wrap gap-2">
                  {selectedStudents.map((id) => {
                    const student = students.find((s) => s.id === id);
                    return (
                      <Badge
                        key={id}
                        className="bg-blue-100 text-blue-700 border-blue-200 px-3 py-1"
                      >
                        {student?.name}
                      </Badge>
                    );
                  })}
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <Label htmlFor="siteSelect" className="text-sm font-semibold">
                  Terrain de stage *
                </Label>
                <Select value={selectedSite} onValueChange={setSelectedSite}>
                  <SelectTrigger id="siteSelect" className="h-11">
                    <SelectValue placeholder="Sélectionnez" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredSites.map((site) => {
                      const available = site.capacity - site.currentOccupancy;
                      const canAccommodate = available >= selectedStudents.length;

                      return (
                        <SelectItem
                          key={site.id}
                          value={site.id}
                          disabled={!canAccommodate}
                        >
                          <div className="flex flex-col">
                            <span className="font-medium">
                              {site.hospital} - {site.name}
                            </span>
                            <span className="text-xs text-gray-500">
                              {available} place(s) disponible(s)
                            </span>
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-semibold">Période *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal h-11",
                        !dateRange && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {dateRange?.from ? (
                        dateRange.to ? (
                          <>
                            {format(dateRange.from, "dd MMM yyyy", { locale: fr })} -{" "}
                            {format(dateRange.to, "dd MMM yyyy", { locale: fr })}
                          </>
                        ) : (
                          format(dateRange.from, "dd MMM yyyy", { locale: fr })
                        )
                      ) : (
                        <span>Sélectionner</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <CalendarComponent
                      initialFocus
                      mode="range"
                      defaultMonth={dateRange?.from}
                      selected={dateRange}
                      onSelect={setDateRange}
                      numberOfMonths={2}
                      locale={fr}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {selectedSite && (
                <Alert className="border-blue-200 bg-blue-50 dark:bg-blue-900/20">
                  <AlertCircle className="h-4 w-4 text-blue-600" />
                  <AlertDescription className="text-sm text-blue-800 dark:text-blue-200">
                    Les étudiants seront affectés au terrain sélectionné.
                  </AlertDescription>
                </Alert>
              )}
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                variant="outline"
                onClick={() => {
                  setAssignmentDialog(false);
                  setSelectedSite("");
                }}
                className="w-full sm:w-auto"
              >
                Annuler
              </Button>
              <Button
                onClick={handleConfirmAssignment}
                disabled={!selectedSite || !dateRange?.from || !dateRange?.to}
                className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto"
              >
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Confirmer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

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