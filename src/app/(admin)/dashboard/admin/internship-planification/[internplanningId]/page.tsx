'use client';

import React, { useState, useMemo, useEffect } from 'react';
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
import {
    useInternshipLocations,
    useInternshipPlanningDetails,
    useInternshipCandidates
} from '@/hooks/feature/plannification-area/useplanningInternshipArea';
import { associateLocationToInternship, updateInternshipPlanning, CreateAffectationInternshipLocation } from '@/actions/plannificationInternshipAreaAction';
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
import { DialogCreateAffectationModal } from '@/components/features/internship-plannification/modal/DialogCreateAffectationModal';
import { DialogInitializeEvaluationModal } from '@/components/features/internship-plannification/modal/DialogInitializeEvaluationModal';
import { IUpdateInternshipPlanning, IAssociateLocationToInternship, ICreateAffectation } from '@/types/plannificationInternshipAreasTypes';
import { InternshipTypeOptions } from '@/constant';

const InternshipPlanningDetailPage = () => {
    const params = useParams();
    const router = useRouter();
    const internshipCode = params.internplanningId as string;
    // --- DATA FETCHING ---
    const { data, isLoading, error, refresh } = useInternshipPlanningDetails(internshipCode);
    const { locations, loading: loadingLocations } = useInternshipLocations(internshipCode);
    const { candidates, isLoading: loadingCandidates, refresh: refreshCandidates } = useInternshipCandidates(internshipCode);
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
    // --- LOGIC ---
    const handleSelectStudent = (id: string) => {
        setSelectedStudents(prev => prev.includes(id) ? [] : [id]);
    };

    useEffect(() => {
        console.log("Liste des candidats mise à jour :", candidates);
    }, [candidates]);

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

    const selectedStudentData = useMemo(() => {
        if (selectedStudents.length === 0) return null;
        return candidates.find(c => c.student.user_code === selectedStudents[0]);
    }, [selectedStudents, candidates]);

    const handleSaveAffectation = async (formData: ICreateAffectation) => {
        const result = await CreateAffectationInternshipLocation(formData);

        // On vérifie le code de succès renvoyé par votre action
        if (result.code === "success") {
            showToast({
                variant: "success-solid",
                message: "Succès",
                description: "L'affectation a été créée."
            });

            // ACTIONS CRUCIALES MANQUANTES :
            setIsManualModalOpen(false); // Fermer la modal
            setSelectedStudents([]);      // Vider la sélection pour mettre à jour les boutons

            // Forcer le rafraîchissement
            await refreshCandidates();
            await refresh();

            return true;
        } else {
            showToast({
                variant: "error-solid",
                message: "Conflit d'affectation",
                description: "Cet étudiant est déjà affecté à cette période."
            });
            // Même en cas de 409, on ferme souvent la modal car l'action est "finie"
            setIsManualModalOpen(false);
            return false;
        }
        return false;
    };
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
            refresh();
            return true;
        }
        return false;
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
                status={
                    <Badge
                        size='sm'
                        value={internship.is_mandatory === 1 ? 'OBLIGATOIRE' : 'OPTIONNEL'}
                        label={internship.is_mandatory === 1 ? 'Obligatoire' : 'Optionnel'}
                        variant={internship.is_mandatory === 1 ? "danger" : "neutral"}
                    />
                }
                description={getInternshipTypeLabel(internship.internship_type_code)}
            >
                <div className="flex items-center gap-2">
                    <Button
                        disabled={
                            selectedStudents.length !== 1 ||
                            selectedStudentData?.assigned === true // Empêche de cliquer si déjà affecté
                        }
                        onClick={() => setIsManualModalOpen(true)}
                        variant={'info'}
                    >
                        <Plus className="w-4 h-4 mr-2" /> Affecter Étudiant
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

            <div className="p-2 md:p-4 space-y-6">
                <div className="p-2 md:p-4 grid grid-cols-1 xl:grid-cols-2 gap-6">
                    {/* 1. Détails et Période */}
                    <CompactContentLayout
                        title="Détails et Période"
                        icon={<Briefcase size={18} className="text-indigo-600" />}
                        cardClassName="shadow-sm border-slate-200"
                        contentClassName="p-2 md:p-4 pt-0.5 md:pt-1" // Ensures consistent internal padding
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
                        contentClassName="p-2 md:p-4 pt-0.5 md:pt-1" // Reduced top padding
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
                        contentClassName="p-2 md:p-4 pt-0.5 md:pt-1" // Reduced top padding to match Cursus Statistiques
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
                            disabled={
                                selectedStudents.length !== 1 ||
                                selectedStudentData?.assigned === true // Empêche de cliquer si déjà affecté
                            }
                            onClick={() => setIsManualModalOpen(true)}
                            variant={'info'}
                        >
                            <Plus /> Affecter Étudiant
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
                <DialogCreateAffectationModal
                    isOpen={isManualModalOpen}
                    onClose={() => setIsManualModalOpen(false)}
                    onSave={handleSaveAffectation}
                    internshipCode={internshipCode}
                    // Use optional chaining to prevent crashing if data isn't found yet
                    enrollmentCode={selectedStudentData?.enrollment?.enrollment_code || ""}
                    studentName={selectedStudentData ? `${selectedStudentData.student.first_name} ${selectedStudentData.student.last_name}` : "Chargement..."}
                    defaultDates={{ start: internship.start_date, end: internship.end_date }}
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
            />

            <DialogInitializeEvaluationModal
                isOpen={initEvalModalOpen}
                onClose={() => setInitEvalModalOpen(false)}
                onSuccess={refresh}
                internshipCode={internshipCode}
                internshipTitle={internship.title}
            />
        </>
    );
};

