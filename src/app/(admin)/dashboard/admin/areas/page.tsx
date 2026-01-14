"use client";

import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { 
  Building2, Plus, Users, Stethoscope, 
  FilterIcon, Grid3x3, List 
} from "lucide-react";
import { InternshipAreasCards } from "@/components/features/areas/InternshipAreasCards";
import { InternshipAreasTab } from "@/components/features/areas/InternshipAreasTab"; 
import { IGetInternshipAreas, ICreateInternshipAreas, IUpdateInternshipAreas } from "@/types/internshipAreaType";
import { DialogCreateInternshipAreasModal } from "@/components/features/areas/modals/DialogCreateInternshipAreasModal";
import { Specialty } from "@/constant";
import { Combobox } from "@/components/ui/Combobox";
import PageHeader from "@/layout/PageHeader";
import StatCard from "@/components/cards/StatCard";
import ContentLayout from "@/layout/ContentLayout";
import { createInternshipSites, updateInternshipSites } from "@/actions/internshipAreasAction";
import { showToast } from "@/components/ui/showToast";
import { useInternshipAreaData } from "@/hooks/feature/feedback/areas/useInternshipAreasData";

export default function InternshipSitesManagement() {
  const { internshipAreas, setInternshipAreas, loading, refresh } = useInternshipAreaData();
  
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [createDialog, setCreateDialog] = useState(false);
  const [selectedSite, setSelectedSite] = useState<IGetInternshipAreas | null>(null);

  const [filterHospital, setFilterHospital] = useState("Tous");
  const [filterSpecialty, setFilterSpecialty] = useState("Tous");

  const uniqueHospitals = useMemo(() => {
    const names = Array.from(new Set(internshipAreas.map((s) => s.displayTerrain)));
    return ["Tous", ...names];
  }, [internshipAreas]);

  const filteredSites = useMemo(() => {
    return internshipAreas.filter((site) => {
      const matchHospital = filterHospital === "Tous" || site.displayTerrain === filterHospital;
      const matchSpecialty = filterSpecialty === "Tous" || site.service.includes(filterSpecialty);
      return matchHospital && matchSpecialty;
    });
  }, [internshipAreas, filterHospital, filterSpecialty]);

  const stats = useMemo(() => {
    return {
      total: internshipAreas.length,
      active: internshipAreas.filter((s) => s.status === "active").length, 
      totalCapacity: internshipAreas.reduce((acc, s) => acc + (s.capacity || 0), 0)
    };
  }, [internshipAreas]);

  const handleToggleStatus = (site: IGetInternshipAreas) => {
    setInternshipAreas((prev) =>
      prev.map((s) => 
        s.location_id === site.location_id 
          ? { ...s, status: s.status === "inactive" ? "active" : "inactive" } 
          : s
      )
    );
  };

  const handleSave = async (formData: Partial<ICreateInternshipAreas>): Promise<boolean> => {
    const result = await createInternshipSites(formData);

    if (result.code === "success") {
      showToast({
        variant: "success-solid",
        message: 'Terrain de Stage créé',
        description: 'Le Terrain de Stage a été créé avec succès.',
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
const handleUpdateInternshipArea = async (formData: IUpdateInternshipAreas) => {
  // Extract the ID from the form data to satisfy the second argument
  const id = formData.location_id;

  // Pass both arguments: the data object AND the id string
  const result = await updateInternshipSites(formData, id);

  if (result.code === "success") {
    showToast({
      variant: "success-solid",
      message: 'Mis à jour',
      description: 'Le terrain a été modifié avec succès.',
      position: 'top-center',
    });
    refresh();
  } else {
    showToast({
      variant: "error-solid",
      message: 'Erreur',
      description: result.error || 'Une erreur est survenue.',
      position: 'top-center',
    });
  }
};
  return (
    <div className="min-h-screen">
      <PageHeader
        title="Gestion des Terrains de Stage"
        description="Coordination et suivi des sites de stage"
        Icon={Building2}
      >
        <Button
          size="lg"
          className="gap-2 w-full sm:w-auto"
          variant={"info"}
          onClick={() => setCreateDialog(true)}
        >
          <Plus className="h-5 w-5" />
          Nouveau terrain
        </Button>
      </PageHeader>

      <div className="max-w-7xl mx-auto p-4 md:p-8 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard title="Total Terrains" value={stats.total} icon={Building2} variant="info" compact />
          <StatCard title="Actifs" value={stats.active} icon={Stethoscope} variant="success" compact />
          <StatCard title="Capacité Totale" value={stats.totalCapacity} icon={Users} variant="purple" compact />
        </div>

        <ContentLayout
          title="Filtres de recherche"
          icon={<FilterIcon className="h-6 w-6" />}
          description="Affinez la liste des terrains de stage"
          actions={
            <div className="flex items-center gap-2 border rounded-lg p-1 bg-white">
              <Button variant={viewMode === "grid" ? "default" : "ghost"} size="sm" onClick={() => setViewMode("grid")} className="h-8 w-10 p-0">
                <Grid3x3 className="w-4 h-4" />
              </Button>
              <Button variant={viewMode === "table" ? "default" : "ghost"} size="sm" onClick={() => setViewMode("table")} className="h-8 w-10 p-0">
                <List className="w-4 h-4" />
              </Button>
            </div>
          }
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Combobox 
              options={uniqueHospitals.map((h) => ({ value: h, label: h === "Tous" ? "Tous les terrain" : h }))} 
              value={filterHospital} 
              onChange={setFilterHospital} 
            />
            <Combobox
              options={[
                { value: "Tous", label: "Toutes spécialités" },
                ...Object.values(Specialty).map((spec) => ({ value: spec, label: spec })),
              ]}
              value={filterSpecialty}
              onChange={setFilterSpecialty}
            />
          </div>
        </ContentLayout>

        {viewMode === "grid" ? (
          <InternshipAreasCards
            sites={filteredSites as any} 
            setSites={setInternshipAreas as any}
            onViewAssignments={(site) => setSelectedSite(site as any)}
            onEdit={handleUpdateInternshipArea}
            onToggleStatus={handleToggleStatus as any}
            isLoading={loading}
          />
        ) : (
          <InternshipAreasTab
            sites={filteredSites as any}
            isLoading={loading}
            onEdit={(site) => { setSelectedSite(site as any); setCreateDialog(true); }} 
            onView={(site) => setSelectedSite(site as any)}
            onToggleStatus={handleToggleStatus as any}
          />
        )}

        <DialogCreateInternshipAreasModal
          isOpen={createDialog}
          onClose={() => setCreateDialog(false)}
          onSave={handleSave}
        />
      </div>
    </div>
  );
}"use client";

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
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import {
  Building2,
  Plus,
  MoreHorizontal,
  Edit,
  Power,
  Eye,
  Grid3x3,
  List,
  MapPin,
  Phone,
  Mail,
  Users,
  Stethoscope,
  Calendar,
  X,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { DateRange } from "react-day-picker";

// Types
interface InternshipSite {
  id: string;
  hospitalName: string;
  service: string;
  specialty: string;
  capacity: number;
  currentOccupancy: number;
  status: "active" | "full" | "inactive";
  supervisor: {
    name: string;
    email: string;
    phone: string;
  };
  address: string;
  availabilityPeriods: DateRange[];
  notes?: string;
  createdAt: string;
}

// Mock data
const generateMockSites = (): InternshipSite[] => [
  {
    id: "1",
    hospitalName: "CHU de Yaoundé",
    service: "Service de Cardiologie",
    specialty: "Cardiologie",
    capacity: 10,
    currentOccupancy: 8,
    status: "active",
    supervisor: {
      name: "Dr. Marie Kouam",
      email: "m.kouam@chu-yaounde.cm",
      phone: "+237 6 70 12 34 56",
    },
    address: "Avenue du Général de Gaulle, Yaoundé",
    availabilityPeriods: [
      {
        from: new Date("2025-01-15"),
        to: new Date("2025-03-15"),
      },
      {
        from: new Date("2025-04-01"),
        to: new Date("2025-06-30"),
      },
    ],
    notes: "Stage axé sur la prise en charge des pathologies cardiovasculaires",
    createdAt: "2025-01-10T10:00:00",
  },
  {
    id: "2",
    hospitalName: "Hôpital Central de Yaoundé",
    service: "Service de Pédiatrie",
    specialty: "Pédiatrie",
    capacity: 8,
    currentOccupancy: 8,
    status: "full",
    supervisor: {
      name: "Dr. Jean Nkongho",
      email: "j.nkongho@hcy.cm",
      phone: "+237 6 71 23 45 67",
    },
    address: "Rue Henri Dunant, Yaoundé",
    availabilityPeriods: [
      {
        from: new Date("2025-02-01"),
        to: new Date("2025-04-30"),
      },
    ],
    notes: "Accueil de stagiaires en pédiatrie générale et néonatologie",
    createdAt: "2025-01-08T14:30:00",
  },
  {
    id: "3",
    hospitalName: "Hôpital Général de Douala",
    service: "Service de Chirurgie",
    specialty: "Chirurgie Générale",
    capacity: 6,
    currentOccupancy: 4,
    status: "active",
    supervisor: {
      name: "Prof. Aminata Sow",
      email: "a.sow@hgd.cm",
      phone: "+237 6 72 34 56 78",
    },
    address: "Boulevard de la Liberté, Douala",
    availabilityPeriods: [
      {
        from: new Date("2025-01-20"),
        to: new Date("2025-12-31"),
      },
    ],
    createdAt: "2025-01-05T09:00:00",
  },
  {
    id: "4",
    hospitalName: "Clinique des Spécialités de Yaoundé",
    service: "Service de Radiologie",
    specialty: "Imagerie Médicale",
    capacity: 5,
    currentOccupancy: 2,
    status: "active",
    supervisor: {
      name: "Dr. Paul Essomba",
      email: "p.essomba@clinique-specialites.cm",
      phone: "+237 6 73 45 67 89",
    },
    address: "Quartier Bastos, Yaoundé",
    availabilityPeriods: [
      {
        from: new Date("2025-03-01"),
        to: new Date("2025-08-31"),
      },
    ],
    notes: "Équipement moderne avec scanner et IRM",
    createdAt: "2025-01-12T11:20:00",
  },
  {
    id: "5",
    hospitalName: "Centre Hospitalier d'Essos",
    service: "Service de Pharmacie",
    specialty: "Pharmacie Hospitalière",
    capacity: 4,
    currentOccupancy: 1,
    status: "inactive",
    supervisor: {
      name: "Pharm. Fatou Diallo",
      email: "f.diallo@ch-essos.cm",
      phone: "+237 6 74 56 78 90",
    },
    address: "Quartier Essos, Yaoundé",
    availabilityPeriods: [],
    notes: "Temporairement fermé pour rénovation",
    createdAt: "2024-12-20T08:00:00",
  },
];

const specialties = [
  "Cardiologie",
  "Pédiatrie",
  "Chirurgie Générale",
  "Imagerie Médicale",
  "Pharmacie Hospitalière",
  "Soins Infirmiers",
  "Médecine Interne",
  "Gynécologie-Obstétrique",
  "Anesthésie-Réanimation",
  "Urgences",
];

export default function InternshipSitesManagement() {
  const [sites, setSites] = useState<InternshipSite[]>(generateMockSites());
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [createDialog, setCreateDialog] = useState(false);
  const [editDialog, setEditDialog] = useState(false);
  const [assignmentsDialog, setAssignmentsDialog] = useState(false);
  const [selectedSite, setSelectedSite] = useState<InternshipSite | null>(null);

  // Filtres
  const [filterHospital, setFilterHospital] = useState("Tous");
  const [filterSpecialty, setFilterSpecialty] = useState("Tous");
  const [filterStatus, setFilterStatus] = useState("Tous");

  // Formulaire
  const [siteForm, setSiteForm] = useState<Partial<InternshipSite>>({
    hospitalName: "",
    service: "",
    specialty: "",
    capacity: 5,
    currentOccupancy: 0,
    status: "active",
    supervisor: {
      name: "",
      email: "",
      phone: "",
    },
    address: "",
    availabilityPeriods: [],
    notes: "",
  });

  const [tempDateRange, setTempDateRange] = useState<DateRange | undefined>();

  // Stats
  const stats = {
    total: sites.length,
    active: sites.filter((s) => s.status === "active").length,
    full: sites.filter((s) => s.status === "full").length,
    inactive: sites.filter((s) => s.status === "inactive").length,
    totalCapacity: sites.reduce((acc, s) => acc + s.capacity, 0),
    totalOccupancy: sites.reduce((acc, s) => acc + s.currentOccupancy, 0),
  };

  // Filtrer les sites
  const filteredSites = sites.filter((site) => {
    if (filterHospital !== "Tous" && site.hospitalName !== filterHospital)
      return false;
    if (filterSpecialty !== "Tous" && site.specialty !== filterSpecialty)
      return false;
    if (filterStatus !== "Tous" && site.status !== filterStatus) return false;
    return true;
  });

  // Créer un terrain
  const handleCreateSite = () => {
    if (
      !siteForm.hospitalName ||
      !siteForm.service ||
      !siteForm.specialty ||
      !siteForm.supervisor?.name
    ) {
    //   toast({
    //     title: "Erreur",
    //     description: "Veuillez remplir tous les champs obligatoires",
    //     variant: "destructive",
    //   });
      return;
    }

    const newSite: InternshipSite = {
      id: String(sites.length + 1),
      hospitalName: siteForm.hospitalName!,
      service: siteForm.service!,
      specialty: siteForm.specialty!,
      capacity: siteForm.capacity || 5,
      currentOccupancy: 0,
      status: "active",
      supervisor: siteForm.supervisor!,
      address: siteForm.address || "",
      availabilityPeriods: siteForm.availabilityPeriods || [],
      notes: siteForm.notes,
      createdAt: new Date().toISOString(),
    };

    setSites([newSite, ...sites]);
    setCreateDialog(false);
    resetForm();
    // toast({
    //   title: "Terrain créé",
    //   description: `Le terrain "${newSite.hospitalName}" a été créé avec succès`,
    // });
  };

  // Modifier un terrain
  const handleUpdateSite = () => {
    if (!selectedSite) return;

    setSites((prev) =>
      prev.map((s) =>
        s.id === selectedSite.id
          ? {
              ...s,
              ...siteForm,
              supervisor: siteForm.supervisor!,
            }
          : s
      )
    );

    setEditDialog(false);
    setSelectedSite(null);
    resetForm();
    // toast({
    //   title: "Terrain modifié",
    //   description: "Les modifications ont été enregistrées",
    // });
  };

  // Désactiver/Activer un terrain
  const handleToggleStatus = (site: InternshipSite) => {
    const newStatus = site.status === "inactive" ? "active" : "inactive";
    setSites((prev) =>
      prev.map((s) =>
        s.id === site.id
          ? {
              ...s,
              status: newStatus as "active" | "full" | "inactive",
            }
          : s
      )
    );
    // toast({
    //   title: newStatus === "active" ? "Terrain activé" : "Terrain désactivé",
    //   description: `Le terrain "${site.hospitalName}" a été ${
    //     newStatus === "active" ? "activé" : "désactivé"
    //   }`,
    // });
  };

  // Ouvrir le formulaire d'édition
  const handleOpenEdit = (site: InternshipSite) => {
    setSelectedSite(site);
    setSiteForm({
      hospitalName: site.hospitalName,
      service: site.service,
      specialty: site.specialty,
      capacity: site.capacity,
      currentOccupancy: site.currentOccupancy,
      status: site.status,
      supervisor: { ...site.supervisor },
      address: site.address,
      availabilityPeriods: [...site.availabilityPeriods],
      notes: site.notes,
    });
    setEditDialog(true);
  };

  // Ajouter une période de disponibilité
  const handleAddPeriod = () => {
    if (!tempDateRange?.from || !tempDateRange?.to) return;

    setSiteForm({
      ...siteForm,
      availabilityPeriods: [
        ...(siteForm.availabilityPeriods || []),
        tempDateRange,
      ],
    });
    setTempDateRange(undefined);
  };

  // Supprimer une période
  const handleRemovePeriod = (index: number) => {
    setSiteForm({
      ...siteForm,
      availabilityPeriods: siteForm.availabilityPeriods?.filter(
        (_, i) => i !== index
      ),
    });
  };

  // Reset form
  const resetForm = () => {
    setSiteForm({
      hospitalName: "",
      service: "",
      specialty: "",
      capacity: 5,
      currentOccupancy: 0,
      status: "active",
      supervisor: {
        name: "",
        email: "",
        phone: "",
      },
      address: "",
      availabilityPeriods: [],
      notes: "",
    });
    setTempDateRange(undefined);
  };

  // Colonnes du tableau
  const tableColumns: TableColumn<InternshipSite>[] = [
    {
      key: "hospitalName",
      label: "Hôpital",
      priority: "high",
      render: (_, row) => (
        <div>
          <div className="font-semibold text-gray-900 dark:text-gray-100">
            {row.hospitalName}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            {row.service}
          </div>
        </div>
      ),
    },
    {
      key: "specialty",
      label: "Spécialité",
      priority: "high",
      render: (value) => (
        <Badge className="bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700">
          {value}
        </Badge>
      ),
    },
    {
      key: "capacity",
      label: "Capacité",
      priority: "high",
      render: (_, row) => (
        <div className="space-y-1">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-gray-900 dark:text-gray-100">
              {row.currentOccupancy}/{row.capacity}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {Math.round((row.currentOccupancy / row.capacity) * 100)}%
            </span>
          </div>
          <Progress
            value={(row.currentOccupancy / row.capacity) * 100}
            className="h-2"
          />
        </div>
      ),
    },
    {
      key: "status",
      label: "Statut",
      priority: "medium",
      render: (value) => {
        const statusConfig = {
          active: {
            label: "Actif",
            color:
              "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700",
          },
          full: {
            label: "Complet",
            color:
              "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-700",
          },
          inactive: {
            label: "Inactif",
            color:
              "bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600",
          },
        };
        const config = statusConfig[value as keyof typeof statusConfig];

        return (
          <Badge className={`${config.color} border font-medium`}>
            {config.label}
          </Badge>
        );
      },
    },
    {
      key: "supervisor",
      label: "Maître de stage",
      priority: "medium",
      render: (_, row) => (
        <div>
          <div className="font-medium text-gray-900 dark:text-gray-100">
            {row.supervisor.name}
          </div>
          <div className="text-xs text-gray-500 dark:text-gray-400">
            {row.supervisor.email}
          </div>
        </div>
      ),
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
              <DropdownMenuItem onClick={() => handleOpenEdit(row)}>
                <Edit className="mr-2 h-4 w-4" />
                Éditer
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setSelectedSite(row);
                  setAssignmentsDialog(true);
                }}
              >
                <Eye className="mr-2 h-4 w-4" />
                Voir affectations
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleToggleStatus(row)}>
                <Power
                  className={`mr-2 h-4 w-4 ${
                    row.status === "inactive"
                      ? "text-green-600"
                      : "text-orange-600"
                  }`}
                />
                {row.status === "inactive" ? "Activer" : "Désactiver"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ];

  const uniqueHospitals = [
    "Tous",
    ...new Set(sites.map((s) => s.hospitalName)),
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/20 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="flex-1">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
                <Building2 className="w-6 h-6 text-white" />
              </div>
              Gestion des Terrains de Stage
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Coordination et suivi des sites de stage
            </p>
          </div>

          <Button
            onClick={() => setCreateDialog(true)}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg w-full sm:w-auto"
            size="lg"
          >
            <Plus className="w-5 h-5 mr-2" />
            Nouveau terrain
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-l-4 border-l-blue-500 shadow-md">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <Building2 className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              </div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Total Terrains
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                {stats.total}
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500 shadow-md">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <Stethoscope className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Actifs
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                {stats.active}
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-orange-500 shadow-md">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <Users className="w-8 h-8 text-orange-600 dark:text-orange-400" />
              </div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Complets
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                {stats.full}
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-indigo-500 shadow-md">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <Users className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
              </div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                Occupation
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                {stats.totalOccupancy}/{stats.totalCapacity}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Filtres et Toggle */}
        <Card className="shadow-md border-gray-200 dark:border-gray-700">
          <CardContent className="p-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Select value={filterHospital} onValueChange={setFilterHospital}>
                  <SelectTrigger className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {uniqueHospitals.map((hospital) => (
                      <SelectItem key={hospital} value={hospital}>
                        {hospital}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={filterSpecialty}
                  onValueChange={setFilterSpecialty}
                >
                  <SelectTrigger className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Tous">Toutes spécialités</SelectItem>
                    {specialties.map((spec) => (
                      <SelectItem key={spec} value={spec}>
                        {spec}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Tous">Tous statuts</SelectItem>
                    <SelectItem value="active">Actif</SelectItem>
                    <SelectItem value="full">Complet</SelectItem>
                    <SelectItem value="inactive">Inactif</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2 border rounded-lg p-1 bg-gray-100 dark:bg-gray-800">
                <Button
                  variant={viewMode === "grid" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                  className="h-8"
                >
                  <Grid3x3 className="w-4 h-4" />
                </Button>
                <Button
                  variant={viewMode === "table" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("table")}
                  className="h-8"
                >
                  <List className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Vue Grid */}
        {viewMode === "grid" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSites.map((site) => (
              <Card
                key={site.id}
                className="shadow-lg border-gray-200 dark:border-gray-700 hover:shadow-xl transition-shadow cursor-pointer"
                onClick={() => handleOpenEdit(site)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Building2 className="w-5 h-5 text-blue-600" />
                        {site.hospitalName}
                      </CardTitle>
                      <CardDescription className="mt-1">
                        {site.service}
                      </CardDescription>
                    </div>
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
                            onClick={() => handleOpenEdit(site)}
                          >
                            <Edit className="mr-2 h-4 w-4" />
                            Éditer
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedSite(site);
                              setAssignmentsDialog(true);
                            }}
                          >
                            <Eye className="mr-2 h-4 w-4" />
                            Voir affectations
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => handleToggleStatus(site)}
                          >
                            <Power
                              className={`mr-2 h-4 w-4 ${
                                site.status === "inactive"
                                  ? "text-green-600"
                                  : "text-orange-600"
                              }`}
                            />
                            {site.status === "inactive"
                              ? "Activer"
                              : "Désactiver"}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Spécialité */}
                  <div className="flex items-center gap-2">
                    <Stethoscope className="w-4 h-4 text-gray-400" />
                    <Badge className="bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300">
                      {site.specialty}
                    </Badge>
                  </div>

                  {/* Capacité */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-gray-700 dark:text-gray-300">
                        Occupation
                      </span>
                      <span className="font-semibold text-gray-900 dark:text-gray-100">
                        {site.currentOccupancy}/{site.capacity}
                      </span>
                    </div>
                    <Progress
                      value={(site.currentOccupancy / site.capacity) * 100}
                      className="h-2"
                    />
                  </div>

                  {/* Statut */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      Statut
                    </span>
                    {site.status === "active" && (
                      <Badge className="bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300">
                        Actif
                      </Badge>
                    )}
                    {site.status === "full" && (
                      <Badge className="bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300">
                        Complet
                      </Badge>
                    )}
                    {site.status === "inactive" && (
                      <Badge className="bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-300">
                        Inactif
                      </Badge>
                    )}
                  </div>

                  {/* Maître de stage */}
                  <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
                      Maître de stage
                    </p>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm">
                        <Users className="w-3.5 h-3.5 text-gray-400" />
                        <span className="font-medium text-gray-900 dark:text-gray-100">
                          {site.supervisor.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                        <Mail className="w-3.5 h-3.5" />
                        <span className="truncate">{site.supervisor.email}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                        <Phone className="w-3.5 h-3.5" />
                        <span>{site.supervisor.phone}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Vue Tableau */}
        {viewMode === "table" && (
          <Card className="shadow-xl border-gray-200 dark:border-gray-700">
            <CardHeader className="border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-blue-50/30 dark:from-gray-900 dark:to-blue-900/10">
              <CardTitle className="flex items-center gap-2 text-xl">
                <Building2 className="w-5 h-5 text-blue-600" />
                Liste des terrains de stage
              </CardTitle>
              <CardDescription>
                Vue détaillée de tous les sites disponibles
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <ResponsiveTable
                columns={tableColumns}
                data={filteredSites}
                searchKey={["hospitalName", "service", "specialty"]}
                paginate={10}
                locale="fr"
                keyField="id"
              />
            </CardContent>
          </Card>
        )}

        {/* Dialog: Créer/Éditer terrain */}
        <Dialog
          open={createDialog || editDialog}
          onOpenChange={(open) => {
            if (!open) {
              setCreateDialog(false);
              setEditDialog(false);
              setSelectedSite(null);
              resetForm();
            }
          }}
        >
          <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-xl">
                {editDialog ? (
                  <>
                    <Edit className="w-6 h-6 text-blue-600" />
                    Modifier le terrain de stage
                  </>
                ) : (
                  <>
                    <Plus className="w-6 h-6 text-blue-600" />
                    Nouveau terrain de stage
                  </>
                )}
              </DialogTitle>
              <DialogDescription>
                Remplissez les informations du site de stage
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6 py-4">
              {/* Informations générales */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-blue-600" />
                  Informations générales
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="hospitalName">Nom de l'hôpital *</Label>
                    <Input
                      id="hospitalName"
                      placeholder="Ex: CHU de Yaoundé"
                      value={siteForm.hospitalName}
                      onChange={(e) =>
                        setSiteForm({
                          ...siteForm,
                          hospitalName: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="service">Service *</Label>
                    <Input
                      id="service"
                      placeholder="Ex: Service de Cardiologie"
                      value={siteForm.service}
                      onChange={(e) =>
                        setSiteForm({ ...siteForm, service: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="specialty">Spécialité *</Label>
                    <Select
                      value={siteForm.specialty}
                      onValueChange={(value) =>
                        setSiteForm({ ...siteForm, specialty: value })
                      }
                    >
                      <SelectTrigger id="specialty">
                        <SelectValue placeholder="Sélectionnez une spécialité" />
                      </SelectTrigger>
                      <SelectContent>
                        {specialties.map((spec) => (
                          <SelectItem key={spec} value={spec}>
                            {spec}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="capacity">Capacité d'accueil *</Label>
                    <Input
                      id="capacity"
                      type="number"
                      min="1"
                      value={siteForm.capacity}
                      onChange={(e) =>
                        setSiteForm({
                          ...siteForm,
                          capacity: parseInt(e.target.value) || 5,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Adresse</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <Input
                      id="address"
                      placeholder="Adresse complète"
                      value={siteForm.address}
                      onChange={(e) =>
                        setSiteForm({ ...siteForm, address: e.target.value })
                      }
                      className="pl-10"
                    />
                  </div>
                </div>
              </div>

              {/* Contact maître de stage */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-600" />
                  Contact maître de stage
                </h3>

                <div className="space-y-2">
                  <Label htmlFor="supervisorName">Nom *</Label>
                  <Input
                    id="supervisorName"
                    placeholder="Dr. Nom Prénom"
                    value={siteForm.supervisor?.name}
                    onChange={(e) =>
                      setSiteForm({
                        ...siteForm,
                        supervisor: {
                          ...siteForm.supervisor!,
                          name: e.target.value,
                        },
                      })
                    }
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="supervisorEmail">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                      <Input
                        id="supervisorEmail"
                        type="email"
                        placeholder="email@exemple.com"
                        value={siteForm.supervisor?.email}
                        onChange={(e) =>
                          setSiteForm({
                            ...siteForm,
                            supervisor: {
                              ...siteForm.supervisor!,
                              email: e.target.value,
                            },
                          })
                        }
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="supervisorPhone">Téléphone</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                      <Input
                        id="supervisorPhone"
                        placeholder="+237 6 XX XX XX XX"
                        value={siteForm.supervisor?.phone}
                        onChange={(e) =>
                          setSiteForm({
                            ...siteForm,
                            supervisor: {
                              ...siteForm.supervisor!,
                              phone: e.target.value,
                            },
                          })
                        }
                        className="pl-10"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Périodes de disponibilité */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  Périodes de disponibilité
                </h3>

                <div className="flex gap-2">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="flex-1 justify-start">
                        <Calendar className="mr-2 h-4 w-4" />
                        {tempDateRange?.from ? (
                          tempDateRange.to ? (
                            <>
                              {format(tempDateRange.from, "dd MMM yyyy", {
                                locale: fr,
                              })}{" "}
                              -{" "}
                              {format(tempDateRange.to, "dd MMM yyyy", {
                                locale: fr,
                              })}
                            </>
                          ) : (
                            format(tempDateRange.from, "dd MMM yyyy", {
                              locale: fr,
                            })
                          )
                        ) : (
                          <span>Sélectionner une période</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <CalendarComponent
                        initialFocus
                        mode="range"
                        defaultMonth={tempDateRange?.from}
                        selected={tempDateRange}
                        onSelect={setTempDateRange}
                        numberOfMonths={2}
                        locale={fr}
                      />
                    </PopoverContent>
                  </Popover>
                  <Button
                    onClick={handleAddPeriod}
                    disabled={!tempDateRange?.from || !tempDateRange?.to}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>

                {/* Liste des périodes */}
                {siteForm.availabilityPeriods &&
                  siteForm.availabilityPeriods.length > 0 && (
                    <div className="space-y-2">
                      {siteForm.availabilityPeriods.map((period, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800"
                        >
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-blue-600" />
                            <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                              {format(period.from!, "dd MMM yyyy", {
                                locale: fr,
                              })}{" "}
                              -{" "}
                              {format(period.to!, "dd MMM yyyy", { locale: fr })}
                            </span>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemovePeriod(index)}
                          >
                            <X className="w-4 h-4 text-red-600" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  placeholder="Informations complémentaires..."
                  value={siteForm.notes}
                  onChange={(e) =>
                    setSiteForm({ ...siteForm, notes: e.target.value })
                  }
                  rows={4}
                />
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                variant="outline"
                onClick={() => {
                  setCreateDialog(false);
                  setEditDialog(false);
                  setSelectedSite(null);
                  resetForm();
                }}
                className="w-full sm:w-auto"
              >
                Annuler
              </Button>
              <Button
                onClick={editDialog ? handleUpdateSite : handleCreateSite}
                disabled={
                  !siteForm.hospitalName ||
                  !siteForm.service ||
                  !siteForm.specialty ||
                  !siteForm.supervisor?.name
                }
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 w-full sm:w-auto"
              >
                {editDialog ? (
                  <>
                    <Edit className="w-4 h-4 mr-2" />
                    Enregistrer
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 mr-2" />
                    Créer
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Dialog: Voir les affectations */}
        <Dialog open={assignmentsDialog} onOpenChange={setAssignmentsDialog}>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-xl">
                <Eye className="w-6 h-6 text-blue-600" />
                Affectations - {selectedSite?.hospitalName}
              </DialogTitle>
              <DialogDescription>
                Liste des stagiaires actuellement affectés
              </DialogDescription>
            </DialogHeader>

            <div className="py-4">
              <Alert className="border-blue-200 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-800">
                <AlertDescription className="text-sm text-blue-800 dark:text-blue-200">
                  Fonctionnalité à venir : Liste des étudiants affectés à ce
                  terrain de stage avec leurs périodes.
                </AlertDescription>
              </Alert>
            </div>

            <DialogFooter>
              <Button
                onClick={() => setAssignmentsDialog(false)}
                className="w-full sm:w-auto"
              >
                Fermer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}