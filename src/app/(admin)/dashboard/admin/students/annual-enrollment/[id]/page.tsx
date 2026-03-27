/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react/no-unescaped-entities */
'use client';

import BoxedSkeleton from '@/components/Skeletons/BoxedSkeleton';
import Badge from '@/components/custom-ui/Badge';
import { Button } from '@/components/ui/button';
import StatCard from '@/components/cards/StatCard';
import { showToast } from '@/components/ui/showToast';
import { useStudentDetails, useStudentListInternships } from '@/hooks/feature/students/useStudentDetailsData';
import PageHeader from '@/layout/PageHeader';
import CompactContentLayout from '@/layout/CompactContentLayout';
import { formatDateToText } from '@/lib/utils';
import { useAcademicYearStore } from '@/store/useAcademicYearStore';
import { useRouter } from '@bprogress/next/app';
import { ACTUAL_STUDENT_STATUS } from '@/constant';
import {
  ArrowLeft,
  Award,
  Calendar,
  Clock,
  User,
  Mail,
  Phone,
  MapPin,
  CreditCard,
  GraduationCap,
  Users,
  FileText,
  AlertCircle,
  User2Icon,
  User2,
  Download,
  Edit,
  ExternalLink,
  Briefcase,
  Target
} from 'lucide-react';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useFactorizedProgramStore } from '@/store/programStore';
import { DialogFinalizeEnrollment } from '@/components/features/admin-students/modals/DialogFinalizeEnrollment';
import ExportTypeSelectorModal from '@/components/features/admin-students/modals/exports/ExportTypeSelectorModal';
import { DialogUpdateCurrAndStatusModal } from '@/components/features/admin-students/modals/DialogUpdateCurrAndStatusModal';
import { IUpdateEnrollment } from '@/types/staffType';
import { updateEnrollment } from '@/actions/programsAction';
import { IGetEnrollmentHistory, IProgramInternshipItem } from '@/types/programTypes';
import InfoCard from '@/layout/InfoCard';
import { useProgramData } from '@/hooks/feature/programs/useProgramData';