export default InternshipPlanningDetailPage;
















// 'use client';

// import React, { useState } from 'react';
// import { useParams, useRouter } from 'next/navigation';
// import {
//     ArrowLeft, BookOpen, Mail, Calendar, Edit,
//     GraduationCap, Info, UserCheck,
//     AlertCircle, Layout, ClipboardList,
//     Globe, Clock, Fingerprint, History,
//     CheckCircle2, MapPin, Building2, MoreHorizontal,
//     Briefcase, Target, Sparkles, Search, PlusCircle
// } from 'lucide-react';
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
// import {
//     DropdownMenu, DropdownMenuContent, DropdownMenuItem,
//     DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
// } from "@/components/ui/dropdown-menu";
// import { Button } from '@/components/ui/button';
// import { useInternshipLocations, useInternshipPlanningDetails } from '@/hooks/feature/plannification-area/useplanningInternshipArea';
// import PageHeader from '@/layout/PageHeader';
// import BoxedSkeleton from '@/components/Skeletons/BoxedSkeleton';
// import Badge from "@/components/custom-ui/Badge";
// import { Separator } from '@/components/ui/separator';
// import { InternshipTypeOptions } from '@/constant';
// import { DialogUpdateInternshipPlanningModal } from '@/components/features/internship-plannification/modal/DialogUpdateInternshipModal';
// import { IAssociateLocationToInternship, IUpdateInternshipPlanning } from '@/types/plannificationInternshipAreasTypes';
// import { associateLocationToInternship, updateInternshipPlanning } from '@/actions/plannificationInternshipAreaAction';
// import { showToast } from '@/components/ui/showToast';
// import { DialogVerifyLocationModal } from '@/components/features/internship-plannification/modal/DialogVerifyLocationModal';
// import { DialogAssociateLocationModal } from '@/components/features/internship-plannification/modal/DialogAssociateLocationModal';
// import ContentLayout from '@/layout/ContentLayout';
// import CustomCards from '@/layout/CompactContentLayout';
// import InfoCard from '@/layout/InfoCard';
// import CompactContentLayout from '@/layout/CompactContentLayout';

// const InternshipPlanningDetailPage = () => {
//     const params = useParams();
//     const router = useRouter();
//     const internshipCode = params.internplanningId as string;

//     const { data, isLoading, error, refresh } = useInternshipPlanningDetails(internshipCode);
//     const { locations, loading: loadingLocations } = useInternshipLocations(internshipCode);

//     const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
//     const [verifyModalOpen, setVerifyModalOpen] = useState(false);
//     const [associateDialog, setAssociateDialog] = useState(false);
//     const [verifiedLocationCode, setVerifiedLocationCode] = useState<string | null>(null);

