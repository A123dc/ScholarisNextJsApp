/* eslint-disable react/no-unescaped-entities */
/* eslint-disable @typescript-eslint/no-unused-vars */
'use client'

import { useCallback, useEffect, useState, useMemo } from "react";
import { useParams } from "next/navigation";
import { useRouter } from "@bprogress/next/app";
import { PDFDownloadLink } from '@react-pdf/renderer';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  GraduationCap,
  Calendar,
  FileText,
  Code,
  BookOpen,
  ListOrdered,
  CalendarDays,
  Power,
  Settings,
  AlertCircle,
  Users,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { getStatusColor, formatDateToText } from "@/lib/utils";
import { getCurriculumDetail, getListAcademicYearsSchedulesForCurriculum, getSemesterForCurriculum } from "@/actions/programsAction";
import { IAcademicYearsSchedulesForCurriculum, IGetCurriculumDetail, IGetTrainingSequenceForCurriculum } from "@/types/programTypes";
import { showToast } from "@/components/ui/showToast";
import { DialogCreateAcademicYearSchedule } from "@/components/features/planification/Modal/DialogCreateAcademicYearSchedule";
import { ICreateAcademicYearSchedules, ICreateValidationRule } from "@/types/planificationType";
import { createAcademicYearSchedule, createValidationRule } from "@/actions/planificationAction";
import { useAcademicYearStore } from "@/store/useAcademicYearStore";
import { DialogCreateValidationRule } from "@/components/features/planification/DialogCreateValidationRule";
import PageHeader from "@/layout/PageHeader";
import ContentLayout from "@/layout/ContentLayout";
import { getCurriculumnEnrollments } from "@/actions/studentAction";
import { IGetEnrolledStudent } from "@/types/userType";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import { Avatar } from "@/components/custom-ui/Avatar";
import { EnrolledStudentsPDF } from "@/components/pdf/Enrolledstudentspdf";


import { Plus, MoreHorizontal, } from 'lucide-react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { ConfirmActionDialog } from "@/components/ConfirmActionDialog";
import { PrepareSequentialExamReport, PrepareFinalExamReport} from "@/actions/programsAction";
import { PublishFinalResults } from '@/actions/programsAction';
import { PublishFinalResultsPayload, Verdict } from '@/types/programTypes';

// Composant de chargement
const LoadingCard = () => (
  <Card className="animate-pulse">
    <CardHeader>
      <div className="h-6 bg-gray-200 rounded w-3/4"></div>
      <div className="h-4 bg-gray-200 rounded w-1/2 mt-2"></div>
    </CardHeader>
    <CardContent>
      <div className="space-y-3">
        <div className="h-4 bg-gray-200 rounded w-full"></div>
        <div className="h-4 bg-gray-200 rounded w-5/6"></div>
        <div className="h-4 bg-gray-200 rounded w-4/6"></div>
      </div>
    </CardContent>
  </Card>
);

// Composant de chargement principal
const LoadingPage = () => (
  <div className="min-h-screen bg-background">
    <div className="space-y-4 sm:space-y-6">
      {/* Header Loading */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 sm:px-6 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="h-10 w-20 bg-gray-200 rounded animate-pulse"></div>
              <div className="space-y-2">
                <div className="h-8 bg-gray-200 rounded w-64 animate-pulse"></div>
                <div className="h-6 bg-gray-200 rounded w-20 animate-pulse"></div>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-2">
              <div className="h-10 w-40 bg-gray-200 rounded animate-pulse"></div>
              <div className="h-10 w-28 bg-gray-200 rounded animate-pulse"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Content Loading */}
      <main className="container mx-auto px-4 sm:px-6 pb-8">
        <div className="space-y-6 sm:space-y-8">
          <LoadingCard />
          <LoadingCard />
        </div>
      </main>
    </div>
  </div>
);

// Composant pour l'état vide des horaires académiques
const EmptyAcademicSchedules = ({ onPlanClick }: { onPlanClick: () => void }) => (
  <div className="text-center py-12">
    <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
      <CalendarDays className="w-12 h-12 text-gray-400" />
    </div>
    <h3 className="text-lg font-medium text-gray-900 mb-2">
      Aucun horaire académique planifié
    </h3>
    <p className="text-gray-500 max-w-md mx-auto mb-6">
      Il n'y a pas encore d'horaires académiques associés à ce curriculum. 
      Commencez par planifier les séquences pour créer votre premier horaire.
    </p>
    <Button 
      onClick={onPlanClick}
      className="inline-flex items-center gap-2"
      variant='info'
    >
      <CalendarDays className="w-4 h-4" />
      Planifier les séquences
    </Button>
  </div>
);