export default function StudentDetailPage() {
  const params = useParams();
  const studentId = params.id;
  const router = useRouter();
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);

  const { student, isLoading, history, isHistoryLoading, handleFinalizeInscription, refreshData, isProcessing } = useStudentDetails(studentId as string);
  // const { internships, isLoading: isInternshipLoading } = useStudentListInternships(student?.student_user_code);
  const { factorizedPrograms } = useFactorizedProgramStore();

  const [isExportSelectorOpen, setIsExportSelectorOpen] = useState(false);

  const [isUpdatePathOpen, setIsUpdatePathOpen] = useState(false);
  const [selectedHistory, setSelectedHistory] = useState<IGetEnrollmentHistory | null>(null);

  // 1. On extrait le code utilisateur depuis le premier élément de l'historique
  // (ou on laisse undefined si l'historique n'est pas encore chargé)
  const effectiveStudentUserCode = history && history.length > 0
    ? history[0].student_user_code
    : undefined;

  // 2. On passe ce code au hook des stages
  const { internships, isLoading: isInternshipLoading, error: internshipError } = useStudentListInternships(effectiveStudentUserCode);

  const { curriculumList } = useProgramData();

  const [selectedEnrollmentCode, setSelectedEnrollmentCode] = useState<string | null>(null);

  const { academicYears, selectedAcademicYear } = useAcademicYearStore();

  // Find the data for the year currently selected in the UI
  const activeYearData = academicYears.find(
    (ay) => ay.academic_year_code === selectedAcademicYear
  );

  const isYearClosed = activeYearData?.status_code === "CLOSED" || activeYearData?.status_code === "ARCHIVED";
  const isEnrolled = student?.student_status_code === "ENROLLED";

  const studentStatusCode = student?.student_status_code ?? "N/A";
  const studentStatusLabel =
    ACTUAL_STUDENT_STATUS.find((s) => s.code === studentStatusCode)?.label ?? studentStatusCode;


  const handleUpdateAcademicPath = async (data: IUpdateEnrollment) => {
    if (!selectedEnrollmentCode) return;
    try {
      const result = await updateEnrollment(selectedEnrollmentCode, data);

      if (result.code === "success") {
        showToast({
          variant: "success-solid",
          message: 'Parcours mis à jour',
          description: `Le parcours de ${student?.first_name} a été modifié avec succès.`,
          position: 'top-center',
        });

        setIsUpdatePathOpen(false);
        setSelectedHistory(null);
        setSelectedEnrollmentCode(null);

        setTimeout(async () => {
          await refreshData();
        }, 500);

      } else {
        showToast({
          variant: "error-solid",
          message: "Échec de la mise à jour",
          description: result.error || "Une erreur est survenue.",
          position: 'top-center',
        });
      }
    } catch (error) {
      console.error("Handler Error:", error);
    }
  };


  // Effet for a student internship
  useEffect(() => {
    if (internships.length > 0) {
      console.log("Student Internship", internships)
    }
  }, [internships]);


  const finalizeInscription = async (curriculumCode: string) => {
    const result = await handleFinalizeInscription(curriculumCode);
    if (result?.success) {
      setConfirmDialogOpen(false);

      await refreshData();
      // Trouver le nom du curriculum sélectionné
      const selectedProgram = factorizedPrograms.find(fp =>
        fp.curriculums.some(c => c.curriculum_code === curriculumCode)
      );
      const curriculum = selectedProgram?.curriculums.find(
        c => c.curriculum_code === curriculumCode
      );

      showToast({
        variant: "success-solid",
        message: 'Inscription finalisée avec succès',
        description: `L'étudiant ${student?.first_name} ${student?.last_name} a été inscrit avec succès en classe de ${curriculum?.curriculum_name || 'curriculum sélectionné'}.`,
        position: 'top-center',
      });
    } else {
      setConfirmDialogOpen(false);
      showToast({
        variant: "error-solid",
        message: "Erreur lors de l'inscription de l'étudiant",
        description: result?.data || `Une erreur est survenue lors de l'inscription de l'étudiant ${student?.first_name} ${student?.last_name}.`,
        position: 'top-center',
      });
    }
  }

  const handleBack = () => {
    router.push('/dashboard/admin/students');
  };

  const InfoItem = ({ icon: Icon, label, value, className = "" }: any) => (
    <div className={`flex items-start gap-3 ${className}`}>
      <div className="mt-0.5 text-muted-foreground">
        <Icon className="h-4 w-4" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-foreground mb-0.5">{label}</p>
        <p className="font-medium text-sm">{value || 'N/A'}</p>
      </div>
    </div>
  );
  if (isLoading || isHistoryLoading) {
    return <BoxedSkeleton />
  } else {
    return (
      <>
        {student ?
          <div>
            <PageHeader
              backLabel='Etudiants'
              title={`${student.first_name} ${student.last_name}`}
              description={`Inscrit le ${formatDateToText(student.enrollment_date)}`}
              backUrl='/dashboard/admin/students'
              status={
                <Badge size='sm' value={studentStatusCode} label={studentStatusLabel} />
              }
            >
              <div className="flex items-center justify-end space-x-3">
                <Button
                  onClick={() => setConfirmDialogOpen(true)}
                  className="bg-primary hover:bg-primary/90 text-white"
                  variant={"info"}
                  disabled={isProcessing || isYearClosed || isEnrolled}
                >
                  Finaliser l'inscription
                  {/* {isEnrolled ? "Déjà Inscrit" : "Finaliser l'inscription"} */}
                </Button>

                {/* Export Report */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsExportSelectorOpen(true)}
                  className="flex items-center gap-2"
                >
                  <Download className="h-4 w-4" />
                  <span>Exporter</span>
                </Button>
              </div>
            </PageHeader>

            <div className="space-y-4 p-2 md:p-4">
              {/* Vue d'ensemble rapide */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                <StatCard
                  title="Matricule"
                  value={student.student_number || 'N/A'}
                  icon={CreditCard}
                  variant="info"
                  compact
                />
                <StatCard
                  title="Niveau d'études"
                  value={student?.cirriculum?.study_level || 'N/A'}
                  icon={GraduationCap}
                  variant="success"
                  compact
                />
                <StatCard
                  title="Statut financier"
                  value={student.financial_status || 'N/A'}
                  icon={FileText}
                  variant="purple"
                  compact
                />
                <StatCard
                  title="Année académique"
                  value={student.academic_year_code || 'N/A'}
                  icon={Calendar}
                  variant="warning"
                  compact
                />
              </div>

              {/* Informations principales - 3 colonnes regroupées par sens */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                {/* Colonne 1 : Identité et contact */}
                <CompactContentLayout
                  title="Informations personnelles"
                  icon={<User className="h-5 w-5 text-blue-600" />}
                  className="xl:col-span-1"
                  contentClassName="space-y-4"
                >
                  <div className="grid grid-cols-2 gap-x-4 gap-y-4">
                    <InfoItem icon={User2Icon} label="Prénom" value={student.first_name} />
                    <InfoItem icon={User2} label="Nom" value={student.last_name} />
                    <InfoItem icon={Mail} label="Email principal" value={student.email} />
                    <InfoItem icon={Mail} label="Email secondaire" value={student.other_email} />
                    <InfoItem icon={Phone} label="Téléphone" value={student.phone_number} />
                    <InfoItem icon={Phone} label="Téléphone secondaire" value={student.other_phone} />
                    <InfoItem icon={Users} label="Genre" value={student.gender} />
                    <InfoItem icon={Users} label="Statut matrimonial" value={student.marital_status_code} />
                    <InfoItem icon={Calendar} label="Date de naissance" value={formatDateToText(student.date_of_birth)} />
                    <InfoItem icon={MapPin} label="Lieu de naissance" value={student.place_of_birth} />
                  </div>
                </CompactContentLayout>

                {/* Colonne 2 : Programme et cursus */}
                <CompactContentLayout
                  title="Programme académique"
                  icon={<Award className="h-5 w-5 text-blue-600" />}
                  className="xl:col-span-1"
                  contentClassName="space-y-4"
                >
                  <InfoItem icon={GraduationCap} label="Programme" value={student?.cirriculum?.program_name} />
                  <InfoItem icon={FileText} label="Code programme" value={student?.cirriculum?.program_code} />
                  <InfoItem icon={Award} label="Curriculum" value={student?.cirriculum?.curriculum_name} />
                  <InfoItem icon={FileText} label="Code curriculum" value={student?.cirriculum?.curriculum_code} />
                  <InfoItem icon={GraduationCap} label="Niveau d'études" value={student?.cirriculum?.study_level} />
                  <InfoItem icon={FileText} label="Niveau d'éducation" value={student?.education_level_code} />
                </CompactContentLayout>

                {/* Colonne 3 : Adresse et pièce d'identité */}
                <CompactContentLayout
                  title="Adresse et documents"
                  icon={<MapPin className="h-5 w-5 text-blue-600" />}
                  className="xl:col-span-1"
                  contentClassName="space-y-4"
                >
                  {student.country && (
                    <InfoItem icon={MapPin} label="Pays" value={student.country} />
                  )}
                  {student.city && (
                    <InfoItem icon={MapPin} label="Ville" value={student.city} />
                  )}
                  {student.street && (
                    <InfoItem icon={MapPin} label="Rue" value={student.street} />
                  )}
                  {student.address_details && (
                    <div className="pt-2">
                      <p className="text-xs text-muted-foreground mb-1">Détails d&apos;adresse</p>
                      <p className="text-sm bg-gray-50 p-2 rounded border">{student.address_details}</p>
                    </div>
                  )}
                  {student.cni_number && (
                    <>
                      <InfoItem icon={CreditCard} label="Numéro CNI" value={student.cni_number} />
                      {student.cni_issue_date && (
                        <InfoItem icon={Calendar} label="Date d'émission CNI" value={formatDateToText(student.cni_issue_date)} />
                      )}
                      {student.cni_issue_location && (
                        <InfoItem icon={MapPin} label="Lieu d'émission CNI" value={student.cni_issue_location} />
                      )}
                    </>
                  )}
                </CompactContentLayout>
              </div>

              {/* Historique des inscriptions */}
              <CompactContentLayout
                title="Parcours académique"
                icon={<Calendar className="h-5 w-5 text-blue-600" />}
                actions={
                  <div className="flex items-center gap-2">
                    <Badge
                      size="xs"
                      variant="neutral"
                      label={`${history?.length || 0} inscription(s)`}
                    />
                  </div>
                }
                contentClassName="px-3 py-2"
              >
                {isHistoryLoading ? (
                  <div className="flex items-center justify-center py-6">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : history.length === 0 ? (
                  <div className="text-center py-6">
                    <AlertCircle className="h-10 w-10 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">Aucun historique d&apos;inscription disponible</p>
                  </div>
                ) : (
                  <div className="relative">
                    {/* Timeline line - bleu */}
                    <div className="absolute left-4 top-3 bottom-3 w-0.5 bg-blue-500"></div>

                    <div className="space-y-4">
                      {history.map((h, idx) => (
                        <div key={h.enrollment_code} className="relative pl-12 pr-2">
                          {/* Timeline dot */}
                          <div className="absolute left-1.5 top-2.5 h-5 w-5 rounded-full border-2 border-white bg-blue-500 shadow flex items-center justify-center">
                            <span className="text-[9px] font-bold text-white">{idx + 1}</span>
                          </div>

                          <div className="bg-muted/30 border border-border rounded-lg p-4 shadow-sm hover:shadow transition-shadow">
                            {/* Header */}
                            <div className="flex items-start justify-between mb-3 gap-2">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1 flex-wrap">
                                  <h3 className="font-semibold text-base text-foreground">
                                    {h.academic_year.start_date} à {h.academic_year.end_date}
                                  </h3>
                                  <Badge
                                    value={h.status_code}
                                    size='sm'
                                    label={
                                      ACTUAL_STUDENT_STATUS.find((s) => s.code === h.status_code)?.label ??
                                      (h.status_code ?? "N/A")
                                    }
                                  />
                                </div>
                                <p className="text-xs text-muted-foreground flex items-center gap-1">
                                  <Calendar className="h-3 w-3" />
                                  Inscrit le {formatDateToText(h.enrollment_date)}
                                </p>
                              </div>

                              <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2">
                                <Button
                                  variant="info"
                                  size="sm"
                                  onClick={() => {
                                    setSelectedHistory(h);
                                    setSelectedEnrollmentCode(h.enrollment_code);
                                    setIsUpdatePathOpen(true);
                                  }}
                                  className="h-8 text-xs px-3"
                                >
                                  <Edit className="mr-1.5 h-3.5 w-3.5" /> Modifier
                                </Button>
                              </div>
                            </div>

                            {/* Content grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                              <div className="space-y-2">
                                <div className="bg-background rounded-md p-2.5 border border-border">
                                  <p className="text-xs text-muted-foreground mb-0.5 flex items-center gap-1">
                                    <GraduationCap className="h-3 w-3" />
                                    Programme
                                  </p>
                                  <p className="font-semibold text-sm">{h.cirriculum.program_name || 'N/A'}</p>
                                  <p className="text-xs text-muted-foreground mt-0.5">Code: {h.cirriculum?.program_code || 'N/A'}</p>
                                </div>
                                <div className="bg-background rounded-md p-2.5 border border-border">
                                  <p className="text-xs text-muted-foreground mb-0.5 flex items-center gap-1">
                                    <Award className="h-3 w-3" />
                                    Curriculum
                                  </p>
                                  <p className="font-semibold text-sm">{h.cirriculum.curriculum_name || 'N/A'}</p>
                                  <p className="text-xs text-muted-foreground mt-0.5">Code: {h.curriculum_code || 'N/A'}</p>
                                </div>
                              </div>

                              <div className="space-y-2">
                                <div className="bg-background rounded-md p-2.5 border border-border">
                                  <p className="text-xs text-muted-foreground mb-0.5 flex items-center gap-1">
                                    <FileText className="h-3 w-3" />
                                    Niveau d&apos;études
                                  </p>
                                  <p className="font-semibold text-sm">{h.cirriculum?.study_level || 'N/A'}</p>
                                </div>
                                <div className="bg-background rounded-md p-2.5 border border-border">
                                  <p className="text-xs text-muted-foreground mb-0.5 flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    Année académique
                                  </p>
                                  <p className="font-semibold text-sm">{h.academic_year.year_code || 'N/A'}</p>
                                  <p className="text-xs text-muted-foreground mt-0.5">
                                    Statut: {h.academic_year.status_code}
                                  </p>
                                </div>
                              </div>
                            </div>

                            {/* Notes section */}
                            {h.notes && (
                              <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-md p-2.5">
                                <p className="text-xs font-semibold text-amber-900 dark:text-amber-200 mb-1 flex items-center gap-1">
                                  <FileText className="h-3 w-3" />
                                  Notes importantes
                                </p>
                                <p className="text-xs text-amber-800 dark:text-amber-200 whitespace-pre-wrap">{h.notes}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CompactContentLayout>

              {/* Student Internship Detail */}
              <CompactContentLayout
                title="Stages Professionnels"
                icon={<Award className="h-5 w-5 text-blue-600" />}
                actions={
                  <div className="flex items-center gap-2">
                    {isInternshipLoading ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-600/30 border-t-blue-600"></div>
                    ) : (
                      <Badge
                        size="xs"
                        variant="neutral"
                        label={`${internships?.length || 0} stage(s)`}
                      />
                    )}
                  </div>
                }
                contentClassName="px-3 py-2"
              >
                {isInternshipLoading ? (
                  <div className="flex flex-col items-center justify-center py-20 space-y-4">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
                    <p className="text-sm text-muted-foreground animate-pulse">Chargement des stages...</p>
                  </div>
                ) : internships.length === 0 ? (
                  <div className="text-center py-12">
                    <AlertCircle className="h-10 w-10 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">Aucun stage enregistré pour cet étudiant</p>
                  </div>
                ) : (
                  <div className="relative">
                    {/* Timeline line */}
                    <div className="absolute left-4 top-3 bottom-3 w-0.5 bg-blue-500/30"></div>

                    <div className="space-y-6">
                      {internships.map((item: IProgramInternshipItem, idx: number) => (
                        <div key={item.internship.internship_code} className="relative pl-12 pr-2">

                          {/* Timeline dot */}
                          <div className="absolute left-1.5 top-2.5 h-5 w-5 rounded-full border-2 border-white bg-blue-500 shadow flex items-center justify-center z-10">
                            <span className="text-[9px] font-bold text-white">{idx + 1}</span>
                          </div>

                          <div className="bg-muted/30 border border-border rounded-lg p-4 shadow-sm hover:shadow-md transition-all">

                            {/* Header Title & Period */}
                            <div className="mb-4">
                              <div className="flex justify-between items-start gap-4">
                                <h3 className="font-bold text-foreground leading-tight">
                                  {item.internship.title}
                                </h3>
                                <Badge
                                  size="xs"
                                  variant={item.internship.is_mandatory === 1 ? "warning" : "neutral"}
                                  label={item.internship.is_mandatory === 1 ? "En cours" : "Passé"}
                                />
                              </div>
                              <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-1">
                                <Clock className="h-3 w-3" />
                                Du {formatDateToText(item.internship.start_date)} au {formatDateToText(item.internship.end_date)}
                              </p>
                            </div>

                            {/* Content grid in Element: Value format */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                              <div className="space-y-2">
                                <div className="bg-background rounded-md p-2.5 border border-border">
                                  <p className="text-sm uppercase font-bold text-muted-foreground tracking-wider mb-1">Détails Techniques</p>
                                  <p className="text-xs text-muted-foreground mb-0.5">
                                    Code Stage: <span className="text-sm font-semibold text-foreground">{item.internship.internship_code}</span>
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    Type: <span className="text-sm font-semibold text-foreground">{item.internship.internship_type_code}</span>
                                  </p>
                                </div>

                                {/* Cursus & Année */}
                                <div className="bg-background rounded-md p-2.5 border border-border">
                                  <p className="text-sm uppercase font-bold text-muted-foreground tracking-wider mb-1">
                                    Cursus & Année
                                  </p>

                                  <p className="text-xs text-muted-foreground truncate">
                                    Nom: <span className="text-sm font-semibold text-foreground">
                                      {curriculumList.find(c => c.curriculum_code === item.curriculum.curriculum_code)?.curriculum_name
                                        || item.curriculum.curriculum_name
                                        || item.curriculum.curriculum_code}
                                    </span>
                                  </p>

                                  <p className="text-xs text-muted-foreground">
                                    Année: <span className="text-sm font-semibold text-foreground">
                                      {academicYears.find(ay => ay.academic_year_code === item.academic_year.academic_year_code)?.year_code
                                        || item.academic_year.label
                                        || item.academic_year.academic_year_code
                                        || 'N/A'}
                                    </span>
                                  </p>
                                </div>
                              </div>

                              <div className="space-y-2">
                                <div className="bg-background rounded-md p-2.5 border border-border">
                                  <p className="text-sm uppercase font-bold text-muted-foreground tracking-wider mb-1">Encadrement</p>
                                  <p className="text-xs text-muted-foreground truncate">
                                    UE: <span className="text-sm font-semibold text-foreground">{item.ue?.course_unit_name || 'N/A'}</span>
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    Évaluateur: <span className="text-sm font-semibold text-foreground">
                                      {item.evaluator ? `${item.evaluator.first_name} ${item.evaluator.last_name}` : 'Non assigné'}
                                    </span>
                                  </p>
                                </div>

                                {/* Assignment Block */}
                                <div className="bg-blue-50/50 rounded-md p-2.5 border border-blue-100">
                                  <p className="text-smuppercase font-bold tracking-wider mb-1 flex items-center gap-1">
                                    <MapPin className="h-3 w-3" /> Affectation (Lieu)
                                  </p>
                                  {item.assignment ? (
                                    <>
                                      <p className="text-xs font-bold text-slate-900 truncate">
                                        Lieu: <span className="text-sm font-semibold">{item.assignment.location_name}</span>
                                      </p>
                                      <p className="text-sm text-muted-foreground truncate">
                                        Adresse: <span>{item.assignment.address}</span>
                                      </p>
                                    </>
                                  ) : (
                                    <p className="text-xs text-muted-foreground italic">Aucun lieu d'affectation enregistré</p>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Objectives & Skills */}
                            <div className="space-y-3">
                              {item.internship.objectives && item.internship.objectives !== "RAS!" && (
                                <InfoCard
                                  compact
                                  variant="info"
                                  title="Objectifs"
                                  value={item.internship.objectives}
                                  quote
                                  className="text-xs"
                                />
                              )}

                              {item.internship.skills_to_acquire && item.internship.skills_to_acquire !== "RAS!" && (
                                <InfoCard
                                  compact
                                  variant="success"
                                  title="Compétences à acquérir"
                                  value={item.internship.skills_to_acquire}
                                  className="text-xs"
                                />
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CompactContentLayout>
            </div>
          </div>

          :
          <div className="min-h-screen bg-gray-50/50 p-6 flex items-center justify-center">
            <div className="text-center">
              <h2 className="text-xl font-semibold text-gray-900">Etudiant introuvable</h2>
              <p className="text-gray-600 mt-2">L&apos;Etudiant demandé n&apos;existe pas ou a été supprimé.</p>
              <Button onClick={handleBack} className="mt-4">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour à la liste
              </Button>
            </div>
          </div>
        }

        {/* Dialog de finalisation avec sélection de curriculum */}
        {student && (
          <DialogFinalizeEnrollment
            isOpen={confirmDialogOpen}
            onClose={() => setConfirmDialogOpen(false)}
            studentName={`${student.first_name} ${student.last_name}`}
            currentCurriculumCode={student.curriculum_code}
            currentCurriculumName={student.cirriculum?.curriculum_name || ''}
            currentProgramCode={student.cirriculum?.program_code || ''}
            onConfirm={finalizeInscription}
            loading={isProcessing}
          />
        )}

        {/* Render the Modal at the bottom */}
        {student && (
          <ExportTypeSelectorModal
            isOpen={isExportSelectorOpen}
            onClose={() => setIsExportSelectorOpen(false)}
            student={student}
          />
        )}

        {student && (
          <DialogUpdateCurrAndStatusModal
            isOpen={isUpdatePathOpen}
            onClose={() => {
              setIsUpdatePathOpen(false);
              setSelectedHistory(null);
              setSelectedEnrollmentCode(null);
            }}
            studentName={`${student.first_name} ${student.last_name}`}
            currentCurriculumCode={selectedHistory?.curriculum_code || student.curriculum_code}
            currentStatus={selectedHistory?.status_code || student.student_status_code}
            currentNote={selectedHistory?.notes || ""}
            onConfirm={handleUpdateAcademicPath}
            loading={isProcessing}
          />
        )}


      </>
    );
  }
}