//     const handleUpdateSubmit = async (formData: IUpdateInternshipPlanning, code: string) => {
//         try {
//             const result = await updateInternshipPlanning(code, formData);
//             if (result.code === "success") {
//                 showToast({ variant: "success-solid", message: 'Succès', description: 'Planification mise à jour.' });
//                 setIsUpdateModalOpen(false);
//                 refresh();
//             }
//         } catch (err) {
//             showToast({ variant: "error-solid", message: 'Erreur', description: "Une erreur est survenue" });
//         }
//     };

//     const handleVerifiedSuccess = (locationCode: string) => {
//         setVerifiedLocationCode(locationCode);
//         showToast({ variant: "success-solid", message: "Validation terminée", description: `Le terrain ${locationCode} est prêt.` });
//     };

//     const handleAssociateLocation = async (data: IAssociateLocationToInternship) => {
//         const result = await associateLocationToInternship(data);
//         if (result.code === "success") {
//             showToast({ variant: "success-solid", message: 'Succès', description: 'Le terrain a été associé.' });
//             setAssociateDialog(false);
//             refresh();
//             return true;
//         }
//         return false;
//     };

//     const getInternshipTypeLabel = (code: string) => {
//         return InternshipTypeOptions.find(opt => opt.value === code)?.label || code;
//     };

//     if (isLoading) return <BoxedSkeleton />;

//     if (error || !data) {
//         return (
//             <div className="min-h-screen bg-gray-50/50 p-6 flex items-center justify-center">
//                 <Button onClick={() => router.back()}><ArrowLeft className="mr-2 h-4 w-4" /> Retour</Button>
//             </div>
//         );
//     }

//     const { internship, evaluator, ue, curriculum, academic_year, stats } = data;
//     const duration = Math.ceil((new Date(internship.end_date).getTime() - new Date(internship.start_date).getTime()) / (1000 * 60 * 60 * 24)) + " jours";

//     return (
//         <>
//             <PageHeader
//                 title={
//                     <span
//                         className="block truncate max-w-[300px] md:max-w-[500px] lg:max-w-[700px]"
//                         title={internship.title}
//                     >
//                         {internship.title}
//                     </span>
//                 }
//                 backLabel='Retour'
//                 backUrl='/dashboard/admin/internship-planification'
//                 status={
//                     <Badge
//                         size='sm'
//                         value={internship.is_mandatory === 1 ? 'OBLIGATOIRE' : 'OPTIONNEL'}
//                         label={internship.is_mandatory === 1 ? 'Obligatoire' : 'Optionnel'}
//                         variant={internship.is_mandatory === 1 ? "danger" : "neutral"}
//                     />
//                 }
//                 description={`Type: ${getInternshipTypeLabel(internship.internship_type_code)}`}
//             >
//                 <div className="flex items-center gap-2">
//                     <DropdownMenu>
//                         <DropdownMenuTrigger asChild>
//                             <Button variant="outline" size="icon" className="h-9 w-9 border-gray-200">
//                                 <MoreHorizontal className="h-4 w-4" />
//                             </Button>
//                         </DropdownMenuTrigger>
//                         <DropdownMenuContent align="end" className="w-56">
//                             <DropdownMenuLabel>Actions de gestion</DropdownMenuLabel>
//                             <DropdownMenuSeparator />
//                             <DropdownMenuItem onClick={() => setIsUpdateModalOpen(true)}>
//                                 <Edit className="mr-2 h-4 w-4 text-blue-600" /> Modifier les détails
//                             </DropdownMenuItem>
//                             {/* <DropdownMenuItem onClick={() => setVerifyModalOpen(true)}>
//                                 <Search className="mr-2 h-4 w-4 text-indigo-600" /> Vérifier un terrain
//                             </DropdownMenuItem> */}
//                             <DropdownMenuItem onClick={() => setAssociateDialog(true)}>
//                                 <PlusCircle className="mr-2 h-4 w-4 text-emerald-600" /> Assigner un terrain
//                             </DropdownMenuItem>
//                         </DropdownMenuContent>
//                     </DropdownMenu>
//                 </div>
//             </PageHeader>

