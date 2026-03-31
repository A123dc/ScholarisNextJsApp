'use client'

import React, { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { 
  FileDown,
} from 'lucide-react';
import PageHeader from '@/layout/PageHeader';
import PerformanceMetrics from './../dashboard/PerformanceMetrics';
import FiliereAnalysis from './../dashboard/FiliereAnalysis';
import DifficultUEOverview from './../dashboard/DifficultUEOverview';
import AttendanceAnalysis from './../dashboard/AttendanceAnalysis';
import AdministrativeTracking from './../dashboard/AdministrativeTracking';
import AcademicPlanning from './../dashboard/AcademicPlanning';
import { AtRiskStudent } from '@/types/dashboardType';
import DirectorAuditDashboard from './../dashboard/DirectorAuditDashboard';
import FinancialAuditDashboard from './../dashboard/FinancialAuditDashboard';
import TeacherAuditDashboard from './../dashboard/TeacherAuditDashboard';
import StudentAuditDashboard from './../dashboard/StudentAuditDashboard';
import DialogExportStudentEnrollment from './../dashboard/modal/DialogExportStudentEnrollment';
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

        <div className='p-4 md:p-6 xl:p-6 max-w-[1600px] mx-auto space-y-6 '>
            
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
