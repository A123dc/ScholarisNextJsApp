/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import React, { useCallback, useEffect, useState, useMemo } from 'react';
import { Save, Loader2, Award, ClipboardList, Calendar, Hash, BarChart3 } from 'lucide-react';
import { useEvaluationData } from '@/hooks/feature/exam/useEvaluationData';
import { getEvaluationSheet, submitGrades } from '@/actions/examAction';
import { EvaluationSheet } from '@/types/examTypes';
import { Button } from '@/components/ui/button';
import { showToast } from '@/components/ui/showToast';
import { useAcademicYearStore } from '@/store/useAcademicYearStore';
import { useUserStore } from '@/store/useAuthStore';
import PageHeader from '@/layout/PageHeader';
import CompactContentLayout from '@/layout/CompactContentLayout';
import { EvaluationSelector } from '@/components/features/grades/EvaluationSelector';
import { ScoreInput } from '@/components/features/grades/ScoreInput';
import Badge from '@/components/custom-ui/Badge';
import { Separator } from '@/components/ui/separator';

const Page = () => {
    const [selectedExam, setSelectedExam] = useState<string>('');
    const [examSheet, setExamSheet] = useState<EvaluationSheet | undefined>(undefined);
    const [isLoadingExamDetail, setIsLoadingExamDetail] = useState<boolean>(false);
    const [isSaving, setIsSaving] = useState<boolean>(false);
    const [modifiedStudents, setModifiedStudents] = useState<Set<string>>(new Set());
    const [studentGrades, setStudentGrades] = useState<Map<string, number>>(new Map());
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 15;

    const { user } = useUserStore();
    const { examList, fetchEvaluationForTeacher, isLoadingExam } = useEvaluationData();
    const { selectedAcademicYear } = useAcademicYearStore();

    const totalCount = examSheet?.students?.length ?? 0;
    const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = Math.min(startIndex + pageSize, totalCount);
    const paginatedStudents = useMemo(
        () => examSheet?.students?.slice(startIndex, endIndex) ?? [],
        [examSheet?.students, startIndex, endIndex]
    );

    const gradedCount = useMemo(
        () => examSheet?.students?.filter(s => s.graded).length ?? 0,
        [examSheet?.students]
    );
    const isGradingComplete = examSheet?.evaluation?.status === "GRADING_COMPLETE";

    useEffect(() => { setCurrentPage(1); }, [selectedExam]);

    useEffect(() => {
        if (currentPage > totalPages) setCurrentPage(totalPages);
    }, [currentPage, totalPages]);

    const updateStudentScore = useCallback((userCode: string, score: number) => {
        setStudentGrades(prev => new Map(prev.set(userCode, score)));
        setModifiedStudents(prev => new Set(prev).add(userCode));
    }, []);

    const handleSaveGrades = async () => {
        if (!examSheet || modifiedStudents.size === 0) return;
        setIsSaving(true);
        try {
            const gradesData = Array.from(modifiedStudents).map(enrollmentCode => ({
                enrollment_code: enrollmentCode,
                score: studentGrades.get(enrollmentCode) || 0,
                status_code: "SUBMITTED",
                comments: "RAS",
            }));
            const result = await submitGrades(selectedExam, gradesData);
            if (result.code == "success") {
                await getEvaluationInfo();
                showToast({ variant: "success-solid", message: 'Notes enregistrées avec succès', description: 'Les notes ont été sauvegardées.', position: 'top-center' });
            } else {
                showToast({ variant: "error-solid", message: "Erreur lors de la sauvegarde", description: result.error ?? "Une erreur est survenue, essayez encore ou veuillez contacter l'administrateur", position: 'top-center' });
            }
        } catch (error) {
            console.error('Error saving grades:', error);
        } finally {
            setIsSaving(false);
        }
    };

    const getEvaluationInfo = useCallback(async () => {
        if (!selectedExam) return;
        setIsLoadingExamDetail(true);
        try {
            const result = await getEvaluationSheet(selectedExam);
            console.log("-->result", result);
            if (result.code === "success") {
                setExamSheet(result.data.body);
                const existingGrades = new Map();
                if (result.data.body.students) {
                    result.data.body.students.forEach((student: any) => {
                        if (student.score !== undefined && student.score !== null) {
                            existingGrades.set(student.enrollment_code, student.score);
                        }
                    });
                }
                setStudentGrades(existingGrades);
                setModifiedStudents(new Set());
            }
        } catch (error) {
            console.error('Error fetching evaluation:', error);
        } finally {
            setIsLoadingExamDetail(false);
        }
    }, [selectedExam]);

    useEffect(() => {
        if (user && selectedAcademicYear) fetchEvaluationForTeacher(user.user.user_code, selectedAcademicYear);
    }, [fetchEvaluationForTeacher, user, selectedAcademicYear]);

    useEffect(() => { getEvaluationInfo(); }, [getEvaluationInfo, selectedExam]);

    return (
        <>
            <PageHeader
                title="Saisie des Notes"
                description="Interface de gestion des évaluations"
                Icon={ClipboardList}
            >
                <div className="flex items-center gap-3">
                    <Button
                        onClick={handleSaveGrades}
                        disabled={modifiedStudents.size === 0 || isSaving || isGradingComplete}
                        variant="info"
                    >
                        {isSaving ? (
                            <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Sauvegarde...</>
                        ) : (
                            <><Save className="w-4 h-4 mr-2" />Sauvegarder {modifiedStudents.size > 0 && `(${modifiedStudents.size})`}</>
                        )}
                    </Button>
                </div>
            </PageHeader>

            <div className="container mx-auto px-4 md:px-6 py-6 space-y-6">

                {/* Sélection */}
                <CompactContentLayout
                    title="Sélection de l'évaluation"
                    icon={<Award className="h-5 w-5 text-gray-600" />}
                    description="Choisissez l'évaluation pour laquelle vous souhaitez saisir les notes"
                >
                    <EvaluationSelector
                        examList={examList.map(exam => ({ value: exam.evaluation_code, label: exam.title }))}
                        selectedExam={selectedExam}
                        onExamChange={setSelectedExam}
                        isLoadingExam={isLoadingExam}
                    />
                </CompactContentLayout>

                {/* Empty state */}
                {!selectedExam && (
                    <div className="flex flex-col items-center justify-center text-center py-16 px-4 rounded-xl border-2 border-dashed border-slate-200 bg-white dark:bg-gray-900 dark:border-gray-700">
                        <div className="rounded-full bg-blue-50 dark:bg-blue-900/20 p-5 mb-4">
                            <Award className="h-10 w-10 text-blue-500" />
                        </div>
                        <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-2">
                            Module de saisie des notes
                        </h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md">
                            Sélectionnez une évaluation ci-dessus pour commencer la saisie des notes.
                        </p>
                    </div>
                )}

                {/* Info + Table */}
                {selectedExam && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                        {/* Left: Info */}
                        <div className="lg:col-span-1">
                            <CompactContentLayout
                                cardClassName="h-fit"
                                title="Informations de l'évaluation"
                                icon={<ClipboardList className="h-5 w-5 text-gray-600" />}
                                contentClassName="space-y-4"
                            >
                                {isLoadingExamDetail && (
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground py-4">
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        Chargement...
                                    </div>
                                )}

                                {!isLoadingExamDetail && examSheet && (
                                    <>
                                        <div className="flex items-start gap-3">
                                            <ClipboardList className="h-4 w-4 text-gray-500 mt-0.5 flex-shrink-0" />
                                            <div>
                                                <p className="text-sm font-medium text-gray-900">Évaluation</p>
                                                <p className="text-sm text-gray-600">{examSheet.evaluation.title}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-3">
                                            <Hash className="h-4 w-4 text-gray-500 mt-0.5 flex-shrink-0" />
                                            <div>
                                                <p className="text-sm font-medium text-gray-900">Type</p>
                                                <p className="text-sm text-gray-600">{examSheet.evaluation.evaluation_type_code}</p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <div className="flex items-start gap-3">
                                                <BarChart3 className="h-4 w-4 text-gray-500 mt-0.5 flex-shrink-0" />
                                                <div>
                                                    <p className="text-sm font-medium text-gray-900">Coefficient</p>
                                                    <p className="text-sm text-gray-600">{examSheet.evaluation.coefficient}</p>
                                                </div>
                                            </div>

                                            <div className="flex items-start gap-3">
                                                <Award className="h-4 w-4 text-gray-500 mt-0.5 flex-shrink-0" />
                                                <div>
                                                    <p className="text-sm font-medium text-gray-900">Note maximale</p>
                                                    <p className="text-sm text-gray-600">{examSheet.evaluation.max_score}</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-3">
                                            <Calendar className="h-4 w-4 text-gray-500 mt-0.5 flex-shrink-0" />
                                            <div>
                                                <p className="text-sm font-medium text-gray-900">Date d&apos;évaluation</p>
                                                <p className="text-sm text-gray-600">
                                                    {examSheet.evaluation.evaluation_date
                                                        ? new Date(examSheet.evaluation.evaluation_date).toLocaleDateString('fr-FR')
                                                        : "Non programmée"}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-3">
                                            <Calendar className="h-4 w-4 text-gray-500 mt-0.5 flex-shrink-0" />
                                            <div>
                                                <p className="text-sm font-medium text-gray-900">Date limite</p>
                                                <p className="text-sm text-gray-600">
                                                    {examSheet.evaluation.deadline_date
                                                        ? new Date(examSheet.evaluation.deadline_date).toLocaleDateString('fr-FR')
                                                        : "Non définie"}
                                                </p>
                                            </div>
                                        </div>

                                        <Separator />

                                        <div className="space-y-3">
                                            <h4 className="text-sm font-medium text-gray-900">Statistiques</h4>
                                            <div className="grid grid-cols-2 gap-3">
                                                <div className="text-center p-3 bg-blue-50 rounded-lg border">
                                                    <div className="text-lg font-semibold text-blue-600">{totalCount}</div>
                                                    <div className="text-xs text-blue-600">Étudiants</div>
                                                </div>
                                                <div className="text-center p-3 bg-green-50 rounded-lg border">
                                                    <div className="text-lg font-semibold text-green-600">{gradedCount}</div>
                                                    <div className="text-xs text-green-600">Notés</div>
                                                </div>
                                            </div>
                                            {modifiedStudents.size > 0 && (
                                                <div className="text-center p-3 bg-amber-50 rounded-lg border border-amber-200">
                                                    <div className="text-lg font-semibold text-amber-600">{modifiedStudents.size}</div>
                                                    <div className="text-xs text-amber-600">
                                                        Modification{modifiedStudents.size > 1 ? 's' : ''} en attente
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </>
                                )}
                            </CompactContentLayout>
                        </div>

                        {/* Right: Table */}
                        <div className="lg:col-span-2">
                            <CompactContentLayout
                                title="Saisie des notes"
                                icon={<ClipboardList className="h-5 w-5 text-gray-600" />}
                                description={examSheet && !isLoadingExamDetail ? (
                                    <span className="text-sm text-muted-foreground">
                                        {examSheet.evaluation.title} · Note max : {examSheet.evaluation.max_score}
                                    </span>
                                ) : undefined}
                                actions={modifiedStudents.size > 0 ? (
                                    <Badge
                                        variant="warning"
                                        size="sm"
                                        value={`${modifiedStudents.size} modification${modifiedStudents.size > 1 ? 's' : ''}`}
                                    />
                                ) : undefined}
                                contentClassName="p-0"
                            >
                                {isLoadingExamDetail ? (
                                    <div className="flex items-center justify-center py-12">
                                        <Loader2 className="w-8 h-8 animate-spin text-primary" />
                                        <p className="text-sm text-muted-foreground ml-3">
                                            Chargement des notes des étudiants...
                                        </p>
                                    </div>
                                ) : examSheet ? (
                                    <>
                                        <div className="overflow-x-auto">
                                            <table className="w-full min-w-[600px] md:min-w-full">
                                                <thead className="bg-gray-50 border-b border-gray-200">
                                                    <tr>
                                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider w-14">
                                                            N°
                                                        </th>
                                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                                                            Matricule
                                                        </th>
                                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                                                            Nom et Prénom
                                                        </th>
                                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider w-28">
                                                            Statut
                                                        </th>
                                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider w-48">
                                                            Note /{examSheet.evaluation.max_score}
                                                        </th>
                                                    </tr>
                                                </thead>
                                                <tbody className="bg-white divide-y divide-gray-200">
                                                    {paginatedStudents.map((student, index) => {
                                                        const isModified = modifiedStudents.has(student.enrollment_code);
                                                        return (
                                                            <tr
                                                                key={student.enrollment_code}
                                                                className={`hover:bg-gray-50 transition-colors ${isModified ? 'bg-amber-50' : student.graded ? 'bg-green-50/40' : ''}`}
                                                            >
                                                                <td className="px-4 py-3 text-sm text-gray-500 font-medium">
                                                                    {String(startIndex + index + 1).padStart(2, '0')}
                                                                </td>
                                                                <td className="px-4 py-3">
                                                                    <div className="text-sm font-mono text-gray-900 font-medium">
                                                                        {student.student_number}
                                                                    </div>
                                                                </td>
                                                                <td className="px-4 py-3">
                                                                    <div className="text-sm font-medium text-gray-900 break-words max-w-[150px] md:max-w-none">
                                                                        {student.last_name.toUpperCase()}, {student.first_name}
                                                                    </div>
                                                                </td>
                                                                <td className="px-4 py-3">
                                                                    <Badge
                                                                        size="sm"
                                                                        variant={student.graded ? "success" : "danger"}
                                                                        value={student.graded ? "NOTÉ" : "NON NOTÉ"}
                                                                        label={student.graded ? "NOTÉ" : "NON NOTÉ"}
                                                                    />
                                                                </td>
                                                                <td className="px-4 py-3">
                                                                    <div className="flex items-center gap-2">
                                                                        <ScoreInput
                                                                            student={{
                                                                                ...student,
                                                                                score: studentGrades.get(student.enrollment_code) ?? student.score,
                                                                            }}
                                                                            maxScore={examSheet.evaluation.max_score}
                                                                            onScoreChange={updateStudentScore}
                                                                            isModified={isModified}
                                                                            locale="fr"
                                                                            disabled={isGradingComplete}
                                                                        />
                                                                        <span className="text-sm text-muted-foreground">
                                                                            /{examSheet.evaluation.max_score}
                                                                        </span>
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>

                                        {/* Pagination */}
                                        <div className="bg-gradient-to-r from-gray-50 to-gray-100 border-t border-gray-200">
                                            <div className="flex flex-row items-center gap-4 px-4 py-3">
                                                <div className="flex items-center gap-2 flex-shrink-0">
                                                    <span className="text-xs text-gray-600 font-medium">Par page</span>
                                                    <span className="h-8 rounded-md border border-gray-300 bg-white px-2.5 text-xs font-normal text-gray-700 inline-flex items-center">
                                                        {pageSize}
                                                    </span>
                                                </div>

                                                <div className="flex items-center justify-center flex-1 text-xs text-gray-600">
                                                    <span className="font-medium text-gray-700">
                                                        {`Affichage de ${totalCount === 0 ? 0 : startIndex + 1} à ${endIndex} sur ${totalCount}`}
                                                    </span>
                                                </div>

                                                <div className="flex items-center gap-2 flex-shrink-0">
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => setCurrentPage(Math.max(currentPage - 1, 1))}
                                                        disabled={currentPage === 1}
                                                        className="h-8 px-3 text-xs text-gray-700 hover:bg-white hover:text-gray-900 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                                                    >
                                                        Précédent
                                                    </Button>

                                                    <div className="flex items-center gap-2 px-2.5 py-1.5 bg-white rounded-md border border-gray-300">
                                                        <span className="text-xs text-gray-600 font-medium">Page</span>
                                                        <select
                                                            value={currentPage}
                                                            onChange={(e) => setCurrentPage(Number(e.target.value))}
                                                            className="h-6 rounded border-0 bg-transparent px-1.5 text-xs font-normal text-gray-900 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                                                        >
                                                            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                                                                <option key={page} value={page}>{page}</option>
                                                            ))}
                                                        </select>
                                                        <span className="text-xs text-gray-500">{`sur ${totalPages}`}</span>
                                                    </div>

                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        onClick={() => setCurrentPage(Math.min(currentPage + 1, totalPages))}
                                                        disabled={currentPage === totalPages}
                                                        className="h-8 px-3 text-xs text-gray-700 hover:bg-white hover:text-gray-900 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                                                    >
                                                        Suivant
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                ) : null}
                            </CompactContentLayout>
                        </div>

                    </div>
                )}
            </div>
        </>
    );
};

export default Page;
