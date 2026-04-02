'use client';

import React, { useState, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { useRouter } from "@bprogress/next/app";
import {
    BookOpen, Edit, Users, Search, Plus,
    Briefcase, Target, Building2, MoreHorizontal,
    PlusCircle, Loader2, ClipboardList
} from 'lucide-react';
import {
    DropdownMenu, DropdownMenuContent, DropdownMenuItem,
    DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from '@/components/ui/button';
import { Input } from "@/components/ui/input";
import { useQueryClient } from '@tanstack/react-query';
import {
    useInternshipLocations,
    useInternshipPlanningDetails,
    useInternshipCandidates,
    invalidateInternshipAssignmentQueries,
} from '@/hooks/feature/plannification-area/useplanningInternshipArea';
import { associateLocationToInternship, updateInternshipPlanning, updatePlacementLocation, createMultipleAffectationInternshipLocation } from '@/actions/plannificationInternshipAreaAction';
import PageHeader from '@/layout/PageHeader';
import BoxedSkeleton from '@/components/Skeletons/BoxedSkeleton';
import Badge from "@/components/custom-ui/Badge";
import { showToast } from '@/components/ui/showToast';
import CompactContentLayout from '@/layout/CompactContentLayout';
import InfoCard from '@/layout/InfoCard';
import { StudentCards } from '@/components/features/internship-plannification/StudentCards';
import { PlanningInternshipAreasCard } from '@/components/features/internship-plannification/PlanningInternshipAreasCards';
import { DialogUpdateInternshipPlanningModal } from '@/components/features/internship-plannification/modal/DialogUpdateInternshipModal';
import { DialogAssociateLocationModal } from '@/components/features/internship-plannification/modal/DialogAssociateLocationModal';
// import { DialogCreateAffectationModal } from '@/components/features/internship-plannification/modal/DialogCreateAffectationModal';
import { DialogInitializeEvaluationModal } from '@/components/features/internship-plannification/modal/DialogInitializeEvaluationModal';
import DialogUpdateStudentPlacementModal from '@/components/features/internship-plannification/modal/DialogUpdateStudentPlacementModal';
import { IUpdateInternshipPlanning, IAssociateLocationToInternship, ICreateAffectation, IUpdateAffectation, InternshipCandidate, ICreateMultipleAffectation } from '@/types/plannificationInternshipAreasTypes';
import { InternshipStatusCode, InternshipTypeOptions } from '@/constant';
import { DialogCreateMultipleAffectationModal } from '@/components/features/internship-plannification/modal/DialogCreateMultipleAffectationModal';
import { translateInternshipStatus } from '@/lib/utils';

const InternshipPlanningDetailPage = () => {
    const params = useParams();
    const router = useRouter();
    const internshipCode = params.internplanningId as string;
    const queryClient = useQueryClient();
    // --- DATA FETCHING ---
    const { data, isLoading, error, refresh } = useInternshipPlanningDetails(internshipCode);
    const { locations, loading: loadingLocations } = useInternshipLocations(internshipCode);
    const { candidates, isLoading: loadingCandidates } = useInternshipCandidates(internshipCode);
    // --- STATE ---
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [associateDialog, setAssociateDialog] = useState(false);
    const [initEvalModalOpen, setInitEvalModalOpen] = useState(false);
    const [isManualModalOpen, setIsManualModalOpen] = useState(false);
    // Assignment State
    const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
    const [searchStudent, setSearchStudent] = useState("");
    const [filterStatus, setFilterStatus] = useState("ALL");
    const [selectedSiteId, setSelectedSiteId] = useState("");
    const [editingCandidate, setEditingCandidate] = useState<InternshipCandidate | null>(null);
    const [isUpdatingPlacement, setIsUpdatingPlacement] = useState(false);
    const [isSubmittingMultiple, setIsSubmittingMultiple] = useState(false);
    // --- LOGIC ---
    // Find this function in InternshipPlanningDetailPage.tsx and replace it:

    const handleSelectStudent = (id: string) => {
        const candidate = candidates.find(c => c.student.user_code === id);
        if (candidate?.assigned) return; // Strict check: Don't select if already assigned

        setSelectedStudents(prev =>
            prev.includes(id)
                ? prev.filter(item => item !== id)
                : [...prev, id]
        );
    };

    const filteredCandidates = useMemo(() => {
        return candidates.filter((c) => {
            const fullName = `${c.student.first_name} ${c.student.last_name}`.toLowerCase();
            const matchesSearch = fullName.includes(searchStudent.toLowerCase()) ||
                c.student.student_number.toLowerCase().includes(searchStudent.toLowerCase());
            const matchesStatus = filterStatus === "ALL" ? true :
                filterStatus === "AFFECTE" ? c.assigned : !c.assigned;
            return matchesSearch && matchesStatus;
        });
    }, [candidates, searchStudent, filterStatus]);

    // const selectedStudentData = useMemo(() => {
    //     if (selectedStudents.length === 0) return null;
    //     return candidates.find(c => c.student.user_code === selectedStudents[0]);
    // }, [selectedStudents, candidates]);

    // const handleSaveAffectation = async (formData: ICreateAffectation) => {
    //     const result = await CreateAffectationInternshipLocation(formData);

    //     // On vérifie le code de succès renvoyé par votre action
    //     if (result.code === "success") {
    //         showToast({
    //             variant: "success-solid",
    //             message: "Succès",
    //             description: "L'affectation a été créée."
    //         });

    //         // ACTIONS CRUCIALES MANQUANTES :
    //         setIsManualModalOpen(false); // Fermer la modal
    //         setSelectedStudents([]);      // Vider la sélection pour mettre à jour les boutons

    //         invalidateInternshipAssignmentQueries(queryClient, internshipCode);
    //         await refresh();

    //         return true;
    //     } else {
    //         showToast({
    //             variant: "error-solid",
    //             message: "Conflit d'affectation",
    //             description: "Cet étudiant est déjà affecté à cette période."
    //         });
    //         // Même en cas de 409, on ferme souvent la modal car l'action est "finie"
    //         setIsManualModalOpen(false);
    //         return false;
    //     }
    //     return false;
    // };
    const getInternshipTypeLabel = (code: string) => {
        return InternshipTypeOptions.find(opt => opt.value === code)?.label || code;
    };


    const handleUpdateSubmit = async (formData: IUpdateInternshipPlanning, code: string) => {
        const result = await updateInternshipPlanning(code, formData);
        if (result.code === "success") {
            showToast({ variant: "success-solid", message: 'Succès', description: 'Planification mise à jour.' });
            setIsUpdateModalOpen(false);
            refresh();
        }
    };

    const handleAssociateLocation = async (data: IAssociateLocationToInternship) => {
        const result = await associateLocationToInternship(data);
        if (result.code === "success") {
            showToast({ variant: "success-solid", message: 'Succès', description: 'Le terrain a été associé.' });
            setAssociateDialog(false);
            invalidateInternshipAssignmentQueries(queryClient, internshipCode);
            await refresh();
            return true;
        }
        return false;
    };

    const handleUpdateSinglePlacement = async (formData: IUpdateAffectation, placementCode: string) => {
        setIsUpdatingPlacement(true);
        try {
            const result = await updatePlacementLocation(formData, placementCode);
            if (result.code === "success") {
                showToast({
                    variant: "success-solid",
                    message: "Succès",
                    description: "Le terrain d'affectation a été mis à jour.",
                    position: "top-center",
                });
                setEditingCandidate(null);
                invalidateInternshipAssignmentQueries(queryClient, internshipCode);
            } else {
                showToast({
                    variant: "error-solid",
                    message: "Erreur",
                    description: result.error || "Erreur lors de la mise à jour.",
                    position: "top-center",
                });
            }
        } catch (err) {
            console.error("handleUpdateSinglePlacement error:", err);
            showToast({
                variant: "error-solid",
                message: "Erreur",
                description: "Une erreur inattendue est survenue",
                position: "top-center",
            });
        } finally {
            setIsUpdatingPlacement(false);
        }
    };

    const handleMultipleSaveAffectation = async (
        location_code: string,
        payload: ICreateMultipleAffectation
    ) => {
        setIsSubmittingMultiple(true);
        try {
            // We use the location_code provided by the modal's dropdown
            const result = await createMultipleAffectationInternshipLocation(location_code, payload);

            if (result.code === "success") {
                showToast({
                    variant: "success-solid",
                    message: "Succès",
                    description: `${payload.enrollment_codes.length} étudiant(s) affecté(s) avec succès.`,
                    position: "top-center",
                });

                setIsManualModalOpen(false); // Close modal
                setSelectedStudents([]);      // Reset checkboxes

                // Refresh data
                invalidateInternshipAssignmentQueries(queryClient, internshipCode);
            } else {
                showToast({
                    variant: "error-solid",
                    message: "Erreur",
                    description: result.error || "L'affectation a échoué.",
                    position: "top-center",
                });
            }
        } catch (err) {
            console.error("Batch assignment error:", err);
        } finally {
            setIsSubmittingMultiple(false);
        }
    };

    if (isLoading) return <BoxedSkeleton />;
    if (error || !data) return <div className="p-6 text-center"><Button onClick={() => router.back()}>Retour</Button></div>;

    const { internship, evaluator, ue, curriculum, stats } = data;
    const duration = Math.ceil((new Date(internship.end_date).getTime() - new Date(internship.start_date).getTime()) / (1000 * 60 * 60 * 24)) + " jours";

    return (
        <>
            <PageHeader
                title={
                    <span
                        className="block truncate max-w-[300px] md:max-w-[500px] lg:max-w-[600px]"
                        title={internship.title}
                    >
                        {internship.title}
                    </span>
                }
                backLabel='Retour'
                backUrl='/dashboard/admin/internship-planification'
                // status={
                //     <Badge
                //         size='sm'
                //         label={internship.is_mandatory === 1 ? "Planifié" : "Terminé"}
                //         variant={
                //             internship.is_mandatory === 1
                //                 ? "success"  // Green for Planifié
                //                 : "warning"  // Orange/Yellow for Terminé
                //         }
                //     />
                // }
                status={
                    <Badge
                        size='sm'
                        label={translateInternshipStatus(internship.status_code)}
                        value={internship.status_code}
                        // variant={
                        //     internship.status_code === InternshipStatusCode.COMPLETED
                        //         ? "warning"
                        //         : "success"
                        // }
                    />
                }
                description={getInternshipTypeLabel(internship.internship_type_code)}

            >
                <div className="flex items-center gap-2">
                    <Button
                        disabled={
                            selectedStudents.length === 0 // Disable only if nothing is selected
                        }
                        onClick={() => setIsManualModalOpen(true)}
                        variant={'info'}
                    >
                        <Plus className="w-4 h-4 mr-2" /> Affecter Étudiant ({selectedStudents.length})
                    </Button>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="icon" className="h-9 w-9 border-gray-200">
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56">
                            <DropdownMenuLabel>Actions de gestion</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => setIsUpdateModalOpen(true)}>
                                <Edit className="mr-2 h-4 w-4 text-blue-600" /> Modifier les détails
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setAssociateDialog(true)}>
                                <PlusCircle className="mr-2 h-4 w-4 text-emerald-600" /> Assigner un terrain
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setInitEvalModalOpen(true)}>
                                <ClipboardList className="mr-2 h-4 w-4 text-violet-600" /> Initialiser l&apos;évaluation
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </PageHeader>

            <div className="p-4 md:p-6 space-y-4">
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                    {/* 1. Détails et Période */}
                    <CompactContentLayout
                        title="Détails et Période"
                        icon={<Briefcase size={18} className="text-indigo-600" />}
                        cardClassName="shadow-sm border-slate-200"
                        contentClassName="p-4 md:p-6 pt-0.5 md:pt-1" // Ensures consistent internal padding
                    >
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <div className="flex justify-between md:justify-start md:gap-1">
                                    <span className="text-gray-600">Durée estimée :</span>
                                    <span>{duration}</span>
                                </div>
                                <div className="flex items-start justify-between md:justify-start md:gap-1">
                                    <span className="text-gray-600 shrink-0">Évaluateur :</span>
                                    <div className="flex flex-row flex-wrap items-center gap-1.5 text-right md:text-left">
                                        <span>
                                            {`${evaluator.first_name} ${evaluator.last_name}`}
                                        </span>
                                        <span>
                                            ({evaluator.email})
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                                    <span className=" text-slate-600 block mb-1">Date de Début</span>
                                    <span>
                                        {new Date(internship.start_date).toLocaleDateString("fr-FR")}
                                    </span>
                                </div>
                                <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                                    <span className=" text-slate-600 block mb-1">Date de Fin</span>
                                    <span>
                                        {new Date(internship.end_date).toLocaleDateString("fr-FR")}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </CompactContentLayout>

                    {/* 2. Cursus Statistiques */}
                    <CompactContentLayout
                        title="Cursus Statistiques"
                        icon={<BookOpen size={18} className="text-emerald-600" />}
                        cardClassName="shadow-sm border-slate-200"
                        contentClassName="p-4 md:p-6 pt-0.5 md:pt-1" // Reduced top padding
                    >
                        <div className="space-y-2">
                            {/* Programme: Better handling for long names */}
                            <div className="flex flex-col md:flex-row md:gap-1">
                                <span className="text-gray-600 shrink-0">Programme :</span>
                                <span className="  break-words">
                                    {curriculum.curriculum_name}
                                </span>
                            </div>

                            <div className="flex justify-between md:justify-start md:gap-1">
                                <span className="text-gray-600 shrink-0">Niveau d&apos;étude :</span>
                                <span className="truncate">{curriculum.study_level ?? "N/A"}</span>
                            </div>

                            <div className="flex justify-between md:justify-start md:gap-1">
                                <span className="text-gray-600 shrink-0">Unité d&apos;Ens. :</span>
                                <span className="truncate">
                                    {ue?.course_unit_name && ue?.course_unit_code
                                        ? `${ue.course_unit_name} (${ue.course_unit_code})`
                                        : "N/A"}
                                </span>
                            </div>

                            <div className="flex justify-between md:justify-start md:gap-1">
                                <span className="text-gray-600 shrink-0">Terrains Ouverts :</span>
                                <span>{stats.locations_count ?? "N/A"}</span>
                            </div>


                            <div className="flex justify-between md:justify-start md:gap-1">
                                <span className="text-gray-600 shrink-0">Étudiants Placés :</span>
                                <span>{stats.placements_count}</span>
                            </div>
                        </div>
                    </CompactContentLayout>


                    <CompactContentLayout
                        title="Objectifs & Compétences"
                        icon={<Target size={18} className="text-orange-600" />}
                        className="xl:col-span-2"
                        cardClassName="shadow-sm border-slate-200"
                        contentClassName="p-4 md:p-6 pt-0.5 md:pt-1" // Reduced top padding to match Cursus Statistiques
                    >
                        <div className="space-y-2"> {/* Tightened vertical spacing between card groups */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-3">
                                <InfoCard
                                    title="Objectifs pédagogiques"
                                    value={internship.objectives || "Aucun objectif défini."}
                                    variant="info"
                                    compact
                                    isLoading={isLoading}
                                />

                                <InfoCard
                                    title="Compétences à acquérir"
                                    value={internship.skills_to_acquire || "Non renseignées."}
                                    variant="success"
                                    compact
                                    isLoading={isLoading}
                                />

                            </div>
                            {internship.notes && (
                                <div className="pt-1">
                                    <InfoCard
                                        title="Notes complémentaires"
                                        value={internship.notes}
                                        variant="neutral"
                                        compact
                                        quote
                                        isLoading={isLoading}
                                    />
                                </div>
                            )}

                        </div>
                    </CompactContentLayout>
                </div>

                <CompactContentLayout
                    title="Affectation des Stages"
                    icon={<Briefcase className="w-5 h-5 text-slate-600" />}
                    contentClassName="bg-slate-50/30"
                    actions={

                        <Button
                            // REMOVE !selectedSiteId if the site is selected INSIDE the modal
                            // KEEP IT if the user MUST click a card on the right first
                            disabled={selectedStudents.length === 0}
                            onClick={() => setIsManualModalOpen(true)}
                            variant={'info'}
                        >
                            <Plus className="w-4 h-4 mr-2" />
                            Affecter ({selectedStudents.length}) Étudiant{selectedStudents.length > 1 ? 's' : ''}
                        </Button>
                    }
                >
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                        <CompactContentLayout
                            title="Étudiants"
                            icon={<Users className="w-5 h-5 text-blue-600" />}
                            actions={
                                <div className="flex items-center gap-2">
                                    <Select value={filterStatus} onValueChange={setFilterStatus}>
                                        <SelectTrigger className="h-9 w-full sm:w-48 bg-white">
                                            <SelectValue placeholder="Statut" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="ALL">Tous les statuts</SelectItem>
                                            <SelectItem value="AFFECTE">Affectés</SelectItem>
                                            <SelectItem value="NON_AFFECTE">Non affectés</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {/* Search Input */}
                                    <div className="relative w-full sm:w-64 pr-8">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                        <Input
                                            placeholder="Rechercher un étudiant..."
                                            value={searchStudent}
                                            onChange={(e) => setSearchStudent(e.target.value)}
                                            className="pl-9 h-9 bg-white w-full"
                                        />
                                    </div>
                                </div>
                            }
                        >
                            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                                {loadingCandidates ? (
                                    <div className="py-10 flex justify-center"><Loader2 className="animate-spin text-blue-500" /></div>
                                ) : (
                                    filteredCandidates.map(c => (
                                        <StudentCards
                                            key={c.student.user_code}
                                            candidate={c}
                                            allLocations={locations}
                                            isSelected={selectedStudents.includes(c.student.user_code)}
                                            onSelect={handleSelectStudent}
                                            onEdit={(candidate) => setEditingCandidate(candidate)}
                                        />
                                    ))
                                )}
                            </div>
                        </CompactContentLayout>

                        <CompactContentLayout
                            title="Terrains Disponibles"
                            icon={<Building2 className="w-5 h-5 text-indigo-600" />}
                        >
                            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                                {loadingLocations ? (
                                    <div className="py-10 flex justify-center"><Loader2 className="animate-spin text-indigo-500" /></div>
                                ) : (
                                    locations.map(site => (
                                        <PlanningInternshipAreasCard
                                            key={site.internship_location_code}
                                            data={site}
                                            internshipTitle={internship.title}
                                            isSelected={selectedSiteId === site.internship_location_code}
                                            onSelect={(id) => setSelectedSiteId(id)}
                                        />
                                    ))
                                )}
                            </div>
                        </CompactContentLayout>
                    </div>
                </CompactContentLayout>
            </div>

            {/* MODALS */}
            {/* Change this line in InternshipPlanningDetailPage */}
            {isManualModalOpen && (
                <DialogCreateMultipleAffectationModal
                    isOpen={isManualModalOpen}
                    onOpenChange={setIsManualModalOpen}
                    onConfirm={handleMultipleSaveAffectation}
                    isSubmitting={isSubmittingMultiple}

                    // Pass the IDs from your candidates list based on the selected checkboxes
                    selectedEnrollmentCodes={candidates
                        .filter(c => selectedStudents.includes(c.student.user_code))
                        .map(c => c.enrollment.enrollment_code)
                    }

                    internshipCode={internshipCode}
                    defaultStartDate={internship.start_date}
                    defaultEndDate={internship.end_date}
                    students={candidates} // If you need to show student names in the modal later
                />
            )}

            <DialogUpdateInternshipPlanningModal
                isOpen={isUpdateModalOpen}
                onClose={() => setIsUpdateModalOpen(false)}
                internshipData={data}
                onUpdate={handleUpdateSubmit}
            />

            <DialogAssociateLocationModal
                isOpen={associateDialog}
                onClose={() => setAssociateDialog(false)}
                onSave={handleAssociateLocation}
                internshipCode={internshipCode}
                defaultEvaluatorCode={evaluator.user_code}
            />

            <DialogInitializeEvaluationModal
                isOpen={initEvalModalOpen}
                onClose={() => setInitEvalModalOpen(false)}
                onSuccess={refresh}
                internshipCode={internshipCode}
                internshipTitle={internship.title}
            />

            <DialogUpdateStudentPlacementModal
                isOpen={!!editingCandidate}
                onOpenChange={(open) => !open && setEditingCandidate(null)}
                candidate={editingCandidate}
                internshipCode={internshipCode}
                isSubmitting={isUpdatingPlacement}
                onConfirm={handleUpdateSinglePlacement}
            />
        </>
    );
};

export default InternshipPlanningDetailPage;