export default function EnrollmentDetailPage() {
    const params = useParams();
    const router = useRouter();
    const programCode = params.programId as string;
    
    const [curriculum, setCurriculum] = useState<IGetCurriculumDetail | null>(null);
    const [sequenceList, setSequenceList] = useState<IGetTrainingSequenceForCurriculum []>([]);
    const [enrolledStudents, setEnrolledStudents] = useState<IGetEnrolledStudent[]>([]);
    const [isCreateAcademicYearScheduleDialogOpen, setIsCreateAcademicYearScheduleDialogOpen] = useState(false);
    const [isCreateValisationRuleDialogOpen, setIsCreateValisationRuleDialogOpen] = useState(false);
    const [currentAcademicYear, setCurrentAcademicYear] = useState('');
    const [academicYearsSchedulesForCurriculumList, setAcademicYearsSchedulesForCurriculumList] = useState<IAcademicYearsSchedulesForCurriculum[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { academicYears, selectedAcademicYear } = useAcademicYearStore();

    const [isReportDialogOpen, setIsReportDialogOpen] = useState(false);
    const [isReportLoading, setIsReportLoading] = useState(false);

    const [isFinalReportDialogOpen, setIsFinalReportDialogOpen] = useState(false);
    const [isFinalReportLoading, setIsFinalReportLoading] = useState(false);

    const [isPublishFinalResultsDialogOpen, setIsPublishFinalResultsDialogOpen] = useState(false);
    const [isPublishingResults, setIsPublishingResults] = useState(false);
    const [finalVerdictsList, setFinalVerdictsList] = useState<Verdict[]>([]); 

    // SEQUENTIAL EXAM HANDLER FUNCTION 
const handlePrepareSequentialReport = async () => {
    setIsReportLoading(true);
    console.log('Starting sequential exam report preparation...');

     console.log('Validation Data Check:', {
        curriculum: curriculum,
        selectedAcademicYear: selectedAcademicYear,
    });

    if (!curriculum || !selectedAcademicYear) {
         showToast({
            variant: "error-solid",
            message: "Paramètres de base manquants",
            description: "Curriculum ou Année Académique non sélectionné(e).",
            position: 'top-center',
        });
        setIsReportLoading(false);
        setIsReportDialogOpen(false);
        return;
    }
    
    const currentSchedule = academicYearsSchedulesForCurriculumList.find(
        (schedule) => schedule.academic_year_code === selectedAcademicYear
    );

     console.log('Validation Data Check:', {
        currentSchedule
    });

    if (!currentSchedule) {
        showToast({
            variant: "error-solid",
            message: "Horaire non trouvé",
            description: "Aucun horaire (schedule) n'est associé à cette année académique pour ce curriculum.",
            position: 'top-center',
        });
        setIsReportLoading(false);
        setIsReportDialogOpen(false);
        return;
    }
    
    const params = {
        academic_year_code: selectedAcademicYear, 
        curriculum_code: curriculum.curriculum_code, 
        schedule_code: currentSchedule.schedule_code,
        type: "PREPARE_SEQUENTIAL_MODULE" as const, 
    };
    
    try {
        const results = await PrepareSequentialExamReport(params);

        if (results.code === 'success') {
            showToast({
                variant: "success-solid",
                message: `Rapport préparé`,
                description: `Le rapport d'examen séquentiel pour ${curriculum.curriculum_name} est prêt.`, 
                position: 'top-center',
            });
            setIsReportDialogOpen(false);
        } else {
            showToast({
                variant: "error-solid",
                message: "Échec de la préparation",
                description: results.error ?? "Une erreur est survenue lors de la préparation du rapport.",
                position: 'top-center',
            });
        }
    } catch (error) {
        console.error('API Error:', error);
        showToast({
            variant: "error-solid",
            message: "Erreur Système",
            description: "Une erreur réseau ou inattendue s'est produite lors de l'appel d'API.",
            position: 'top-center',
        });
    } finally {
        setIsReportLoading(false);
    }
};
    const handleOpenSequentialReportDialog = () => {
        setIsReportDialogOpen(true);
    };


//  FINAL EXAM HANDLER FUNCTION 
const handlePrepareFinalReport = async () => {
    setIsFinalReportLoading(true);
    console.log('Starting final exam report preparation...');

     console.log('Validation Data Check:', {
        curriculum: curriculum,
        selectedAcademicYear: selectedAcademicYear,
    });

    // 1. Null/Undefined Check
    if (!curriculum || !selectedAcademicYear) {
         showToast({
             variant: "error-solid",
             message: "Paramètres de base manquants",
             description: "Curriculum ou Année Académique non sélectionné(e).",
             position: 'top-center',
         });
         setIsFinalReportLoading(false);
         setIsFinalReportDialogOpen(false);
         return;
    }

    const params = {
        academic_year_code: selectedAcademicYear, 
        curriculum_code: curriculum.curriculum_code, 
        type: "DOMAIN" as const, 
    };
    
    try {
        const results = await PrepareFinalExamReport(params);

        if (results.code === 'success') {
            showToast({
                variant: "success-solid",
                message: `Rapport final préparé`,
                description: `Le rapport d'examen final pour ${curriculum.curriculum_name} est prêt.`, 
                position: 'top-center',
            });
            setIsFinalReportDialogOpen(false);
        } else {
            showToast({
                variant: "error-solid",
                message: "Échec de la préparation du rapport final",
                description: results.error ?? "Une erreur est survenue lors de la préparation.",
                position: 'top-center',
            });
        }
    } catch (error) {
        console.error('Final Report API Error:', error);
        showToast({
            variant: "error-solid",
            message: "Erreur Système",
            description: "Une erreur réseau ou inattendue s'est produite lors de l'appel d'API.",
            position: 'top-center',
        });
    } finally {
        setIsFinalReportLoading(false);
    }
};
//  CLICK HANDLER to open the final report FOR DROPDOWN ITEM 
const handleOpenFinalReportDialog = () => {
    setIsFinalReportDialogOpen(true);
};


// PUBLISH FINAL RESULT HANDLER FUNCTION, CORE LOGIC to execute the publication
const handlePublishFinalResults = async () => {
    setIsPublishingResults(true);
    console.log('Starting execution of PublishFinalResults...');

    console.log('Validation Data Check:', {
        curriculum: curriculum,
        selectedAcademicYear: selectedAcademicYear,
        finalVerdictsListLength: finalVerdictsList.length
    });
    // Final validation of necessary variables
    if (!curriculum || !selectedAcademicYear || finalVerdictsList.length === 0) {
        showToast({
            variant: "error-solid",
            message: "Paramètres incomplets",
            description: "Les codes Curriculum ou Année Académique sont manquants, ou la liste des verdicts est vide.",
            position: 'top-center',
        });
        setIsPublishingResults(false);
        setIsPublishFinalResultsDialogOpen(false);
        return;
    }

    const params: PublishFinalResultsPayload = {
        academic_year_code: selectedAcademicYear,
        curriculum_code: curriculum.curriculum_code,
        verdicts: finalVerdictsList, 
    };

    try {
        const results = await PublishFinalResults(params);

        if (results.code === 'success') {
            showToast({
                variant: "success-solid",
                message: `Publication réussie`,
                description: `Les résultats finaux pour ${curriculum.curriculum_name} ont été publiés.`,
                position: 'top-center',
            });
        } else {
            showToast({
                variant: "error-solid",
                message: "Échec de la publication",
                description: results.error ?? "Une erreur est survenue lors de la publication des résultats.",
                position: 'top-center',
            });
        }
        setIsPublishFinalResultsDialogOpen(false);

    } catch (error) {
        console.error('Publish Final Results Execution Error:', error);
        showToast({
            variant: "error-solid",
            message: "Erreur Système",
            description: "Problème réseau ou inattendu lors de la publication.",
            position: 'top-center',
        });
    } finally {
        setIsPublishingResults(false);
    }
};
const handleOpenPublishFinalResultsDialog = () => {
    setIsPublishFinalResultsDialogOpen(true);
};


    // Table columns for enrolled students
    const enrolledStudentsColumns = useMemo<TableColumn<IGetEnrolledStudent>[]>(() => [
        {
            key: "first_name",
            label: "Étudiant",
            priority: 'medium',
            render: (_, data) => (
            <div className="flex items-center gap-3">
                <Avatar
                fallback={`${data.first_name} ${data.last_name}`}
                variant={"info"}
                className="hidden md:flex"
                />
                <div>
                <div className="font-semibold text-gray-900">
                    {data.first_name} {data.last_name}
                </div>
                <div className="text-sm text-gray-500">{data.student_number}</div>
                </div>
            </div>
            ),
        },
        {
            key: 'gender',
            label: 'Genre',
            priority: 'medium',
        },
        {
            key: 'enrollment_date',
            label: 'Date d\'inscription',
            priority: 'medium',
            render: (value) => formatDateToText(value),
        },
        {
            key: 'status_code',
            label: 'Statut',
            priority: 'low',
            render: (value) => (
                <Badge className={getStatusColor(value)} variant="secondary">
                    {value}
                </Badge>
            ),
        },
        {
            key: 'inscription_paid',
            label: 'Frais payés',
            priority: 'high',
            render: (value) => (
                <div className="flex items-center gap-2">
                    {value ? (
                        <>
                            <CheckCircle className="w-4 h-4 text-green-600" />
                            <span className="text-green-600 font-medium">Oui</span>
                        </>
                    ) : (
                        <>
                            <XCircle className="w-4 h-4 text-red-600" />
                            <span className="text-red-600 font-medium">Non</span>
                        </>
                    )}
                </div>
            ),
        },
    ], []);

    const handlePlanSequences = async (aysList: ICreateAcademicYearSchedules[]) => {
        console.log('aysList', aysList);
        const results = await Promise.all(
            aysList.map((ays) => createAcademicYearSchedule(ays))
        );

        const allSuccess = results.every(r => r.code === "success");

        if (allSuccess) {
            setIsCreateAcademicYearScheduleDialogOpen(false);
            showToast({
                variant: "success-solid",
                message: `Semestre(s) planifié(s) avec succès`,
                description: `Les ${aysList.length} semestre(s) de l'année academique ${academicYears.find(ay => ay.academic_year_code === aysList[0].academic_year_code)?.year_code} ont été planifié(s).`,
                position: 'top-center',
            });
            loadApplicationDetails();
        } else {
            showToast({
                variant: "error-solid",
                message: "Impossible de créer le domaine",
                description: "Au moins un semestre n'a pas pu être créé",
                position: 'top-center',
            });
            await loadApplicationDetails();
            return true;
        }

        return false;
    };


    const handleCreateValidationRule = async (data: ICreateValidationRule) => {
        console.log('handleCreateValidationRule.payload', data);

        const results = await createValidationRule(data);


        if (results.code == 'success') {
            setIsCreateAcademicYearScheduleDialogOpen(false);
            showToast({
                variant: "success-solid",
                message: `Affectuée avec succès`,
                description: `Règle de calcul pour la filière ${curriculum?.curriculum_name} enregistré avec succès.`,
                position: 'top-center',
            });
            // Recharger les données après création
            loadApplicationDetails();
            setIsCreateValisationRuleDialogOpen(false)
        } else {
            showToast({
                variant: "error-solid",
                message: "Impossible de créer la règle de calcul",
                description: results.error ?? "Une erreur est survenue lors de la création de la règle de calcul, essayez encore ou veuillez contacter l'administrateur",
                position: 'top-center',
            });
            await loadApplicationDetails();
            return true;
        }

        return false;
    };

    const loadApplicationDetails = useCallback(async () => {
        try {
            if(selectedAcademicYear) {
                setIsLoading(true);
                const result = await getCurriculumDetail(programCode);
                const sequenceListResult = await getSemesterForCurriculum(programCode);
                const historic = await getListAcademicYearsSchedulesForCurriculum(programCode);
                const enrolledStudents = await getCurriculumnEnrollments(programCode, selectedAcademicYear);
                console.log('-->Payload', selectedAcademicYear, programCode)
                console.log('-->enrolledStudents', enrolledStudents)
                console.log('historic', historic);

                if (result.code === "success" && sequenceListResult.code === "success" && historic.code === "success" && enrolledStudents.code === "success") {
                    console.log("result", result);
                    console.log("sequenceListResult", sequenceListResult);
                    setCurriculum(result.data.body);
                    setSequenceList(sequenceListResult.data.body as IGetTrainingSequenceForCurriculum []);
                    setAcademicYearsSchedulesForCurriculumList(historic.data.body);
                    setEnrolledStudents(enrolledStudents.data.body);
                } else {
                    showToast({
                        variant: "error-solid",
                        message: "Erreur lors du chargement des détails",
                        description:result.error ?? "Une erreur est survenue lors du chargement des détails, essayez encore ou veuillez contacter l'administrateur",
                        position: 'top-center',
                    });
                    router.push("/dashboard/admin/programs");
                }
            }
        } catch (error) {
            showToast({
                variant: "error-solid",
                message: "Erreur lors du chargement",
                description: "Une erreur inattendue s'est produite",
                position: 'top-center',
            });
        } finally {
            setIsLoading(false);
        }
    }, [programCode, router, selectedAcademicYear]);

    const handleGoBack = () => {
        console.log('Navigation vers /dashboard/admin/programs');
        router.push("/dashboard/admin/programs");
    }

    const handleDeactivate = () => {
        console.log('Désactiver le curriculum');
    };

    const handlePlanRules = (academic_year_code: string) => {
        setCurrentAcademicYear(academic_year_code);
        setIsCreateValisationRuleDialogOpen(true)
    }

    useEffect(() => {
        loadApplicationDetails();
    }, [programCode, loadApplicationDetails]);

    function groupSchedulesByAcademicYear(
        schedules: IAcademicYearsSchedulesForCurriculum[]
        ): IAcademicYearsSchedulesForCurriculum[][] {
        const grouped = schedules.reduce((accumulator, currentSchedule) => {
            const { academic_year_code } = currentSchedule;
            
            if (!accumulator[academic_year_code]) {
            accumulator[academic_year_code] = [];
            }

            accumulator[academic_year_code].push(currentSchedule);

            return accumulator;
        }, {} as Record<string, IAcademicYearsSchedulesForCurriculum[]>);

        return Object.values(grouped);
    }

    if (isLoading) {
        return <LoadingPage />;
    }

    if (!curriculum || !sequenceList) {
        return (
            <div className="min-h-screen bg-background">
                <div className="container mx-auto p-4 sm:p-6">
                    <Card>
                        <CardContent className="flex flex-col items-center justify-center h-64 text-center">
                            <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 mb-2">
                                Données non disponibles
                            </h3>
                            <p className="text-muted-foreground mb-4">
                                Aucune donnée de curriculum disponible pour ce programme.
                            </p>
                            <Button onClick={handleGoBack} variant="outline">
                                Retour à la liste des programmes
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    const groupedSchedules = groupSchedulesByAcademicYear(academicYearsSchedulesForCurriculumList);

    return (
        <>
            <PageHeader
                title={curriculum.curriculum_name}
                backLabel="Maquettes"
                backUrl="/dashboard/admin/programs"
                loading={isLoading}
                // status={
                //     <Badge className={`mr-0 sm:mr-4 ${getStatusColor(curriculum.status_code)}`} variant="secondary">
                //         {curriculum.status_code}
                //     </Badge>
                // }
            >
                <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4">

                    <Badge className={`mr-0 sm:mr-4 ${getStatusColor(curriculum.status_code)}`} variant="secondary">
                        {curriculum.status_code}
                    </Badge>
                    <div className="flex gap-1 mt-2 sm:mt-0">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                            <Button
                                variant="ghost"
                                className="h-7 w-7 p-4"
                            >
                                <MoreHorizontal className="h-4 w-7" />
                            </Button>
                            </DropdownMenuTrigger>

                            <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuItem onClick={() => setIsCreateAcademicYearScheduleDialogOpen(true)}>
                                    <CalendarDays className="mr-2 h-4 w-4" />
                                    Planifier les séquences
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={handleDeactivate}>
                                    <Power className="mr-2 h-4 w-4" />
                                    Désactiver
                                </DropdownMenuItem>
                                <DropdownMenuItem onSelect={handleOpenSequentialReportDialog}>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Préparer le rapport d’examen séquentiel
                                </DropdownMenuItem>
                                <DropdownMenuItem onSelect={handleOpenFinalReportDialog}>
                                    <Plus className="mr-2 h-4 w-4" />
                                    réparer le rapport d’examen final
                                </DropdownMenuItem>
                                {/* <DropdownMenuItem onSelect={handleOpenPublishFinalResultsDialog}>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Publier les résultats finaux
                                </DropdownMenuItem> */}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            </PageHeader>
            
            <main className="container mx-auto px-4 sm:px-6 py-6">
                <div className="space-y-6 sm:space-y-5">
                    {/* Informations générales */}
                    <ContentLayout
                        title="Informations générales"
                        description="Détails du curriculum et informations administratives"
                        
                    >
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Colonne de gauche */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <Code className="h-4 w-4 text-gray-500 flex-shrink-0" />
                                    <div className="flex-1">
                                        <p className="otf font-medium text-gray-900">Code Curriculum</p>
                                        <p className="otf text-gray-600 mt-0.5">
                                            {curriculum.curriculum_code}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <BookOpen className="h-4 w-4 text-gray-500 flex-shrink-0" />
                                    <div className="flex-1">
                                        <p className="otf font-medium text-gray-900">Code Programme</p>
                                        <p className="otf text-gray-600 mt-0.5">
                                            {curriculum.program_code}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Colonne de droite */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <GraduationCap className="h-4 w-4 text-gray-500 flex-shrink-0" />
                                    <div className="flex-1">
                                        <p className="otf font-medium text-gray-900">Niveau d'études</p>
                                        <p className="otf text-gray-600 mt-0.5">
                                            {curriculum.study_level}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <Calendar className="h-4 w-4 text-gray-500 flex-shrink-0" />
                                    <div className="flex-1">
                                        <p className="otf font-medium text-gray-900">Date de création</p>
                                        <p className="otf text-gray-600 mt-0.5">
                                            {formatDateToText(curriculum.created_at)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Section séparée pour les statistiques */}
                        <div className="border-t border-gray-100 mt-6 pt-4">
                            <div className="flex items-center gap-3">
                                <div className="h-8 w-8 rounded-lg bg-blue-50 flex items-center justify-center">
                                    <span className="otf font-semibold text-blue-600">
                                        {sequenceList.length}
                                    </span>
                                </div>
                                <div>
                                    <p className="otf font-medium text-gray-900">Séquences</p>
                                    <p className="text-sm text-gray-500">Nombre total de séquence</p>
                                </div>
                            </div>
                        </div>
                    </ContentLayout>

                    {/* Séquences de formation */}
                    <ContentLayout
                        title="Horaires Académiques"
                        
                        actions={
                            groupedSchedules.length > 0 && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setIsCreateAcademicYearScheduleDialogOpen(true)}
                                    className="flex items-center gap-1.5"
                                >
                                    <CalendarDays className="h-3.5 w-3.5" />
                                    Planifier
                                </Button>
                            )
                        }
                    >
                        {groupedSchedules.length === 0 ? (
                            <EmptyAcademicSchedules onPlanClick={() => setIsCreateAcademicYearScheduleDialogOpen(true)} />
                        ) : (
                            <div className="space-y-2">
                                {groupedSchedules.map((schedulesForYear) => {
                                    const academicYear = schedulesForYear[0];

                                    return (
                                        <div
                                            key={academicYear.academic_year_code}
                                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors"
                                        >
                                            <div className="flex items-center gap-2 flex-1 min-w-0">
                                                <Badge className={getStatusColor(academicYear.academic_year_status)} variant="outline">
                                                    {academicYear.academic_year_status}
                                                </Badge>
                                                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 min-w-0 flex-1">
                                                    <span className="font-medium text-gray-900 text-sm truncate">
                                                        {academicYear.academic_year_name}
                                                    </span>
                                                    <span className="text-gray-500 text-xs">
                                                        ({schedulesForYear.length} séquence{schedulesForYear.length > 1 ? 's' : ''})
                                                    </span>
                                                </div>
                                            </div>
                                            {academicYear.academic_year_status === "IN_PROGRESS" && (
                                                <Button
                                                    className="inline-flex items-center gap-2"
                                                    variant='outline'
                                                    onClick={() => handlePlanRules(academicYear.academic_year_code)}
                                                >
                                                    <Settings className="h-3.5 w-3.5" />
                                                    <span className="text-xs">Règles</span>
                                                </Button>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </ContentLayout>

                    {/* Enrolled Students */}
                    <ContentLayout
                        title="Étudiants inscrits"
                        description={`Liste des étudiants inscrits pour l'année académique ${selectedAcademicYear}`}
                        actions={
                            enrolledStudents.length > 0 && (
                                <PDFDownloadLink
                                    document={
                                        <EnrolledStudentsPDF
                                            students={enrolledStudents}
                                            curriculumName={curriculum?.curriculum_name || ''}
                                            academicYear={selectedAcademicYear || ''}
                                            institutionName="Ecole privée de formation des professionnels de la santé de meiganga"
                                            ministryName="Ministère de la Santé Publique"
                                            hymn="Le travail est la clé du succès"
                                            // logoUrl="/path/to/institution-logo.png"
                                            // ministryLogoUrl="/path/to/ministry-logo.png"
                                        />
                                    }
                                    fileName={`Liste_Etudiants_${curriculum?.curriculum_code}_${selectedAcademicYear}.pdf`}
                                >
                                    {({ loading }) => (
                                        <Button
                                            variant="info"
                                            size="sm"
                                            disabled={loading}
                                            className="flex items-center gap-2"
                                        >
                                            <FileText className="h-4 w-4" />
                                            {loading ? 'Génération...' : 'Exporter PDF'}
                                        </Button>
                                    )}
                                </PDFDownloadLink>
                            )
                        }
                    >
                        <ResponsiveTable
                            columns={enrolledStudentsColumns}
                            data={enrolledStudents}
                            searchKey={['student_number', 'first_name', 'last_name']}
                            keyField="enrollment_code"
                            locale="fr"
                            isLoading={isLoading}
                            paginate={10}
                        />
                    </ContentLayout>
                </div>
            </main>
            
            <DialogCreateAcademicYearSchedule
                open = {isCreateAcademicYearScheduleDialogOpen}
                onSave={handlePlanSequences}
                onOpenChange={setIsCreateAcademicYearScheduleDialogOpen}
                sequenceList={sequenceList}
            />
            
            {
                (academicYears && academicYears.length > 0 && curriculum) && (() => {
                    const selectedAcademicYear = academicYears.find(
                    (ay) => ay.academic_year_code === currentAcademicYear
                    );

                    if (!selectedAcademicYear) return null;

                    return (
                        <DialogCreateValidationRule
                            academicYear={{
                            code: selectedAcademicYear.academic_year_code,
                            name:
                                selectedAcademicYear.start_date +
                                " / " +
                                selectedAcademicYear.end_date,
                            }}
                            curriculum={{
                            name: curriculum.curriculum_name,
                            code: curriculum.curriculum_code,
                            }}
                            onOpenChange={setIsCreateValisationRuleDialogOpen}
                            onSave={handleCreateValidationRule}
                            open={isCreateValisationRuleDialogOpen}
                        /> 
                    );
                })()
            }


            <ConfirmActionDialog
                open={isReportDialogOpen}
                onOpenChange={setIsReportDialogOpen}
                onConfirm={handlePrepareSequentialReport}
                title="Génération du Rapport d'Examen Séquentiel"
                description={`Êtes-vous sûr de vouloir lancer la préparation du rapport d’examen séquentiel pour la filière ${curriculum?.curriculum_name || 'sélectionnée'}?`}
                confirmLabel="Lancer la Génération"
                cancelLabel="Annuler"
                variant="info"
                loading={isReportLoading}
                loadingText="Génération en cours..."
            />

            <ConfirmActionDialog
                open={isFinalReportDialogOpen}
                onOpenChange={setIsFinalReportDialogOpen}
                onConfirm={handlePrepareFinalReport}
                title="Génération du Rapport d'Examen Final"
                description={`Êtes-vous sûr de vouloir lancer la préparation du rapport d’examen final pour la filière ${curriculum?.curriculum_name || 'sélectionnée'}? Cela inclut tous les modules.`}
                confirmLabel="Lancer la Génération"
                cancelLabel="Annuler"
                variant="warning"
                loading={isFinalReportLoading}
                loadingText="Génération en cours..."
            />
             <ConfirmActionDialog
                open={isPublishFinalResultsDialogOpen}
                onOpenChange={setIsPublishFinalResultsDialogOpen}
                onConfirm={handlePublishFinalResults}
                title=" Confirmer la Publication Définitive des Résultats"
                description={
                    `Vous êtes sur le point de PUBLIER DÉFINITIVEMENT les ${finalVerdictsList.length} verdicts finaux pour la filière ${curriculum?.curriculum_name || 'sélectionnée'} (${selectedAcademicYear}).
                    Cette action est **IRRÉVERSIBLE** et rendra les notes et les décisions de délibération officielles. Confirmez-vous la publication ?`
                }
                confirmLabel="Lancer la Génération"
                cancelLabel="Annuler"
                variant="warning"
                loading={isPublishingResults}
                loadingText="Génération en cours..."
            />
        </>
    );
}


















// /* eslint-disable react/no-unescaped-entities */
// /* eslint-disable @typescript-eslint/no-unused-vars */
// 'use client'

// import { useCallback, useEffect, useState, useMemo } from "react";
// import { useParams } from "next/navigation";
// import { useRouter } from "@bprogress/next/app";
// import { PDFDownloadLink } from '@react-pdf/renderer';
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Badge } from "@/components/ui/badge";
// import {
//   GraduationCap,
//   Calendar,
//   FileText,
//   Code,
//   BookOpen,
//   ListOrdered,
//   CalendarDays,
//   Power,
//   Settings,
//   AlertCircle,
//   Users,
//   CheckCircle,
//   XCircle,
// } from "lucide-react";
// import { getStatusColor, formatDateToText } from "@/lib/utils";
// import { getCurriculumDetail, getListAcademicYearsSchedulesForCurriculum, getSemesterForCurriculum } from "@/actions/programsAction";
// import { IAcademicYearsSchedulesForCurriculum, IGetCurriculumDetail, IGetTrainingSequenceForCurriculum } from "@/types/programTypes";
// import { showToast } from "@/components/ui/showToast";
// import { DialogCreateAcademicYearSchedule } from "@/components/features/planification/Modal/DialogCreateAcademicYearSchedule";
// import { ICreateAcademicYearSchedules, ICreateValidationRule } from "@/types/planificationType";
// import { createAcademicYearSchedule, createValidationRule } from "@/actions/planificationAction";
// import { useAcademicYearStore } from "@/store/useAcademicYearStore";
// import { DialogCreateValidationRule } from "@/components/features/planification/DialogCreateValidationRule";
// import PageHeader from "@/layout/PageHeader";
// import ContentLayout from "@/layout/ContentLayout";
// import { getCurriculumnEnrollments } from "@/actions/studentAction";
// import { IGetEnrolledStudent } from "@/types/userType";
// import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
// import { Avatar } from "@/components/custom-ui/Avatar";
// import { EnrolledStudentsPDF } from "@/components/pdf/Enrolledstudentspdf";

// // Composant de chargement
// const LoadingCard = () => (
//   <Card className="animate-pulse">
//     <CardHeader>
//       <div className="h-6 bg-gray-200 rounded w-3/4"></div>
//       <div className="h-4 bg-gray-200 rounded w-1/2 mt-2"></div>
//     </CardHeader>
//     <CardContent>
//       <div className="space-y-3">
//         <div className="h-4 bg-gray-200 rounded w-full"></div>
//         <div className="h-4 bg-gray-200 rounded w-5/6"></div>
//         <div className="h-4 bg-gray-200 rounded w-4/6"></div>
//       </div>
//     </CardContent>
//   </Card>
// );

// // Composant de chargement principal
// const LoadingPage = () => (
//   <div className="min-h-screen bg-background">
//     <div className="space-y-4 sm:space-y-6">
//       {/* Header Loading */}
//       <div className="bg-white border-b">
//         <div className="container mx-auto px-4 sm:px-6 py-4">
//           <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//             <div className="flex flex-col sm:flex-row sm:items-center gap-4">
//               <div className="h-10 w-20 bg-gray-200 rounded animate-pulse"></div>
//               <div className="space-y-2">
//                 <div className="h-8 bg-gray-200 rounded w-64 animate-pulse"></div>
//                 <div className="h-6 bg-gray-200 rounded w-20 animate-pulse"></div>
//               </div>
//             </div>
//             <div className="hidden sm:flex items-center gap-2">
//               <div className="h-10 w-40 bg-gray-200 rounded animate-pulse"></div>
//               <div className="h-10 w-28 bg-gray-200 rounded animate-pulse"></div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Content Loading */}
//       <main className="container mx-auto px-4 sm:px-6 pb-8">
//         <div className="space-y-6 sm:space-y-8">
//           <LoadingCard />
//           <LoadingCard />
//         </div>
//       </main>
//     </div>
//   </div>
// );

// // Composant pour l'état vide des horaires académiques
// const EmptyAcademicSchedules = ({ onPlanClick }: { onPlanClick: () => void }) => (
//   <div className="text-center py-12">
//     <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
//       <CalendarDays className="w-12 h-12 text-gray-400" />
//     </div>
//     <h3 className="text-lg font-medium text-gray-900 mb-2">
//       Aucun horaire académique planifié
//     </h3>
//     <p className="text-gray-500 max-w-md mx-auto mb-6">
//       Il n'y a pas encore d'horaires académiques associés à ce curriculum. 
//       Commencez par planifier les séquences pour créer votre premier horaire.
//     </p>
//     <Button 
//       onClick={onPlanClick}
//       className="inline-flex items-center gap-2"
//       variant='info'
//     >
//       <CalendarDays className="w-4 h-4" />
//       Planifier les séquences
//     </Button>
//   </div>
// );


// export default function EnrollmentDetailPage() {
//     const params = useParams();
//     const router = useRouter();
//     const programCode = params.programId as string;
    
//     const [curriculum, setCurriculum] = useState<IGetCurriculumDetail | null>(null);
//     const [sequenceList, setSequenceList] = useState<IGetTrainingSequenceForCurriculum []>([]);
//     const [enrolledStudents, setEnrolledStudents] = useState<IGetEnrolledStudent[]>([]);
//     const [isCreateAcademicYearScheduleDialogOpen, setIsCreateAcademicYearScheduleDialogOpen] = useState(false);
//     const [isCreateValisationRuleDialogOpen, setIsCreateValisationRuleDialogOpen] = useState(false);
//     const [currentAcademicYear, setCurrentAcademicYear] = useState('');
//     const [academicYearsSchedulesForCurriculumList, setAcademicYearsSchedulesForCurriculumList] = useState<IAcademicYearsSchedulesForCurriculum[]>([]);
//     const [isLoading, setIsLoading] = useState(true);
//     const { academicYears, selectedAcademicYear } = useAcademicYearStore();

//     // Table columns for enrolled students
//     const enrolledStudentsColumns = useMemo<TableColumn<IGetEnrolledStudent>[]>(() => [
//         {
//             key: "first_name",
//             label: "Étudiant",
//             priority: 'high',
//             render: (_, data) => (
//             <div className="flex items-center gap-3">
//                 <Avatar
//                 fallback={`${data.first_name} ${data.last_name}`}
//                 variant={"info"}
//                 />
//                 <div>
//                 <div className="font-semibold text-gray-900">
//                     {data.first_name} {data.last_name}
//                 </div>
//                 <div className="text-sm text-gray-500">{data.student_number}</div>
//                 </div>
//             </div>
//             ),
//         },
//         {
//             key: 'gender',
//             label: 'Genre',
//             priority: 'medium',
//         },
//         {
//             key: 'enrollment_date',
//             label: 'Date d\'inscription',
//             priority: 'medium',
//             render: (value) => formatDateToText(value),
//         },
//         {
//             key: 'status_code',
//             label: 'Statut',
//             priority: 'high',
//             render: (value) => (
//                 <Badge className={getStatusColor(value)} variant="secondary">
//                     {value}
//                 </Badge>
//             ),
//         },
//         {
//             key: 'inscription_paid',
//             label: 'Frais payés',
//             priority: 'medium',
//             render: (value) => (
//                 <div className="flex items-center gap-2">
//                     {value ? (
//                         <>
//                             <CheckCircle className="w-4 h-4 text-green-600" />
//                             <span className="text-green-600 font-medium">Oui</span>
//                         </>
//                     ) : (
//                         <>
//                             <XCircle className="w-4 h-4 text-red-600" />
//                             <span className="text-red-600 font-medium">Non</span>
//                         </>
//                     )}
//                 </div>
//             ),
//         },
//     ], []);

//     const handlePlanSequences = async (aysList: ICreateAcademicYearSchedules[]) => {
//         console.log('aysList', aysList);
//         const results = await Promise.all(
//             aysList.map((ays) => createAcademicYearSchedule(ays))
//         );

//         const allSuccess = results.every(r => r.code === "success");

//         if (allSuccess) {
//             setIsCreateAcademicYearScheduleDialogOpen(false);
//             showToast({
//                 variant: "success-solid",
//                 message: `Semestre(s) planifié(s) avec succès`,
//                 description: `Les ${aysList.length} semestre(s) de l'année academique ${academicYears.find(ay => ay.academic_year_code === aysList[0].academic_year_code)?.year_code} ont été planifié(s).`,
//                 position: 'top-center',
//             });
//             loadApplicationDetails();
//         } else {
//             showToast({
//                 variant: "error-solid",
//                 message: "Impossible de créer le domaine",
//                 description: "Au moins un semestre n'a pas pu être créé",
//                 position: 'top-center',
//             });
//             await loadApplicationDetails();
//             return true;
//         }

//         return false;
//     };


//     const handleCreateValidationRule = async (data: ICreateValidationRule) => {
//         console.log('handleCreateValidationRule.payload', data);

//         const results = await createValidationRule(data);


//         if (results.code == 'success') {
//             setIsCreateAcademicYearScheduleDialogOpen(false);
//             showToast({
//                 variant: "success-solid",
//                 message: `Affectuée avec succès`,
//                 description: `Règle de calcul pour la filière ${curriculum?.curriculum_name} enregistré avec succès.`,
//                 position: 'top-center',
//             });
//             // Recharger les données après création
//             loadApplicationDetails();
//             setIsCreateValisationRuleDialogOpen(false)
//         } else {
//             showToast({
//                 variant: "error-solid",
//                 message: "Impossible de créer la règle de calcul",
//                 description: results.error ?? "Une erreur est survenue lors de la création de la règle de calcul, essayez encore ou veuillez contacter l'administrateur",
//                 position: 'top-center',
//             });
//             await loadApplicationDetails();
//             return true;
//         }

//         return false;
//     };

//     const loadApplicationDetails = useCallback(async () => {
//         try {
//             if(selectedAcademicYear) {
//                 setIsLoading(true);
//                 const result = await getCurriculumDetail(programCode);
//                 const sequenceListResult = await getSemesterForCurriculum(programCode);
//                 const historic = await getListAcademicYearsSchedulesForCurriculum(programCode);
//                 const enrolledStudents = await getCurriculumnEnrollments(programCode, selectedAcademicYear);
//                 console.log('-->Payload', selectedAcademicYear, programCode)
//                 console.log('-->enrolledStudents', enrolledStudents)
//                 console.log('historic', historic);

//                 if (result.code === "success" && sequenceListResult.code === "success" && historic.code === "success" && enrolledStudents.code === "success") {
//                     console.log("result", result);
//                     console.log("sequenceListResult", sequenceListResult);
//                     setCurriculum(result.data.body);
//                     setSequenceList(sequenceListResult.data.body as IGetTrainingSequenceForCurriculum []);
//                     setAcademicYearsSchedulesForCurriculumList(historic.data.body);
//                     setEnrolledStudents(enrolledStudents.data.body);
//                 } else {
//                     showToast({
//                         variant: "error-solid",
//                         message: "Erreur lors du chargement des détails",
//                         description:result.error ?? "Une erreur est survenue lors du chargement des détails, essayez encore ou veuillez contacter l'administrateur",
//                         position: 'top-center',
//                     });
//                     router.push("/dashboard/admin/programs");
//                 }
//             }
//         } catch (error) {
//             showToast({
//                 variant: "error-solid",
//                 message: "Erreur lors du chargement",
//                 description: "Une erreur inattendue s'est produite",
//                 position: 'top-center',
//             });
//         } finally {
//             setIsLoading(false);
//         }
//     }, [programCode, router, selectedAcademicYear]);

//     const handleGoBack = () => {
//         console.log('Navigation vers /dashboard/admin/programs');
//         router.push("/dashboard/admin/programs");
//     }

//     const handleDeactivate = () => {
//         console.log('Désactiver le curriculum');
//     };

//     const handlePlanRules = (academic_year_code: string) => {
//         setCurrentAcademicYear(academic_year_code);
//         setIsCreateValisationRuleDialogOpen(true)
//     }

//     useEffect(() => {
//         loadApplicationDetails();
//     }, [programCode, loadApplicationDetails]);

//     function groupSchedulesByAcademicYear(
//         schedules: IAcademicYearsSchedulesForCurriculum[]
//         ): IAcademicYearsSchedulesForCurriculum[][] {
//         const grouped = schedules.reduce((accumulator, currentSchedule) => {
//             const { academic_year_code } = currentSchedule;
            
//             if (!accumulator[academic_year_code]) {
//             accumulator[academic_year_code] = [];
//             }

//             accumulator[academic_year_code].push(currentSchedule);

//             return accumulator;
//         }, {} as Record<string, IAcademicYearsSchedulesForCurriculum[]>);

//         return Object.values(grouped);
//     }

//     if (isLoading) {
//         return <LoadingPage />;
//     }

//     if (!curriculum || !sequenceList) {
//         return (
//             <div className="min-h-screen bg-background">
//                 <div className="container mx-auto p-4 sm:p-6">
//                     <Card>
//                         <CardContent className="flex flex-col items-center justify-center h-64 text-center">
//                             <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
//                             <h3 className="text-lg font-medium text-gray-900 mb-2">
//                                 Données non disponibles
//                             </h3>
//                             <p className="text-muted-foreground mb-4">
//                                 Aucune donnée de curriculum disponible pour ce programme.
//                             </p>
//                             <Button onClick={handleGoBack} variant="outline">
//                                 Retour à la liste des programmes
//                             </Button>
//                         </CardContent>
//                     </Card>
//                 </div>
//             </div>
//         );
//     }

//     const groupedSchedules = groupSchedulesByAcademicYear(academicYearsSchedulesForCurriculumList);

//     return (
//         <>
//             <PageHeader
//                 title={curriculum.curriculum_name}
//                 backLabel="Maquettes"
//                 backUrl="/dashboard/admin/programs"
//                 loading={isLoading}
//                 status={
//                     <Badge className={getStatusColor(curriculum.status_code)} variant="secondary">
//                         {curriculum.status_code}
//                     </Badge>
//                 }
//             >
//                 {/* <div className="hidden sm:flex items-center gap-2">
//                     <Button 
//                         variant="info" 
//                         onClick={() => setIsCreateAcademicYearScheduleDialogOpen(true)}
//                         className="flex items-center gap-2"
//                     >
//                         <CalendarDays className="h-4 w-4" />
//                         Planifier les séquences
//                     </Button>
//                     <Button 
//                         variant="danger" 
//                         onClick={handleDeactivate}
//                         className="flex items-center gap-2"
//                     >
//                         <Power className="h-4 w-4" />
//                         Désactiver
//                     </Button>
//                 </div> */}
//             </PageHeader>
            
//             <main className="container mx-auto px-4 sm:px-6 py-6">
//                 <div className="space-y-6 sm:space-y-5">
//                     {/* Informations générales */}
//                     <ContentLayout
//                         title="Informations générales"
//                         description="Détails du curriculum et informations administratives"
                        
//                     >
//                         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//                             {/* Colonne de gauche */}
//                             <div className="space-y-4">
//                                 <div className="flex items-center gap-3">
//                                     <Code className="h-4 w-4 text-gray-500 flex-shrink-0" />
//                                     <div className="flex-1">
//                                         <p className="otf font-medium text-gray-900">Code Curriculum</p>
//                                         <p className="otf text-gray-600 mt-0.5">
//                                             {curriculum.curriculum_code}
//                                         </p>
//                                     </div>
//                                 </div>

//                                 <div className="flex items-center gap-3">
//                                     <BookOpen className="h-4 w-4 text-gray-500 flex-shrink-0" />
//                                     <div className="flex-1">
//                                         <p className="otf font-medium text-gray-900">Code Programme</p>
//                                         <p className="otf text-gray-600 mt-0.5">
//                                             {curriculum.program_code}
//                                         </p>
//                                     </div>
//                                 </div>
//                             </div>

//                             {/* Colonne de droite */}
//                             <div className="space-y-4">
//                                 <div className="flex items-center gap-3">
//                                     <GraduationCap className="h-4 w-4 text-gray-500 flex-shrink-0" />
//                                     <div className="flex-1">
//                                         <p className="otf font-medium text-gray-900">Niveau d'études</p>
//                                         <p className="otf text-gray-600 mt-0.5">
//                                             {curriculum.study_level}
//                                         </p>
//                                     </div>
//                                 </div>

//                                 <div className="flex items-center gap-3">
//                                     <Calendar className="h-4 w-4 text-gray-500 flex-shrink-0" />
//                                     <div className="flex-1">
//                                         <p className="otf font-medium text-gray-900">Date de création</p>
//                                         <p className="otf text-gray-600 mt-0.5">
//                                             {formatDateToText(curriculum.created_at)}
//                                         </p>
//                                     </div>
//                                 </div>
//                             </div>
//                         </div>

//                         {/* Section séparée pour les statistiques */}
//                         <div className="border-t border-gray-100 mt-6 pt-4">
//                             <div className="flex items-center gap-3">
//                                 <div className="h-8 w-8 rounded-lg bg-blue-50 flex items-center justify-center">
//                                     <span className="otf font-semibold text-blue-600">
//                                         {sequenceList.length}
//                                     </span>
//                                 </div>
//                                 <div>
//                                     <p className="otf font-medium text-gray-900">Séquences</p>
//                                     <p className="text-sm text-gray-500">Nombre total de séquence</p>
//                                 </div>
//                             </div>
//                         </div>
//                     </ContentLayout>

//                     {/* Séquences de formation */}
//                     <ContentLayout
//                         title="Horaires Académiques"
                        
//                         actions={
//                             groupedSchedules.length > 0 && (
//                                 <Button
//                                     variant="outline"
//                                     size="sm"
//                                     onClick={() => setIsCreateAcademicYearScheduleDialogOpen(true)}
//                                     className="flex items-center gap-1.5"
//                                 >
//                                     <CalendarDays className="h-3.5 w-3.5" />
//                                     Planifier
//                                 </Button>
//                             )
//                         }
//                     >
//                         {groupedSchedules.length === 0 ? (
//                             <EmptyAcademicSchedules onPlanClick={() => setIsCreateAcademicYearScheduleDialogOpen(true)} />
//                         ) : (
//                             <div className="space-y-2">
//                                 {groupedSchedules.map((schedulesForYear) => {
//                                     const academicYear = schedulesForYear[0];

//                                     return (
//                                         <div
//                                             key={academicYear.academic_year_code}
//                                             className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors"
//                                         >
//                                             <div className="flex items-center gap-2 flex-1 min-w-0">
//                                                 <Badge className={getStatusColor(academicYear.academic_year_status)} variant="outline">
//                                                     {academicYear.academic_year_status}
//                                                 </Badge>
//                                                 <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 min-w-0 flex-1">
//                                                     <span className="font-medium text-gray-900 text-sm truncate">
//                                                         {academicYear.academic_year_name}
//                                                     </span>
//                                                     <span className="text-gray-500 text-xs">
//                                                         ({schedulesForYear.length} séquence{schedulesForYear.length > 1 ? 's' : ''})
//                                                     </span>
//                                                 </div>
//                                             </div>
//                                             {academicYear.academic_year_status === "IN_PROGRESS" && (
//                                                 <Button
//                                                     className="inline-flex items-center gap-2"
//                                                     variant='outline'
//                                                     onClick={() => handlePlanRules(academicYear.academic_year_code)}
//                                                 >
//                                                     <Settings className="h-3.5 w-3.5" />
//                                                     <span className="text-xs">Règles</span>
//                                                 </Button>
//                                             )}
//                                         </div>
//                                     );
//                                 })}
//                             </div>
//                         )}
//                     </ContentLayout>

//                     {/* Enrolled Students */}
//                     <ContentLayout
//                         title="Étudiants inscrits"
//                         description={`Liste des étudiants inscrits pour l'année académique ${selectedAcademicYear}`}
//                         actions={
//                             enrolledStudents.length > 0 && (
//                                 <PDFDownloadLink
//                                     document={
//                                         <EnrolledStudentsPDF
//                                             students={enrolledStudents}
//                                             curriculumName={curriculum?.curriculum_name || ''}
//                                             academicYear={selectedAcademicYear || ''}
//                                             institutionName="Ecole privée de formation des professionnels de la santé de meiganga"
//                                             ministryName="Ministère de la Santé Publique"
//                                             hymn="Le travail est la clé du succès"
//                                             // logoUrl="/path/to/institution-logo.png"
//                                             // ministryLogoUrl="/path/to/ministry-logo.png"
//                                         />
//                                     }
//                                     fileName={`Liste_Etudiants_${curriculum?.curriculum_code}_${selectedAcademicYear}.pdf`}
//                                 >
//                                     {({ loading }) => (
//                                         <Button
//                                             variant="info"
//                                             size="sm"
//                                             disabled={loading}
//                                             className="flex items-center gap-2"
//                                         >
//                                             <FileText className="h-4 w-4" />
//                                             {loading ? 'Génération...' : 'Exporter PDF'}
//                                         </Button>
//                                     )}
//                                 </PDFDownloadLink>
//                             )
//                         }
//                     >
//                         <ResponsiveTable
//                             columns={enrolledStudentsColumns}
//                             data={enrolledStudents}
//                             searchKey={['student_number', 'first_name', 'last_name']}
//                             keyField="enrollment_code"
//                             locale="fr"
//                             isLoading={isLoading}
//                             paginate={10}
//                         />
//                     </ContentLayout>
//                 </div>
//             </main>
            
//             <DialogCreateAcademicYearSchedule
//                 open = {isCreateAcademicYearScheduleDialogOpen}
//                 onSave={handlePlanSequences}
//                 onOpenChange={setIsCreateAcademicYearScheduleDialogOpen}
//                 sequenceList={sequenceList}
//             />
            
//             {
//                 (academicYears && academicYears.length > 0 && curriculum) && (() => {
//                     const selectedAcademicYear = academicYears.find(
//                     (ay) => ay.academic_year_code === currentAcademicYear
//                     );

//                     if (!selectedAcademicYear) return null;

//                     return (
//                     <DialogCreateValidationRule
//                         academicYear={{
//                         code: selectedAcademicYear.academic_year_code,
//                         name:
//                             selectedAcademicYear.start_date +
//                             " / " +
//                             selectedAcademicYear.end_date,
//                         }}
//                         curriculum={{
//                         name: curriculum.curriculum_name,
//                         code: curriculum.curriculum_code,
//                         }}
//                         onOpenChange={setIsCreateValisationRuleDialogOpen}
//                         onSave={handleCreateValidationRule}
//                         open={isCreateValisationRuleDialogOpen}
//                     />
//                     );
//                 })()
//             }

//         </>
//     );
// }