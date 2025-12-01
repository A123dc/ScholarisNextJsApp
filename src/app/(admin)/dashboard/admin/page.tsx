'use client'
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/no-unescaped-entities */
import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Building2,
  Settings,
  Shield,
  Database,
  Users,
  Key,
  Bell,
  Mail,
  Server,
  Monitor,
  HardDrive,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  Download,
  Upload,
  RefreshCw,
  Power,
  Wifi,
  Search,
  MoreHorizontal,
  Edit,
  Trash2,
  Plus,
  Eye,
  Lock,
  Unlock,
  LucideIcon,
  Zap, 
} from "lucide-react";
import StatCard from "@/components/cards/StatCard";
import PageHeader from "@/layout/PageHeader";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";

// Mappe le titre à une icône pertinente
const getStatIcon = (title: string): LucideIcon => {
    switch (title) {
        case "Utilisation serveur":
            return Server;
        case "Base de données":
            return Database;
        case "Utilisateurs connectés":
            return Users;
        case "Temps de réponse":
            return Zap; // Éclair pour la vitesse
        default:
            return Activity;
    }
};

// Mappe le statut à une variante de StatCard
type StatCardVariant = 'success' | 'danger' | 'warning' | 'info' | 'neutral' | 'purple';

const mapStatusToVariant = (status: string): StatCardVariant => {
    switch (status) {
        case "excellent":
            return 'success';
        case "normal":
            return 'info';
        // Vous pourriez ajouter 'warning' pour une utilisation élevée (ex: > 80%) ou 'danger' pour une erreur.
        default:
            return 'neutral';
    }
};

const systemStats = [
  {
    title: "Utilisation serveur",
    value: "68%",
    status: "normal",
    description: "CPU et mémoire",
  },
  {
    title: "Base de données",
    value: "2.4 GB",
    status: "normal",
    description: "Espace utilisé",
  },
  {
    title: "Utilisateurs connectés",
    value: "247",
    status: "normal",
    description: "Sessions actives",
  },
  {
    title: "Temps de réponse",
    value: "89ms",
    status: "excellent",
    description: "Moyenne 24h",
  },
];

const systemConfig = [
  {
    id: 1,
    category: "Général",
    setting: "Nom de l'établissement",
    value: "Université de Sciences de la Santé",
    type: "text",
    editable: true,
  },
  {
    id: 2,
    category: "Général",
    setting: "Année académique courante",
    value: "2023-2024",
    type: "select",
    editable: true,
  },
  {
    id: 3,
    category: "Sécurité",
    setting: "Durée session (minutes)",
    value: "120",
    type: "number",
    editable: true,
  },
  {
    id: 4,
    category: "Sécurité",
    setting: "Authentification 2FA",
    value: "Activé",
    type: "toggle",
    editable: true,
  },
  {
    id: 5,
    category: "Email",
    setting: "Serveur SMTP",
    value: "smtp.univ.fr",
    type: "text",
    editable: true,
  },
  {
    id: 6,
    category: "Email",
    setting: "Notifications automatiques",
    value: "Activé",
    type: "toggle",
    editable: true,
  },
];

const backupHistory = [
  {
    id: 1,
    date: "2024-01-20 02:00",
    type: "Complète",
    taille: "124 MB",
    statut: "Succès",
    duree: "12 min",
  },
  {
    id: 2,
    date: "2024-01-19 02:00",
    type: "Incrémentale",
    taille: "23 MB",
    statut: "Succès",
    duree: "3 min",
  },
  {
    id: 3,
    date: "2024-01-18 02:00",
    type: "Incrémentale",
    taille: "31 MB",
    statut: "Erreur",
    duree: "5 min",
    erreur: "Espace insuffisant",
  },
];

const auditLogs = [
  {
    id: 1,
    date: "2024-01-20 14:30",
    utilisateur: "admin@univ.fr",
    action: "Modification configuration",
    ressource: "Paramètres système",
    ip: "192.168.1.10",
    statut: "Succès",
  },
  {
    id: 2,
    date: "2024-01-20 10:15",
    utilisateur: "marie.dupont@rh.univ.fr",
    action: "Création utilisateur",
    ressource: "Profil enseignant",
    ip: "192.168.1.25",
    statut: "Succès",
  },
  {
    id: 3,
    date: "2024-01-20 09:45",
    utilisateur: "inconnu",
    action: "Tentative connexion",
    ressource: "Interface admin",
    ip: "203.45.67.89",
    statut: "Échec",
  },
];