//             <div className="p-6 space-y-6">
//                 <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

//                     {/* SECTION: LISTE DES TERRAINS ASSIGNÉS (Using ContentLayout) */}
//                     <CompactContentLayout
//                         title="Terrains de Stage Assignés"
//                         icon={<Building2 size={18} className="text-indigo-600" />}
//                         description={`${locations.length} terrain(s) assigné(s)`}
//                         className="xl:col-span-2"

//                     >
//                         {loadingLocations ? (
//                             <div className="h-24 flex flex-col items-center justify-center gap-2">
//                                 <Clock className="animate-spin h-5 w-5 text-indigo-600" />
//                                 <span className="text-[11px] text-slate-400 font-medium">Chargement des terrains...</span>
//                             </div>
//                         ) : locations.length === 0 ? (
//                             <div className="py-6 text-center border-2 border-dashed border-slate-100 rounded-lg">
//                                 <p className="text-sm text-slate-400 italic">
//                                     Aucun terrain assigné pour le moment.
//                                 </p>
//                             </div>
//                         ) : (
//                             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 py-1">
//                                 {locations.map((loc) => (
//                                     <div
//                                         key={loc.internship_location_code}
//                                         className="flex items-center gap-2.5 p-2 bg-white rounded-lg border border-slate-100 shadow-sm hover:border-indigo-100 transition-colors"
//                                     >
//                                         <div className="h-7 w-7 rounded-md bg-indigo-50 flex items-center justify-center shrink-0">
//                                             <MapPin className="h-3.5 w-3.5 text-indigo-600" />
//                                         </div>

//                                         <div className="min-w-0">
//                                             <p className="text-[13px] font-semibold text-slate-800 truncate leading-tight">
//                                                 {loc.location.name}
//                                             </p>
//                                             <p className="text-[11px] text-slate-400 truncate leading-tight">
//                                                 {loc.location.address}
//                                             </p>
//                                         </div>
//                                     </div>
//                                 ))}
//                             </div>
//                         )}
//                     </CompactContentLayout>

//                     {/* STYLE 1: DETAILS & PERIOD (From Student Page) */}
//                     <CompactContentLayout
//                         title="Détails et Période"
//                         icon={<Briefcase size={18} className="text-indigo-600" />}
//                         cardClassName="shadow-sm border-slate-200"
//                     >
//                         <div className="space-y-4 text-sm">
//                             {/* Planning & Info Section */}
//                             <div className="space-y-2">
//                                 <p className="flex justify-between md:justify-start md:gap-2">
//                                     <span className="text-gray-500">Durée estimée :</span>
//                                     <span className="font-medium">{duration}</span>
//                                 </p>

//                                 {/* NEW: Evaluator displayed in the same style as Duration */}
//                                 <div className="text-[12px] flex items-start justify-between md:justify-start md:gap-4">
//                                     <span className="text-gray-500 shrink-0">Évaluateur :</span>
//                                     <div className="flex flex-col text-right md:text-left">
//                                         <span className="font-medium leading-tight">
//                                             {`${evaluator.first_name} ${evaluator.last_name}`}
//                                         </span>
//                                         <span className=" text-slate-400 font-medium leading-tight">
//                                             {evaluator.email}
//                                         </span>
//                                     </div>
//                                 </div>
//                             </div>

//                             {/* Date Grid */}
//                             <div className="grid grid-cols-2 gap-3">
//                                 <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
//                                     <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Date de Début</span>
//                                     <span className="text-sm font-semibold text-slate-700">
//                                         {new Date(internship.start_date).toLocaleDateString("fr-FR")}
//                                     </span>
//                                 </div>
//                                 <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
//                                     <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Date de Fin</span>
//                                     <span className="text-sm font-semibold text-slate-700">
//                                         {new Date(internship.end_date).toLocaleDateString("fr-FR")}
//                                     </span>
//                                 </div>
//                             </div>
//                         </div>
//                     </CompactContentLayout>

