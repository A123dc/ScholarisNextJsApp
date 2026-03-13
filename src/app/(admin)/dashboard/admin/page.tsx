/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
'use client'

import React, { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { 
  FileDown,
} from 'lucide-react';
import PageHeader from '@/layout/PageHeader';
import PerformanceMetrics from './dashboard/PerformanceMetrics';
import FiliereAnalysis from './dashboard/FiliereAnalysis';
import DifficultUEOverview from './dashboard/DifficultUEOverview';
import AttendanceAnalysis from './dashboard/AttendanceAnalysis';
import AdministrativeTracking from './dashboard/AdministrativeTracking';
import AcademicPlanning from './dashboard/AcademicPlanning';
import { AtRiskStudent } from '@/types/dashboardType';
import DirectorAuditDashboard from './dashboard/DirectorAuditDashboard';
import FinancialAuditDashboard from './dashboard/FinancialAuditDashboard';
import TeacherAuditDashboard from './dashboard/TeacherAuditDashboard';
import StudentAuditDashboard from './dashboard/StudentAuditDashboard';
import DialogExportStudentEnrollment from './dashboard/modal/DialogExportStudentEnrollment';
import { useFactorizedProgramStore } from "@/store/programStore";

const DashboardPerformance = () => {
  const [isEnrollmentModalOpen, setIsEnrollmentModalOpen] = useState(false);
  const { factorizedPrograms } = useFactorizedProgramStore();

  const curriculumOptions = useMemo(() => {
    const allCurriculums = (factorizedPrograms || []).flatMap((fp) => fp.curriculums || []);
    return allCurriculums.map((curr) => ({ 
      value: curr.curriculum_code, 
      label: curr.curriculum_name 
    }));
  }, [factorizedPrograms]);
 
  // Données mockées
  const filiereData = [
    { name: 'Informatique', taux: 85, objectif: 80, etudiants: 156 },
    { name: 'Gestion', taux: 76, objectif: 80, etudiants: 203 },
    { name: 'Commerce', taux: 72, objectif: 80, etudiants: 178 },
    { name: 'Marketing', taux: 68, objectif: 80, etudiants: 145 },
    { name: 'Comptabilité', taux: 81, objectif: 80, etudiants: 189 }
  ];

  const topUEDifficiles = [
    { rang: 1, code: 'UE_IDE_WORK_METHOD', intitule: 'Méthode de Travail', enseignant: 'Martin BADAWE', tauxEchec: 52, etudiants: 89 },
    { rang: 2, code: 'UE_IDE_END_SYS_1', intitule: 'Systéme Endronicien', enseignant: 'Christophe Alain MANRE', tauxEchec: 48, etudiants: 67 },
    { rang: 3, code: 'UE_IDE_NERVE_SYS_1', intitule: 'Systéme Nerveaux', enseignant: 'Angele Claire NGOUMOUE NZETCHE', tauxEchec: 45, etudiants: 123 },
    { rang: 4, code: 'UE_IDE_URIN_SYS_1', intitule: 'Systéme Urinaire', enseignant: 'Josue TEKOURCHOK MINEO', tauxEchec: 43, etudiants: 95 },
    { rang: 5, code: 'UE_IDE_DIGEST_SYS_1', intitule: 'Systéme Digestif', enseignant: 'Test Teacher', tauxEchec: 41, etudiants: 108 }
  ];

  const assiduiteParNiveau = [
    { niveau: 'L1', taux: 15.2, seuil: 10, etudiants: 45 },
    { niveau: 'L2', taux: 11.8, seuil: 10, etudiants: 32 },
    { niveau: 'L3', taux: 8.5, seuil: 10, etudiants: 18 },
    { niveau: 'M1', taux: 6.2, seuil: 10, etudiants: 12 },
    { niveau: 'M2', taux: 4.1, seuil: 10, etudiants: 7 }
  ];

  const enseignantsRetard = [
    { nom: 'Martin BADAWE', ue: 'UE_IDE_WORK_METHOD', dateLimite: '15/02/2026', joursRetard: 10 },
    { nom: 'Christophe Alain MANRE', ue: 'UE_IDE_END_SYS_1', dateLimite: '18/02/2026', joursRetard: 7 },
    { nom: 'Angele Claire NGOUMOUE NZETCHE', ue: 'UE_IDE_NERVE_SYS_1', dateLimite: '09/03/2026', joursRetard: 5 }
  ];

  const requetesEtudiantes = [
    { id: 1, etudiant: 'MAXIM ABBA', type: 'Relevé de notes', date: '21/02/2026', heures: 72 },
    { id: 2, etudiant: 'CHRISTINE AABOU', type: 'Attestation', date: '24/02/2026', heures: 96 },
    { id: 3, etudiant: 'OUMAR MAHAMAT ABBAS', type: 'Transfert dossier', date: '02/03/2026', heures: 120 }
  ];

  const tachesPedagogiques = [
    { id: 1, label: 'Valider emplois du temps Semestre 2', done: false, urgent: true },
    { id: 2, label: 'Approuver reports évaluations (5 demandes)', done: false, urgent: false },
    { id: 3, label: 'Clôturer semestre Automne 2024', done: false, urgent: true },
    { id: 4, label: 'Planifier sessions rattrapage', done: true, urgent: false }
  ];

  const evenementsCalendrier = [
    { date: '28/11/2025', type: 'examen', titre: 'Examens finaux L1-L2' },
    { date: '05/12/2025', type: 'soutenance', titre: 'Soutenances M2' },
    { date: '12/02/2026', type: 'deliberation', titre: 'Conseil pédagogique' },
    { date: '10/02/2026', type: 'examen', titre: 'Rattrapages' }
  ];


  const mockRiskStudents: AtRiskStudent[] = [...Array(10)].map((_, i) => ({
    id: i + 1,
    etudiant: `Étudiant ${i + 1}`,
    niveau: `L${Math.floor(Math.random() * 3) + 1}`,
    absences: Math.floor(Math.random() * 20) + 15,
    taux: Math.random() * 15 + 15,
}));


const notesSaisies = 142;
const evaluationsTotales = 212;

  return (
    <>
      <PageHeader 
        title='Tableau de Bord Académique' 
        description='Performance et Assiduité - Année 2024-2025'
      >
        <div className="flex items-center gap-2 md:gap-3 w-full sm:w-auto">
         <Button 
            variant="outline" 
            className="gap-2 hover:bg-white" 
            size="sm"
            onClick={() => setIsEnrollmentModalOpen(true)}
          >
            <FileDown className="h-4 w-4" />
            <span className="hidden sm:inline">Rapport</span>
          </Button>
          <Button 
            className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all" 
            size="sm"
          >
            <FileDown className="h-4 w-4" />
            Liste À Risque
          </Button>
        </div>
      </PageHeader>

        <div className='p-2 md:p-4 xl:p-6 max-w-[1600px] mx-auto space-y-6 '>
            
          {/* Section 1: Performance Académique */}
        <PerformanceMetrics/>

          {/* Audit Global*/}
        <DirectorAuditDashboard />

        {/* Finanacial Global */}
        <FinancialAuditDashboard />

        {/*  Teacher & Accademic Global */}
        <TeacherAuditDashboard/>

           {/*  Student Global */}
        <StudentAuditDashboard/>

          {/* Section 2: Analyse par Filière */}
        <FiliereAnalysis data={filiereData}/>

        
            {/* Tableau Top 5 UE */}
           <DifficultUEOverview data={topUEDifficiles} />

          {/* Section 3: Assiduité */}
         <AttendanceAnalysis
            attendanceData={assiduiteParNiveau} 
            atRiskStudents={mockRiskStudents} 
        />

          {/* Section 4: Suivi Administratif */}
            <AdministrativeTracking 
            data={{
                notes: {
                saisies: notesSaisies,
                totales: evaluationsTotales,
                retards: enseignantsRetard
                },
                requetes: requetesEtudiantes,
                taches: tachesPedagogiques
            }}
            />
         {/* Section 5: Calendrier & Planning */}
            <AcademicPlanning events={evenementsCalendrier} />
          

      </div>

     <DialogExportStudentEnrollment 
        isOpen={isEnrollmentModalOpen}
        onClose={() => setIsEnrollmentModalOpen(false)}
        curriculumOptions={curriculumOptions}
      />
    </>
  );
};

export default DashboardPerformance;













// /* eslint-disable @typescript-eslint/no-explicit-any */
// /* eslint-disable @typescript-eslint/no-unused-vars */
// 'use client'

// import React, { useState, useEffect } from 'react';
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
// import { Badge } from '@/components/ui/badge';
// import { Button } from '@/components/ui/button';
// import { Progress } from '@/components/ui/progress';
// import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
// import { 
//   TrendingUp, 
//   TrendingDown, 
//   AlertTriangle, 
//   BookOpen, 
//   Users, 
//   Calendar,
//   Mail,
//   FileDown,
//   ChevronRight,
//   Target,
//   Clock,
//   CheckCircle2,
//   BarChart3,
//   Save
// } from 'lucide-react';
// import { Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell, Line, ComposedChart} from '@/components/charts/DynamicChart';
// import PageHeader from '@/layout/PageHeader';
// import StatCard from '@/components/cards/StatCard';
// import { ResponsiveTable, TableColumn } from '@/components/tables/ResponsiveTable';
// import ContentLayout from '@/layout/ContentLayout';
// import PerformanceMetrics from './dashboard/PerformanceMetrics';
// // Définir le type d'objet pour les colonnes de ResponsiveTable
// interface UEDifficile{
//     rang: number;
//     code: string;
//     intitule: string;
//     enseignant: string;
//     tauxEchec: number;
//     etudiants: number;
// };
// interface AtRiskStudent {
//     id: number; 
//     etudiant: string; 
//     niveau: string; 
//     absences: number; 
//     taux: number; 
// }

// const DashboardPerformance = () => {
//   // const [selectedUE, setSelectedUE] = useState(null);
//   const [showAtRiskStudents, setShowAtRiskStudents] = useState(false);
  

//   const [selectedUE, setSelectedUE] = useState<{
//   rang: number;
//   code: string;
//   intitule: string;
//   enseignant: string;
//   tauxEchec: number;
//   etudiants: number;
// } | null>(null);
//   const [isDialogOpen, setIsDialogOpen] = useState(false); // État pour contrôler l'ouverture de la Dialog


//   // Données mockées
//   const kpiData = {
//     tauxReussite: { value: 78.5, trend: 2.3, previous: 76.2 },
//     moyenneGenerale: { value: 12.8, distribution: [5, 12, 28, 35, 15, 5] },
//     tauxAbandon: { value: 8.2, seuil: 10, parNiveau: { L1: 12, L2: 7, L3: 5 } },
//     ueDifficulte: { count: 7 }
//   };

//   const filiereData = [
//     { name: 'Informatique', taux: 85, objectif: 80, etudiants: 156 },
//     { name: 'Gestion', taux: 76, objectif: 80, etudiants: 203 },
//     { name: 'Commerce', taux: 72, objectif: 80, etudiants: 178 },
//     { name: 'Marketing', taux: 68, objectif: 80, etudiants: 145 },
//     { name: 'Comptabilité', taux: 81, objectif: 80, etudiants: 189 }
//   ];

//   const topUEDifficiles = [
//     { rang: 1, code: 'MAT301', intitule: 'Mathématiques Financières', enseignant: 'Dr. Kamga', tauxEchec: 52, etudiants: 89 },
//     { rang: 2, code: 'INF402', intitule: 'Algorithmes Avancés', enseignant: 'Pr. Ngoua', tauxEchec: 48, etudiants: 67 },
//     { rang: 3, code: 'ECO201', intitule: 'Microéconomie', enseignant: 'Dr. Mbida', tauxEchec: 45, etudiants: 123 },
//     { rang: 4, code: 'FIN303', intitule: 'Finance d\'Entreprise', enseignant: 'Dr. Essomba', tauxEchec: 43, etudiants: 95 },
//     { rang: 5, code: 'STA205', intitule: 'Statistiques II', enseignant: 'Pr. Fotso', tauxEchec: 41, etudiants: 108 }
//   ];

//   const assiduiteParNiveau = [
//     { niveau: 'L1', taux: 15.2, seuil: 10, etudiants: 45 },
//     { niveau: 'L2', taux: 11.8, seuil: 10, etudiants: 32 },
//     { niveau: 'L3', taux: 8.5, seuil: 10, etudiants: 18 },
//     { niveau: 'M1', taux: 6.2, seuil: 10, etudiants: 12 },
//     { niveau: 'M2', taux: 4.1, seuil: 10, etudiants: 7 }
//   ];

//   const enseignantsRetard = [
//     { nom: 'Dr. Atangana', ue: 'GES401', dateLimite: '15/11/2025', joursRetard: 10 },
//     { nom: 'Pr. Biya', ue: 'COM302', dateLimite: '18/11/2025', joursRetard: 7 },
//     { nom: 'Dr. Njoya', ue: 'MKT205', dateLimite: '20/11/2025', joursRetard: 5 }
//   ];

//   const requetesEtudiantes = [
//     { id: 1, etudiant: 'Dupont Jean', type: 'Relevé de notes', date: '22/11/2025', heures: 72 },
//     { id: 2, etudiant: 'Martin Sophie', type: 'Attestation', date: '21/11/2025', heures: 96 },
//     { id: 3, etudiant: 'Kouam Paul', type: 'Transfert dossier', date: '20/11/2025', heures: 120 }
//   ];

//   const tachesPedagogiques = [
//     { id: 1, label: 'Valider emplois du temps Semestre 2', done: false, urgent: true },
//     { id: 2, label: 'Approuver reports évaluations (5 demandes)', done: false, urgent: false },
//     { id: 3, label: 'Clôturer semestre Automne 2024', done: false, urgent: true },
//     { id: 4, label: 'Planifier sessions rattrapage', done: true, urgent: false }
//   ];

//   const evenementsCalendrier = [
//     { date: '28/11', type: 'examen', titre: 'Examens finaux L1-L2' },
//     { date: '05/12', type: 'soutenance', titre: 'Soutenances M2' },
//     { date: '12/12', type: 'deliberation', titre: 'Conseil pédagogique' },
//     { date: '18/12', type: 'examen', titre: 'Rattrapages' }
//   ];

//   const getStatusColor = (value: number, seuil: number, inverse = false) => {
//     if (inverse) {
//       return value <= seuil * 0.7 ? 'text-green-600' : value <= seuil ? 'text-orange-600' : 'text-red-600';
//     }
//     return value >= seuil * 1.1 ? 'text-green-600' : value >= seuil * 0.9 ? 'text-orange-600' : 'text-red-600';
//   };

//   const getStatusBadge = (value: number, seuil: number, inverse = false) => {
//     if (inverse) {
//       return value <= seuil * 0.7 ? 'bg-green-100 text-green-800' : value <= seuil ? 'bg-orange-100 text-orange-800' : 'bg-red-100 text-red-800';
//     }
//     return value >= seuil * 1.1 ? 'bg-green-100 text-green-800' : value >= seuil * 0.9 ? 'bg-orange-100 text-orange-800' : 'bg-red-100 text-red-800';
//   };

//   const mockRiskStudents: AtRiskStudent[] = [...Array(10)].map((_, i) => ({
//     id: i + 1,
//     etudiant: `Étudiant ${i + 1}`,
//     niveau: `L${Math.floor(Math.random() * 3) + 1}`,
//     absences: Math.floor(Math.random() * 20) + 15,
//     taux: Math.random() * 15 + 15,
// }));

// const riskColumns: TableColumn<AtRiskStudent>[] = [
//     {
//         key: "etudiant",
//         label: "Étudiant",
//         priority: 'medium',
//         render: (value) => <span className="font-medium">{value}</span>,
//     },
//     {
//         key: "niveau",
//         label: "Niveau",
//         priority: 'medium',
//         render: (value) => <span className="text-sm text-muted-foreground">{value}</span>,
//     },
//     {
//         key: "absences",
//         label: "Absences",
//         priority: 'medium',
//         render: (value) => <span className="text-sm">{value}</span>,
//     },
//     {
//         key: "taux",
//         label: "Taux",
//         priority: 'medium',
        

//         render: (value: any) => {
//             const tauxValue = typeof value === 'number' ? value : parseFloat(value as string);
//             if (isNaN(tauxValue)) {
//                 return <Badge variant="secondary">N/A</Badge>;
//             }

//             return (
//                 <Badge variant="destructive">
//                     {tauxValue.toFixed(1)}% 
//                 </Badge>
//             );
//         },
//     },
//     {
//         key: "actions",
//         label: "Actions",
//         priority: 'high', 
//         render: (_, row) => (
//             <div className="flex gap-1">
//                 <Button size="sm" variant="outline">Convoquer</Button>
//                 <Button size="sm" variant="ghost">Justifier</Button>
//             </div>
//         ),
//     },
// ];
//   //  DÉFINITION DES COLONNES POUR RESPONSIVETABLE
//  const ueColumns: TableColumn<UEDifficile>[] = [
//     {
//         key: "rang",
//         label: "#",
//         priority: 'medium',
//         render: (value) => <span className="font-medium">{value}</span>,
//     },
//     {
//         key: "code",
//         label: "UE",
//         priority: 'medium',
//         render: (_, row) => (
//             <div>
//                 <div className="font-medium">{row.code}</div>
//                 <div className="text-xs text-gray-500">{row.intitule}</div>
//             </div>
//         )
//     },
//     {
//         key: "enseignant",
//         label: "Enseignant",
//         priority: 'medium',
//         render: (value) => <span className="text-sm">{value}</span>,
//     },
//     {
//         key: "tauxEchec",
//         label: "Taux Échec",
//         priority: 'low',
//         render: (value) => (
//             <div className="text-right">
//                 <Badge variant={value > 40 ? 'destructive' : 'secondary'}>
//                     {value}%
//                 </Badge>
//             </div>
//         )
//     },
//     {
//         key: "etudiants",
//         label: "Étudiants",
//         priority: 'medium',
//         render: (value) => <span className="text-sm">{value}</span>,
//     },
//     {
//         key: "action",
//         label: "Action",
//         priority: 'high',
//         render: (_, ue) => (
//              // La Dialog est incluse dans le render de l'action
//              <Dialog open={selectedUE?.code === ue.code && isDialogOpen} onOpenChange={(open) => {
//                 if(open) {
//                     setSelectedUE(ue);
//                     setIsDialogOpen(true);
//                 } else {
//                     setSelectedUE(null);
//                     setIsDialogOpen(false);
//                 }
//              }}>
//                 <DialogTrigger asChild>
//                     <Button variant="ghost" size="sm" onClick={() => { setSelectedUE(ue); setIsDialogOpen(true); }}>
//                         <ChevronRight className="h-4 w-4" />
//                     </Button>
//                 </DialogTrigger>

//                 <DialogContent  className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">

//                     <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
//                         <DialogTitle className="text-left text-2xl font-bold text-slate-900">{ue.code} - {ue.intitule}</DialogTitle>
//                         <DialogDescription className="text-left text-sm text-slate-500 mt-1">Actions d&apos;intervention</DialogDescription>
//                     </DialogHeader>

//                       <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto">
//                         <form className="space-y-4">
//                             <div className="space-y-2">
//                                 <p><strong>Enseignant:</strong> {ue.enseignant}</p>
//                                 <p><strong>Taux d&apos;échec:</strong> <span className="text-red-600 font-bold">{ue.tauxEchec}%</span></p>
//                                 <p><strong>Étudiants concernés:</strong> {ue.etudiants}</p>
//                             </div>
//                             <div className="space-y-2">
//                                 <Button className="w-full justify-start" variant="outline">
//                                     <BookOpen className="h-4 w-4 mr-2" />
//                                     Organiser séance de soutien
//                                 </Button>
//                                 <Button className="w-full justify-start" variant="outline">
//                                     <Mail className="h-4 w-4 mr-2" />
//                                     Contacter enseignant pour analyse
//                                 </Button>
//                                 <Button className="w-full justify-start" variant="outline">
//                                     <Target className="h-4 w-4 mr-2" />
//                                     Consulter évaluations passées
//                                 </Button>
//                             </div>
//                             <DialogFooter className="p-4 border-t border-slate-200 bg-slate-50 mx-[-24px] md:mx-[-1.5rem] mt-4">
//                               <div className="flex items-center space-x-3 justify-end">
//                               <Button
//                                 variant="outline"
//                                 type="button"
//                               >
//                                 Annuler
//                               </Button>
//                               <Button
//                                 type="button"
//                                 variant="info"
//                                 className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
//                               >
//                                 <Save className="w-4 h-4 mr-2" />
//                                 Création
//                               </Button>
//                             </div>
//                             </DialogFooter>
//                         </form>
//                       </div>
//                 </DialogContent>
//             </Dialog>
//         )
//     },
// ];

// const notesSaisies = 142;
// const evaluationsTotales = 212;
// const tauxSaisie = Math.round((notesSaisies / evaluationsTotales) * 100); // 67
// const enseignantsEnRetard = enseignantsRetard.length; // 3

// const requetesEnAttente = requetesEtudiantes.length; 
// const requetesVariant = requetesEnAttente > 0 ? "danger" : "success";

// // Calculer les tâches en attente et urgentes
// const pendingTasks = tachesPedagogiques.filter(t => !t.done).length;
// const urgentTasks = tachesPedagogiques.filter(t => t.urgent && !t.done).length;
// const totalTasks = tachesPedagogiques.length;
// const taskVariant = urgentTasks > 0 ? "danger" : pendingTasks > 0 ? "warning" : "success";
// const taskValue = `${urgentTasks}/${pendingTasks}`;
//   return (
//     <>
//       <PageHeader 
//         title='Tableau de Bord Académique' 
//         description='Performance et Assiduité - Année 2024-2025'
//       >
//         <div className="flex items-center gap-2 md:gap-3 w-full sm:w-auto">
//           <Button variant="outline" className="gap-2 hover:bg-white" size="sm">
//             <FileDown className="h-4 w-4" />
//             <span className="hidden sm:inline">Rapport Performance</span>
//           </Button>
//           <Button 
//             className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all" 
//             size="sm"
//           >
//             <FileDown className="h-4 w-4" />
//             Liste À Risque
//           </Button>
//         </div>
//       </PageHeader>

//         <div className='p-2 md:p-4 xl:p-6 max-w-[1600px] mx-auto space-y-6 '>
          
//           {/* Section 1: Performance Académique */}
//           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
//             {/* Card 1: Taux de Réussite Global */}
//             <StatCard
//                 title="Taux de Réussite Global"
//                 value={`${kpiData.tauxReussite.value}%`}
//                 variant={kpiData.tauxReussite.value >= 75 ? 'success' : 'warning'} 
//                 icon={kpiData.tauxReussite.trend > 0 ? TrendingUp : TrendingDown}
//                 compact
//             >
//                 <div className="flex items-center justify-between pt-1">
//                     <p className="text-xs text-current opacity-75">vs {kpiData.tauxReussite.previous}% année précédente</p>
//                     <Badge className={getStatusBadge(kpiData.tauxReussite.value, 75, false)}>
//                         {kpiData.tauxReussite.trend > 0 ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
//                         {Math.abs(kpiData.tauxReussite.trend)}%
//                     </Badge>
//                 </div>
//             </StatCard>

//             {/* Card 2: Moyenne Générale */}
//             <StatCard
//                 title="Moyenne Générale"
//                 value={`${kpiData.moyenneGenerale.value}/20`}
//                 variant="info" 
//                 icon={BarChart3}
//                 compact
//             >
//                 <div className="space-y-3">
//                     <div className="flex gap-1 h-12 items-end mt-2">
//                         {kpiData.moyenneGenerale.distribution.map((val, idx) => (
//                             <div 
//                                 key={idx} 
//                                 className="flex-1 bg-blue-500 rounded-t" 
//                                 style={{ height: `${(val / 35) * 100}%` }}
//                                 title={`${val}% étudiants`}
//                             />
//                         ))}
//                     </div>
//                     <p className="text-xs opacity-75">Distribution par tranche de notes</p>
//                 </div>
//             </StatCard>

//             {/* Card 3: Taux d'Abandon */}
//             <StatCard
//                 title="Taux d'Abandon"
//                 value={`${kpiData.tauxAbandon.value}%`}
//                 variant={kpiData.tauxAbandon.value > kpiData.tauxAbandon.seuil ? 'danger' : 'success'} 
//                 icon={kpiData.tauxAbandon.value > kpiData.tauxAbandon.seuil ? AlertTriangle : CheckCircle2}
//                 compact
//             >
//                 {/* Détail par niveau dans les 'children' */}
//                 <div className="space-y-1">
//                     <div className="flex justify-between mb-1">
//                         <span className="text-xs opacity-75">Seuil de tolérance:</span>
//                         <Badge className={getStatusBadge(kpiData.tauxAbandon.value, kpiData.tauxAbandon.seuil, true)}>
//                             {kpiData.tauxAbandon.value > kpiData.tauxAbandon.seuil ? <AlertTriangle className="h-3 w-3 mr-1" /> : <CheckCircle2 className="h-3 w-3 mr-1" />}
//                             {kpiData.tauxAbandon.seuil}%
//                         </Badge>
//                     </div>
//                     <div className="text-xs space-y-1 text-current">
//                         <div className="flex justify-between"><span>Taux L1: {kpiData.tauxAbandon.parNiveau.L1}%</span></div>
//                         <div className="flex justify-between"><span>Taux L2: {kpiData.tauxAbandon.parNiveau.L2}%</span></div>
//                         <div className="flex justify-between"><span>Taux L3: {kpiData.tauxAbandon.parNiveau.L3}%</span></div>
//                     </div>
//                 </div>
//             </StatCard>

//             {/* Card 4: UE en Difficulté */}
//             <StatCard
//                 title="UE en Difficulté"
//                 value={kpiData.ueDifficulte.count}
//                 variant="danger"
//                 icon={AlertTriangle}
//                 compact
//             >
//                 <p className="text-xs text-current opacity-75">Taux d&apos;échec {'>'} 40%</p>
//                 <Button variant="link" className="p-0 h-auto text-current">
//                     Voir détails <ChevronRight className="h-4 w-4 ml-1" />
//                 </Button>
//             </StatCard>
//           </div>


//           {/* Section 2: Analyse par Filière */}
//           <div className="grid grid-cols-1">
//               {/* Graphique Filières */}
//               <Card>
//                 <CardHeader>
//                   <CardTitle>Taux de Réussite par Filière</CardTitle>
//                   <CardDescription>Objectif institutionnel: 80%</CardDescription>
//                 </CardHeader>
//                 <CardContent>
//                   <ResponsiveContainer width="100%" height={300}>
//                     <ComposedChart data={filiereData} layout="vertical">
//                       <CartesianGrid strokeDasharray="3 3" />
//                       <XAxis type="number" domain={[0, 100]} />
//                       <YAxis dataKey="name" type="category" width={100} />
//                       <Tooltip />
//                       <Bar dataKey="taux" radius={[0, 8, 8, 0]}>
//                         {filiereData.map((entry, index) => (
//                           <Cell key={`cell-${index}`} fill={entry.taux >= entry.objectif ? '#22c55e' : entry.taux >= entry.objectif * 0.9 ? '#f97316' : '#ef4444'} />
//                         ))}
//                       </Bar>
//                       <Line type="monotone" dataKey="objectif" stroke="#3b82f6" strokeWidth={2} strokeDasharray="5 5" dot={false} />
//                     </ComposedChart>
//                   </ResponsiveContainer>
//                 </CardContent>
//               </Card>
//           </div>
//             {/* Tableau Top 5 UE */}
//             <div className="mt-6">
//               <ContentLayout
//                 title={`Top 5 UE avec Faible Taux de Réussite`}
//                 description="Unités nécessitant une intervention">
        
//                 <ResponsiveTable<UEDifficile>
//                   columns={ueColumns}
//                   data={topUEDifficiles}
//                   searchKey={["code", "intitule", "enseignant"]} 
//                   paginate={5} 
//                   keyField="code"
//                   />
//               </ContentLayout>
//             </div>

//           {/* Section 3: Assiduité */}
//           <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
//             {/* KPIs Assiduité */}
//             <div className="lg:col-span-2 space-y-4">
//               <StatCard
//                   title="Taux d'Absentéisme Global"
//                   value="12.3%"
//                   variant="danger" 
//                   icon={AlertTriangle} 
//                   compact
//               >
//                 <div className="space-y-4 pt-1"> 
//                   <div className="flex items-center justify-between mt-2"> 
//                       <div></div> 
//                       <Badge variant="destructive" className="text-sm px-3 py-1">
//                           <AlertTriangle className="h-4 w-4 mr-1" />
//                           Au-dessus seuil
//                       </Badge>
//                   </div>
//                   <div className="space-y-2">
//                       <div className="flex justify-between text-sm">
//                           <span>Objectif: 10%</span>
//                           <span className="font-medium">Écart: +2.3%</span>
//                       </div>
//                       <Progress 
//                           value={123} 
//                           max={100} 
//                           className="h-3"
//                       /> 
//                   </div>
//               </div>
//               </StatCard>

                          
//               <StatCard
//                   title="Étudiants à Risque"
//                   value="114" 
//                   variant="danger" 
//                   icon={Users}
//                   main={false} 
//                   compact
//               >
//                   <div className="space-y-4">
//                       <p className="text-sm text-gray-500">
//                           Ont dépassé le seuil d&apos;absences autorisées
//                       </p>
//                       <Card></Card>
//                    <Dialog open={showAtRiskStudents} onOpenChange={setShowAtRiskStudents}>
//                       <DialogTrigger asChild>
//                           <Button className="w-full" variant="destructive">
//                               <AlertTriangle className="h-4 w-4 mr-2" />
//                               Voir la liste complète
//                           </Button>
//                       </DialogTrigger>
                      
//                       <DialogContent className="max-w-full">
//                           <DialogHeader>
//                               <DialogTitle>Étudiants à Risque - Absentéisme Critique</DialogTitle>
//                               <DialogDescription>114 étudiants nécessitant une intervention</DialogDescription>
//                           </DialogHeader>

                          
//                               <div className="max-h-96  overflow-y-auto overflow-x-auto">
//                                   {/* Table de la liste des étudiants à risque */}
//                                   <div className="min-w-max">
//                                   <ResponsiveTable<AtRiskStudent> 
//                                       columns={riskColumns}
//                                       data={mockRiskStudents}
//                                       searchKey={["etudiant", "niveau"]}
//                                       paginate={10} 
//                                       keyField="id"
//                                   />
//                                   </div>
//                               </div>
                         
                          
//                       </DialogContent>
//                     </Dialog>
//                   </div>
//               </StatCard>
//             </div>

//             {/* Graphique Absentéisme */}
//             <Card className="lg:col-span-3">
//               <CardHeader>
//                 <CardTitle>Absentéisme par Niveau/Promotion</CardTitle>
//                 <CardDescription>Ligne rouge: seuil acceptable (10%)</CardDescription>
//               </CardHeader>
//               <CardContent>
//                 <ResponsiveContainer width="100%" height={320}>
//                   <ComposedChart data={assiduiteParNiveau}>
//                     <CartesianGrid strokeDasharray="3 3" />
//                     <XAxis dataKey="niveau" />
//                     <YAxis />
//                     <Tooltip />
//                     <Legend />
//                     <Bar dataKey="taux" fill="#ef4444" name="Taux d'absentéisme (%)" radius={[8, 8, 0, 0]}>
//                       {assiduiteParNiveau.map((entry, index) => (
//                         <Cell key={`cell-${index}`} fill={entry.taux > entry.seuil ? '#ef4444' : '#22c55e'} />
//                       ))}
//                     </Bar>
//                     <Line type="monotone" dataKey="seuil" stroke="#dc2626" strokeWidth={2} strokeDasharray="5 5" name="Seuil acceptable" />
//                   </ComposedChart>
//                 </ResponsiveContainer>
//                 <div className="mt-4 grid grid-cols-5 gap-2 text-center text-sm">
//                   {assiduiteParNiveau.map((niveau) => (
//                     <div key={niveau.niveau} className="p-2 bg-gray-50 rounded">
//                       <div className="font-bold">{niveau.etudiants}</div>
//                       <div className="text-xs text-gray-500">étudiants</div>
//                     </div>
//                   ))}
//                 </div>
//               </CardContent>
//             </Card>
//           </div>

//           {/* Section 4: Suivi Administratif */}
//           <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

//             {/* Saisie des Notes */}
//             <Card>
//                 <CardHeader>
//                     <CardTitle className="flex items-center gap-2">
//                         <BookOpen className="h-5 w-5" />
//                         Saisie des Notes
//                     </CardTitle>
//                 </CardHeader>
//                 <CardContent className="space-y-4">
                    
//                     <StatCard
//                         title="Taux de Saisie des Notes"
//                         value={`${tauxSaisie}%`}
//                         icon={BookOpen}
//                         variant={tauxSaisie >= 75 ? "success" : "warning"} 
//                         compact={true}
//                         className="w-full"
//                     >
//                         <div className="flex flex-col gap-1">
//                             <Progress value={tauxSaisie} className="h-2" />
//                             <span className="text-xs font-medium text-slate-500">
//                                 {notesSaisies}/{evaluationsTotales} évaluations saisies
//                             </span>
//                         </div>
//                     </StatCard>

//                     <StatCard
//                         title="Enseignants en Retard"
//                         value={enseignantsEnRetard}
//                         icon={AlertTriangle}
//                         // Utiliser 'danger' si des enseignants sont en retard
//                         variant={enseignantsEnRetard > 0 ? "danger" : "success"}
//                         compact={true}
//                     >
//                         <span className="text-xs">Cliquez ci-dessous pour les rappels.</span>
//                     </StatCard>
                  
//                     <div className="space-y-2">
//                         <div className="flex justify-between items-center">
//                             {/* L'ancien badge est remplacé par le StatCard ci-dessus, on garde le titre */}
//                             <span className="text-sm font-medium">Liste des retards</span>
//                         </div>
//                         <div className="space-y-2 max-h-40 overflow-y-auto">
//                             {enseignantsRetard.map((ens, idx) => (
//                                 <div key={idx} className="text-xs p-2 bg-red-50 rounded border border-red-200">
//                                     <div className="font-medium">{ens.nom}</div>
//                                     <div className="text-gray-600">{ens.ue} - Retard: {ens.joursRetard}j</div>
//                                     <Button size="sm" variant="link" className="h-auto p-0 text-xs">
//                                         <Mail className="h-3 w-3 mr-1" />
//                                         Envoyer rappel
//                                     </Button>
//                                 </div>
//                             ))}
//                         </div>
//                     </div>
//                 </CardContent>
//             </Card>
          

//             {/* Requêtes Étudiantes */}
//             <Card>
//                 <CardHeader>
//                     <CardTitle className="flex items-center gap-2">
//                         <Clock className="h-5 w-5" />
//                         Requêtes Étudiantes
//                     </CardTitle>
//                 </CardHeader>
//                 <CardContent className="space-y-4">
                    
//                     {/* StatCard Compact pour le KPI */}
//                     <StatCard
//                         title="Requêtes en Attente"
//                         value={requetesEnAttente}
//                         icon={Clock}
//                         variant={requetesVariant}
//                         compact={true}
//                         className="w-full"
//                     >
//                         <span className="text-xs">
//                             {requetesEnAttente > 0 
//                                 ? `Dossiers non traités (${requetesEnAttente} en cours)` 
//                                 : `Toutes les requêtes sont traitées.`
//                             }
//                         </span>
//                     </StatCard>
//                     <div className="space-y-2 max-h-52 overflow-y-auto">
//                         {requetesEtudiantes.map((req) => (
//                             <div 
//                                 key={req.id} 
//                                 className="text-xs p-2 bg-red-50 rounded border border-red-200"
//                             >
//                                 <div className="font-medium text-sm">{req.etudiant}</div>
//                                 <div className="text-xs text-gray-600">{req.type}</div>
//                                 <div className="flex justify-between items-center mt-2">
//                                     {/* Utilisation de 'secondary' pour le badge Heures pour un look neutre */}
//                                     <Badge variant="secondary" className="text-xs">{req.heures}h</Badge>
//                                     <Button size="sm" variant="link" className="h-auto p-0 text-xs">
//                                         Traiter <ChevronRight className="h-3 w-3 ml-1" />
//                                     </Button>
//                                 </div>
//                             </div>
//                         ))}
                        
//                         {requetesEtudiantes.length === 0 && (
//                             <p className="text-sm text-gray-500 p-3 border rounded">
//                                 Aucune requête étudiante en attente.
//                             </p>
//                         )}
//                     </div>
//                 </CardContent>
//             </Card>


//             {/* Tâches Pédagogiques */}
//             <Card>
//                 <CardHeader>
//                     <CardTitle className="flex items-center gap-2">
//                         <CheckCircle2 className="h-5 w-5" />
//                         Tâches Pédagogiques
//                     </CardTitle>
//                 </CardHeader>
//                 <CardContent>
          
//                 {/* StatCard Compact pour le KPI */}
//                   <StatCard
//                       title="Tâches Urgentes / En Cours"
//                       value={taskValue} // Ex: 3/5 (3 urgentes sur 5 en cours)
//                       icon={Target}
//                       variant={taskVariant}
//                       compact={true}
//                       className="w-full mb-4"
//                   >
//                       <span className="text-xs">
//                           {pendingTasks} tâche(s) totale(s) en attente.
//                       </span>
//                   </StatCard>
                  
//                   {/* Liste détaillée des tâches (avec styles simplifiés) */}
//                   <div className="space-y-3 max-h-52 overflow-y-auto pr-1">
//                       {tachesPedagogiques.map((tache) => {
                          
//                           // Déterminer les classes de style pour les listes
//                           const itemClasses = tache.done 
//                               ? 'bg-gray-100 border-gray-200 hover:bg-gray-200' 
//                               : tache.urgent 
//                               ? 'bg-red-50 border-red-200 hover:bg-red-100' 
//                               : 'bg-white border-gray-200 hover:bg-gray-50';

//                           return (
//                               <div 
//                                   key={tache.id}
//                                   className={`flex items-start gap-3 p-3 rounded border cursor-pointer transition-colors ${itemClasses}`}
//                               >
//                                   <input 
//                                       type="checkbox" 
//                                       checked={tache.done}
//                                       className="mt-1"
//                                       readOnly
//                                   />
//                                   <div className="flex-1">
//                                       <div className={`text-sm ${tache.done ? 'line-through text-gray-500' : 'font-medium text-gray-900'}`}>
//                                           {tache.label}
//                                       </div>
//                                       {tache.urgent && !tache.done && (
//                                           <Badge variant="destructive" className="mt-1 text-xs">Urgent</Badge>
//                                       )}
//                                   </div>
//                                   {!tache.done && (
//                                       <ChevronRight className="h-4 w-4 text-gray-400" />
//                                   )}
//                               </div>
//                           );
//                       })}
//                   </div>
//                   </CardContent>
//             </Card>
            
//           </div>

//           {/* Section 5: Calendrier */}
//           <Card>
//             <CardHeader>
//               <CardTitle className="flex items-center gap-2">
//                 <Calendar className="h-5 w-5" />
//                 Planning & Calendrier Académique
//               </CardTitle>
//               <CardDescription>Événements à venir</CardDescription>
//             </CardHeader>
                      
//             <CardContent>
//               <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
//                 {evenementsCalendrier.map((evt, idx) => (
//                   <StatCard
//                     key={idx}
//                     title={evt.titre}
//                     value={evt.date}
//                     compact
//                     variant={
//                       evt.type === "examen"
//                         ? "info"
//                         : evt.type === "soutenance"
//                         ? "purple"
//                         : "success"
//                     }
//                   >
//                     <Badge variant="outline">
//                       {evt.type.charAt(0).toUpperCase() + evt.type.slice(1)}
//                     </Badge>
//                   </StatCard>
//                 ))}
//               </div>
//             </CardContent>
//           </Card>

          

//       </div>
//     </>
//   );
// };

// export default DashboardPerformance;