const permissions = [
  {
    id: 1,
    module: "Gestion des utilisateurs",
    administrateur: true,
    rh: true,
    scolarite: false,
    enseignant: false,
    etudiant: false,
  },
  {
    id: 2,
    module: "Programmes académiques",
    administrateur: true,
    rh: false,
    scolarite: true,
    enseignant: false,
    etudiant: false,
  },
  {
    id: 3,
    module: "Gestion des notes",
    administrateur: true,
    rh: false,
    scolarite: true,
    enseignant: true,
    etudiant: false,
  },
  {
    id: 4,
    module: "Consultation dossier",
    administrateur: true,
    rh: true,
    scolarite: true,
    enseignant: false,
    etudiant: true,
  },
];

// Fonction d'affichage des icônes pour le tableau (définie dans la réponse précédente)
interface PermissionRow {
    id: number;
    module: string;
    administrateur: boolean;
    rh: boolean;
    scolarite: boolean;
    enseignant: boolean;
    etudiant: boolean;
}

interface BackupRow {
    id: number;
    date: string; // Format "YYYY-MM-DD HH:mm"
    type: string;
    taille: string;
    statut: string; // Ex: "Succès", "Erreur"
    duree: string;
    erreur?: string; // Optionnel
}

interface AuditLogRow {
    id: number;
    date: string; // Format "YYYY-MM-DD HH:mm"
    utilisateur: string;
    action: string;
    ressource: string;
    ip: string;
    statut: string; // Ex: "Succès", "Échec"
}