//                     {/* STYLE 2: CURRICULUM & STATS (From Student Page) */}
//                     <CompactContentLayout
//                         title="Cursus  Statistiques"
//                         icon={<BookOpen size={18} className="text-emerald-600" />}
//                         cardClassName="shadow-sm border-slate-200"
//                     >
//                         <div className="space-y-4 text-sm">
//                             {/* Academic Info Section */}
//                             <div className="space-y-2">
//                                 {/* <h4 className="flex items-center gap-2 font-semibold text-gray-700">
//                                     <GraduationCap size={16} className="text-slate-400" />
//                                     Informations Académiques
//                                 </h4> */}
//                                 <div className="space-y-1 pl-6"> {/* Padding left to align under the icon */}
//                                     <p className="flex justify-between md:justify-start md:gap-2">
//                                         <span className="text-gray-500">Programme :</span>
//                                         <span className="font-medium">{curriculum.curriculum_name}</span>
//                                     </p>
//                                     <p className="flex justify-between md:justify-start md:gap-2">
//                                         <span className="text-gray-500">Niveau d'étude :</span>
//                                         <span className="font-medium">{curriculum.study_level}</span>
//                                     </p>
//                                     <p className="flex justify-between md:justify-start md:gap-2">
//                                         <span className="text-gray-500">Unité d'Ens. :</span>
//                                         <span className="font-medium truncate">{ue?.course_unit_name} ({ue?.course_unit_code})</span>
//                                     </p>
//                                     <p className="flex justify-between md:justify-start md:gap-2">
//                                         <span className="text-gray-500">Terrains Ouverts. :</span>
//                                         <span className="font-medium truncate">{stats.locations_count}</span>
//                                     </p>
//                                     <p className="flex justify-between md:justify-start md:gap-2">
//                                         <span className="text-gray-500">Étudiants Placés. :</span>
//                                         <span className="font-medium truncate">{stats.placements_count}</span>
//                                     </p>
//                                 </div>
//                             </div>
//                         </div>
//                     </CompactContentLayout>
//                     {/* STYLE 3: OBJECTIVES (Full Width from Student Page) */}
//                     <CompactContentLayout
//                         title="Objectifs & Compétences"
//                         icon={<Target size={18} className="text-orange-600" />}
//                         className="xl:col-span-2"
//                         cardClassName="shadow-sm border-slate-200"
//                     >
//                         <div className="space-y-4">
//                             {/* Grid for Objectives and Skills */}
//                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                                 <InfoCard
//                                     title="Objectifs Pédagogiques"
//                                     variant="indigo"
//                                     description={internship.objectives || "Aucun objectif défini."}
//                                     quote={true}
//                                     isLoading={isLoading}
//                                 />

//                                 <InfoCard
//                                     title="Compétences à Acquérir"
//                                     variant="emerald"
//                                     description={internship.skills_to_acquire || "Non renseignées."}
//                                     quote={false}
//                                     isLoading={isLoading}
//                                 />
//                             </div>

//                             {/* Footer Notes */}
//                             {internship.notes && (
//                                 <div className="mt-4">
//                                     <InfoCard
//                                         title="Notes complémentaires"
//                                         variant="slate"
//                                         description={internship.notes}
//                                         quote={false}
//                                         isLoading={isLoading}
//                                         icon={Info}
//                                     />
//                                 </div>
//                             )}
//                             </div>
//                     </CompactContentLayout>

//                 </div>
//             </div>

//             <DialogUpdateInternshipPlanningModal
//                 isOpen={isUpdateModalOpen}
//                 onClose={() => setIsUpdateModalOpen(false)}
//                 internshipData={data}
//                 onUpdate={handleUpdateSubmit}
//             />
//             {/* <DialogVerifyLocationModal
//                 isOpen={verifyModalOpen}
//                 onClose={() => setVerifyModalOpen(false)}
//                 onVerified={handleVerifiedSuccess}
//             /> */}
//             <DialogAssociateLocationModal
//                 isOpen={associateDialog}
//                 onClose={() => setAssociateDialog(false)}
//                 onSave={handleAssociateLocation}
//                 internshipCode={internship.internship_code}
//             // defaultLocationCode={verifiedLocationCode}
//             />
//         </>
//     );
// };

// export default InternshipPlanningDetailPage;