const getStatusColor = (statut: string) => {
    switch (statut) {
      case "Succès":
      case "normal":
      case "Activé":
        return "bg-green-100 text-green-800";
      case "Erreur":
      case "Échec":
        return "bg-red-100 text-red-800";
      case "excellent":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

const auditLogColumns: TableColumn<AuditLogRow>[] = [
    {
        key: 'date',
        label: 'Date & Heure',
        priority: 'medium',
        render: (value: string) => (
            // Affiche la date sur une ligne et l'heure sur la suivante pour une meilleure lisibilité mobile
            <div className="font-mono text-sm">
                <div className="font-medium">{new Date(value).toLocaleDateString("fr-FR")}</div>
                <div className="text-muted-foreground">{new Date(value).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</div>
            </div>
        ),
    },
    {
        key: 'utilisateur',
        label: 'Utilisateur',
        priority: 'medium',
        render: (value: string) => <div className="font-medium">{value}</div>
    },
    {
        key: 'action',
        label: 'Action',
        priority: 'high',
        render: (value: string) => <span>{value}</span>
    },
    {
        key: 'ressource',
        label: 'Ressource',
        priority: 'medium',
        render: (value: string) => <span className="text-muted-foreground">{value}</span>
    },
    {
        key: 'ip',
        label: 'Adresse IP',
        priority: 'medium',
        render: (value: string) => <span className="font-mono text-xs">{value}</span>
    },
    {
        key: 'statut',
        label: 'Statut',
        priority: 'low',
        render: (value: string) => (
            <Badge
                variant="secondary"
                className={getStatusColor(value)}
            >
                {value}
            </Badge>
        ),
    },
    // On ajoute une colonne pour d'éventuelles actions/détails
    {
        key: 'details',
        label: 'Détails',
        priority: 'medium',
        render: (_, row: AuditLogRow) => (
            <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => console.log('Voir détails du log:', row.id)}
            >
                <Eye className="h-4 w-4" />
            </Button>
        )
    }
];

const renderAccessIcon = (hasAccess: boolean) => {
    return hasAccess ? (
        <div className="flex justify-center">
            <CheckCircle className="h-4 w-4 text-green-600" />
        </div>
    ) : (
        <div className="h-4 w-4 mx-auto text-gray-300 border border-transparent" />
    );
};

// Définition des colonnes pour ResponsiveTable (définie dans la réponse précédente)
const permissionsColumns: TableColumn<PermissionRow>[] = [
    {
        key: 'module',
        label: 'Module / Fonctionnalité',
        priority: 'medium',
        // Rendu pour le module (comme titre principal)
        render: (value: string) => (
            <div className="font-medium text-gray-900 dark:text-gray-100 min-w-[150px]">
                {value}
            </div>
        ),
    },
    {
        key: 'administrateur',
        label: 'Admin',
        priority: 'medium',
        render: (value: boolean) => renderAccessIcon(value),
    },
    {
        key: 'rh',
        label: 'RH',
        priority: 'medium',
        render: (value: boolean) => renderAccessIcon(value),
    },
    {
        key: 'scolarite',
        label: 'Scolarité',
        priority: 'medium',
        render: (value: boolean) => renderAccessIcon(value),
    },
    {
        key: 'enseignant',
        label: 'Enseignant',
        priority: 'medium',
        render: (value: boolean) => renderAccessIcon(value),
    },
    {
        key: 'etudiant',
        label: 'Étudiant',
        priority: 'medium',
        render: (value: boolean) => renderAccessIcon(value),
    },
    {
        key: 'actions',
        label: 'Actions',
        priority: 'high',
        // Rendu avec DropdownMenu pour les actions
        render: (row: PermissionRow ) => (
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Actions pour {row.module}</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    
                    {/* Action par défaut: Éditer les permissions */}
                    <DropdownMenuItem 
                        onClick={() => {
                            // Ici, vous ouvrez le dialogue d'édition pour la ligne de permission
                            // Pour l'exemple, nous allons juste logger
                            console.log("Édition des permissions pour:", row.module);
                            // Vous pouvez ajouter setSelectedPermission(row) et ouvrir un Dialog dédié ici.
                        }}
                    >
                        <Edit className="mr-2 h-4 w-4" /> Modifier l'accès
                    </DropdownMenuItem>

                    {/* Exemple d'action contextuelle */}
                    {row.id === 1 && ( // Par exemple, seulement pour la gestion des utilisateurs
                        <DropdownMenuItem onClick={() => console.log("Voir les logs d'accès pour:", row.module)}>
                            <Eye className="mr-2 h-4 w-4" /> Voir Logs d'accès
                        </DropdownMenuItem>
                    )}
                </DropdownMenuContent>
            </DropdownMenu>
        ),
    },
];

// Assurez-vous que getStatusColor est définie dans AdminPage ou est accessible ici.
// Pour l'exemple, je la suppose accessible.

const backupColumns: TableColumn<BackupRow>[] = [
    {
        key: 'date',
        label: 'Date',
        priority: 'medium',
        render: (value: string) => (
             // Afficher l'heure sous la date
            <div>
                <div className="font-medium">
                    {new Date(value).toLocaleDateString("fr-FR")}
                </div>
                <div className="text-sm text-muted-foreground">
                    {new Date(value).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                </div>
            </div>
        ),
    },
    {
        key: 'type',
        label: 'Type',
        priority: 'medium',
        render: (value: string) => <span className="text-sm">{value}</span>
    },
    {
        key: 'taille',
        label: 'Taille',
        priority: 'medium',
        render: (value: string) => <span className="font-mono text-sm">{value}</span>
    },
    {
        key: 'duree',
        label: 'Durée',
        priority: 'medium',
        render: (value: string) => <span className="text-sm text-muted-foreground">{value}</span>
    },
    {
        key: 'statut',
        label: 'Statut',
        priority: 'low',
        render: (value: string, row: BackupRow) => (
            <div className="space-y-1 min-w-[100px]">
                <Badge
                    variant="secondary"
                    className={getStatusColor(value)} // Utilise la fonction getStatusColor
                >
                    {value}
                </Badge>
                {row.erreur && (
                    <div className="text-xs text-red-600 font-medium">
                        <AlertTriangle className="h-3 w-3 inline mr-1" />
                        {row.erreur}
                    </div>
                )}
            </div>
        ),
    },
    {
        key: 'actions',
        label: 'Actions',
        priority: 'high',
        render: (_, row: BackupRow) => (
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <DropdownMenuItem onClick={() => console.log('Télécharger:', row.id)}>
                        <Download className="mr-2 h-4 w-4" />
                        Télécharger
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => console.log('Restaurer:', row.id)}>
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Restaurer
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem 
                        onClick={() => console.log('Supprimer:', row.id)}
                        className="text-red-600"
                    >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Supprimer
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        ),
    },
];

export default function AdminPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isConfigDialogOpen, setIsConfigDialogOpen] = useState(false);
  const [selectedConfig, setSelectedConfig] = useState(null);


  const getStatusIcon = (statut: string) => {
    switch (statut) {
      case "Succès":
      case "normal":
      case "excellent":
        return <CheckCircle className="h-4 w-4" />;
      case "Erreur":
      case "Échec":
        return <AlertTriangle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  return (
    <>
        {/* Header */}
        <PageHeader 
          title='Administration' 
          description='Configuration système et paramètres administratifs'
        >
          <div className="flex space-x-2 overflow-x-auto scroll-smooth">
              <Button variant="outline">
                <RefreshCw className="h-4 w-4 mr-2" />
                Actualiser
              </Button>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Exporter logs
              </Button>
              <Button 
               className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all" 
               size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Configuration
              </Button>
            </div>
        </PageHeader>

      <div className='p-2 md:p-4 xl:p-6'>
        {/* System Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
            {systemStats.map((stat, index) => (
            <StatCard
            key={index}
            title={stat.title}
            value={stat.value}
            icon={getStatIcon(stat.title)}
            variant={mapStatusToVariant(stat.status)}
            compact
            className="shadow-md hover:shadow-lg transition-shadow"
            >
            <p className="text-xs text-muted-foreground">
            {stat.description}
            </p>
            </StatCard>
            ))}
        </div>

        {/* Tabs */}
        <Tabs defaultValue="dashboard" className="space-y-4">
          <TabsList className="bg-white rounded-xl border border-slate-200 p-1.5 flex flex-nowrap space-x-1 shadow-sm h-auto w-full mt-2 mb-2 overflow-x-auto">
              <TabsTrigger value="dashboard" 
                className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
              >
              Tableau de bord
              </TabsTrigger>
              <TabsTrigger value="config" 
                className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
              >
                Configuration
              </TabsTrigger>
              <TabsTrigger value="permissions" 
                className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
              >
                Permissions
              </TabsTrigger><TabsTrigger value="backup" 
                className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
              >
                Sauvegardes
              </TabsTrigger><TabsTrigger value="logs" 
                className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
              >
                Logs d'audit
              </TabsTrigger><TabsTrigger value="security" 
                className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
              >
                Sécurité
              </TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Activity className="h-5 w-5" />
                    <span>Activité système</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Connexions aujourd'hui</span>
                      <span className="font-bold">1,247</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Documents créés</span>
                      <span className="font-bold">89</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Notifications envoyées</span>
                      <span className="font-bold">156</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Erreurs système</span>
                      <span className="font-bold text-red-600">3</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Monitor className="h-5 w-5" />
                    <span>Performance</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>CPU</span>
                        <span>68%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: "68%" }}
                        ></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Mémoire</span>
                        <span>72%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-green-600 h-2 rounded-full"
                          style={{ width: "72%" }}
                        ></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Disque</span>
                        <span>45%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-yellow-600 h-2 rounded-full"
                          style={{ width: "45%" }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Configuration Tab */}
          <TabsContent value="config" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Configuration système</CardTitle>
                <CardDescription>
                  Paramètres généraux de l'application
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {systemConfig.map((config) => (
                    <div
                      key={config.id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div>
                        <div className="font-medium">{config.setting}</div>
                        <div className="text-sm text-muted-foreground">
                          {config.category}
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-sm font-medium">
                          {config.value}
                        </div>
                        {config.editable && (
                          <Button variant="outline" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Permissions Tab */}
          <TabsContent value="permissions" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Matrice des permissions</CardTitle>
                <CardDescription>
                  Gestion des accès par rôle et module
                </CardDescription>
              </CardHeader>
              <CardContent>
                  <ResponsiveTable
                    columns={permissionsColumns}
                    data={permissions as PermissionRow[]}
                    searchKey="module"
                    paginate={10}
                    locale="fr"
                    keyField="id"
                  />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Backup Tab */}
          <TabsContent value="backup" className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-medium">Sauvegardes</h3>
                <p className="text-sm text-muted-foreground">
                  Gestion des sauvegardes système
                </p>
              </div>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Nouvelle sauvegarde
              </Button>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Historique des sauvegardes</CardTitle>
              </CardHeader>
              <CardContent>
                  <ResponsiveTable
                    columns={backupColumns}
                    data={backupHistory as BackupRow[]} // Utilise vos données
                    searchKey="type" 
                    paginate={10} 
                    locale="fr"
                    keyField="id"
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Logs Tab */}
          <TabsContent value="logs" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Logs d'audit</span> 
                </CardTitle>
                <CardDescription>
                  Traçabilité des actions administratives
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveTable
                columns={auditLogColumns}
                data={auditLogs as AuditLogRow[]}
                searchKey="action" // Recherche par action ou utilisateur
                paginate={20} 
                locale="fr"
                keyField="id"
            />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Shield className="h-5 w-5" />
                    <span>Paramètres de sécurité</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">Authentification 2FA</div>
                        <div className="text-sm text-muted-foreground">
                          Obligatoire pour les admins
                        </div>
                      </div>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">Verrouillage auto</div>
                        <div className="text-sm text-muted-foreground">
                          Après 3 tentatives
                        </div>
                      </div>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">Logs d'audit</div>
                        <div className="text-sm text-muted-foreground">
                          Enregistrement complet
                        </div>
                      </div>
                      <Switch defaultChecked />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <AlertTriangle className="h-5 w-5" />
                    <span>Alertes sécurité</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                      <div>
                        <div className="font-medium text-red-800">
                          Tentatives de connexion suspectes
                        </div>
                        <div className="text-sm text-red-600">
                          3 tentatives depuis 203.45.67.89
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        <Lock className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                      <div>
                        <div className="font-medium text-yellow-800">
                          Certificat SSL expire bientôt
                        </div>
                        <div className="text-sm text-yellow-600">
                          Expiration dans 15 jours
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        <RefreshCw className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
