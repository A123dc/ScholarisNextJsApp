'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
    ArrowLeft, BookOpen, Mail, Calendar, Edit,
    GraduationCap, Info, UserCheck,
    AlertCircle, Layout, ClipboardList,
    Globe, Clock, Fingerprint, History,
    CheckCircle2,
    MapPin,
    Building2,
    MoreHorizontal
} from 'lucide-react';
import {
    Card, CardContent, CardHeader, CardTitle,
} from '@/components/ui/card';
import {
    MoreVertical,
    Settings2,
    Search,
    PlusCircle
} from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from '@/components/ui/button';
import { useInternshipLocations, useInternshipPlanningDetails } from '@/hooks/feature/plannification-area/useplanningInternshipArea';
import PageHeader from '@/layout/PageHeader';
import BoxedSkeleton from '@/components/Skeletons/BoxedSkeleton';
import Badge from "@/components/custom-ui/Badge";
import StatCard from '@/components/cards/StatCard';
import { Separator } from '@/components/ui/separator';
import { InternshipTypeOptions } from '@/constant'; // Importing your constants
import { DialogUpdateInternshipPlanningModal } from '@/components/features/internship-plannification/modal/DialogUpdateInternshipModal';
import { IAssociateLocationToInternship, IUpdateInternshipPlanning, PlannificationItem } from '@/types/plannificationInternshipAreasTypes';
import { associateLocationToInternship, updateInternshipPlanning } from '@/actions/plannificationInternshipAreaAction';
import { showToast } from '@/components/ui/showToast';
import { DialogVerifyLocationModal } from '@/components/features/internship-plannification/modal/DialogVerifyLocationModal';
import { DialogAssociateLocationModal } from '@/components/features/internship-plannification/modal/DialogAssociateLocationModal';
import { PlanningInternshipAreasCard } from '@/components/features/internship-plannification/PlanningInternshipAreasCards';

const InternshipPlanningDetailPage = () => {
    const params = useParams();
    const router = useRouter();
    const internshipCode = params.internplanningId as string;

    const { data, isLoading, error, refresh } = useInternshipPlanningDetails(internshipCode);
    // 1. FETCH THE ACTUAL LOCATIONS HERE
    const { locations, loading: loadingLocations } = useInternshipLocations(internshipCode);
    // --- State for Update Modal ---
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [verifyModalOpen, setVerifyModalOpen] = useState(false);
    const [associateDialog, setAssociateDialog] = useState(false);
    const [verifiedLocationCode, setVerifiedLocationCode] = useState<string | null>(null);

    // --- Update Handler (Mirrored from Table logic) ---
    const handleUpdateSubmit = async (formData: IUpdateInternshipPlanning, code: string) => {
        try {
            const result = await updateInternshipPlanning(code, formData);

            if (result.code === "success") {
                showToast({
                    variant: "success-solid",
                    message: 'Succès',
                    description: 'Planification mise à jour avec succès.',
                    position: 'top-center'
                });
                setIsUpdateModalOpen(false);
                refresh(); // Refresh the detail data
            } else {
                showToast({
                    variant: "error-solid",
                    message: 'Erreur',
                    description: result.error || 'Erreur lors de la mise à jour.',
                    position: 'top-center'
                });
            }
        } catch (err) {
            showToast({
                variant: "error-solid",
                message: 'Erreur',
                description: "Une erreur inattendue est survenue",
                position: 'top-center'
            });
        }
    };

    const handleVerifiedSuccess = (locationCode: string) => {
        setVerifiedLocationCode(locationCode);
        showToast({
            variant: "success-solid",
            message: "Validation terminée",
            description: `Le terrain ${locationCode} est maintenant prêt pour l'assignation.`,
        });
    };

    const handleAssociateLocation = async (data: IAssociateLocationToInternship) => {
        const result = await associateLocationToInternship(data);
        if (result.code === "success") {
            showToast({ variant: "success-solid", message: 'Succès', description: 'Le terrain a été associé au stage.', position: 'top-center' });
            setAssociateDialog(false);
            refresh();
            return true;
        }
        return false;
    };

    // Helper to find the label for the internship type
    const getInternshipTypeLabel = (code: string) => {
        return InternshipTypeOptions.find(opt => opt.value === code)?.label || code;
    };

    const handleBack = () => {
        router.push('/dashboard/admin/internship-planification');
    };

    if (isLoading) return <BoxedSkeleton />;

    // Logic to handle the update
    if (error || !data) {
        return (
            <div className="min-h-screen bg-gray-50/50 p-6 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-xl font-semibold text-gray-900">Données introuvables</h2>
                    <p className="text-gray-600 mt-2">{error || "La planification demandée n'existe pas."}</p>
                    <Button onClick={handleBack} className="mt-4">
                        <ArrowLeft className="h-4 w-4 mr-2" /> Retour
                    </Button>
                </div>
            </div>
        );
    }

    const { internship, evaluator, ue, curriculum, academic_year, stats } = data;

    return (
        <div className="min-h-screen bg-gray-50/50 pb-10">
            <PageHeader
                title={internship.title}
                backLabel='Retour'
                backUrl='/dashboard/admin/internship-planification'
                status={
                    <Badge
                        value={internship.is_mandatory === 1 ? 'OBLIGATOIRE' : 'OPTIONNEL'}
                        label={internship.is_mandatory === 1 ? 'Obligatoire' : 'Optionnel'}
                        size="sm"
                        variant={internship.is_mandatory === 1 ? "danger" : "neutral"}
                        icon={internship.is_mandatory === 1 ? AlertCircle : Info}
                    />
                }
                description={`Type: ${getInternshipTypeLabel(internship.internship_type_code)} | Réf: ${internship.internship_code}`}
            >
                <div className="flex items-center gap-2">
                    {/* DROPDOWN ACTIONS */}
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
                                <Edit className="mr-2 h-4 w-4 text-blue-600" />
                                <span>Modifier les détails</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setVerifyModalOpen(true)}>
                                <Search className="mr-2 h-4 w-4 text-indigo-600" />
                                <span>Vérifier un terrain</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                disabled={!verifiedLocationCode}
                                onClick={() => setAssociateDialog(true)}
                                className={!verifiedLocationCode ? "opacity-50" : ""}
                            >
                                <PlusCircle className={`mr-2 h-4 w-4 ${verifiedLocationCode ? "text-emerald-600" : "text-gray-400"}`} />
                                <span>Assigner un terrain</span>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuLabel className="text-[10px] font-normal text-gray-400">
                                {verifiedLocationCode
                                    ? `Terrain prêt: ${verifiedLocationCode}`
                                    : "Aucun terrain vérifié"}
                            </DropdownMenuLabel>
                        </DropdownMenuContent>
                    </DropdownMenu>

                </div>
            </PageHeader>
            <div className="p-6 space-y-6">
                {/* STATS ROW */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <StatCard
                        title="Terrains de stage"
                        value={stats.locations_count}
                        icon={Globe}
                        variant="info"
                        compact
                    />
                    <StatCard
                        title="Étudiant(s) placés au Stage"
                        value={stats.placements_count}
                        icon={UserCheck}
                        variant="success"
                        compact
                    />
                    <StatCard
                        title="Unité d'Enseignement"
                        value={ue.course_unit_name}
                        icon={BookOpen}
                        variant="warning"
                        compact
                    >
                        <span className="text-xs font-mono opacity-80">Code: {ue.course_unit_code}</span>
                    </StatCard>
                </div>

                {/* SECTION: LISTE DES TERRAINS ASSIGNÉS */}
                <Card className="border-0 shadow-sm md:col-span-2">
                    <CardHeader className="pb-4 border-b border-gray-100">
                        <CardTitle className="text-lg font-medium text-gray-900 flex items-center">
                            <Building2 className="h-5 w-5 mr-2 text-indigo-600" />
                            Terrains de Stage Assignés
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6">
                        {loadingLocations ? (
                            <div className="space-y-2">
                                <div className="h-4 bg-gray-200 animate-pulse rounded w-1/3"></div>
                                <div className="h-4 bg-gray-200 animate-pulse rounded w-1/4"></div>
                            </div>
                        ) : locations.length === 0 ? (
                            <p className="text-sm text-gray-500 italic">Aucun terrain n'a été assigné à ce stage.</p>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-3 gap-x-6">
                                {locations.map((loc) => (
                                    <div
                                        key={loc.internship_location_code}
                                        className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors group"
                                    >
                                        <div className="h-8 w-8 rounded bg-indigo-50 flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                            <MapPin className="h-4 w-4" />
                                        </div>
                                        <div className="flex flex-col min-w-0">
                                            <span className="text-sm font-semibold text-gray-800 truncate">
                                                {loc.location.name}
                                            </span>
                                            <span className="text-[10px] text-gray-400 truncate">
                                                {loc.location.address}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* MAIN GRID */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                    {/* ROW 1: FULL WIDTH DETAILS */}
                    <Card className="border-0 shadow-sm md:col-span-2">
                        <CardHeader className="pb-4 border-b border-gray-100 flex flex-row items-center justify-between">
                            <CardTitle className="text-lg font-medium text-gray-900 flex items-center">
                                <Layout className="h-5 w-5 mr-2 text-indigo-600" />
                                Détails de la Planification
                            </CardTitle>
                            <div className="hidden sm:flex items-center gap-4 text-[10px] text-gray-400 font-mono">
                                <span>CRÉÉ: {new Date(internship.created_at).toLocaleString()}</span>
                                <span>MAJ: {new Date(internship.updated_at).toLocaleString()}</span>
                            </div>
                        </CardHeader>
                        <CardContent className="pt-6 space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Objectifs pédagogiques</label>
                                    <p className="text-sm text-gray-700 leading-relaxed bg-blue-50/30 p-4 rounded-xl border border-blue-100/50">
                                        {internship.objectives}
                                    </p>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Compétences à acquérir</label>
                                    <p className="text-sm text-gray-700 leading-relaxed bg-emerald-50/30 p-4 rounded-xl border border-emerald-100/50">
                                        {internship.skills_to_acquire}
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-gray-50/80 p-4 rounded-lg border border-gray-100">
                                <div>
                                    <dt className="text-[10px] text-gray-500 uppercase mb-1 flex items-center gap-1"><Calendar className="h-3 w-3" /> Début</dt>
                                    <dd className="text-sm font-bold">{new Date(internship.start_date).toLocaleDateString()}</dd>
                                </div>
                                <div>
                                    <dt className="text-[10px] text-gray-500 uppercase mb-1 flex items-center gap-1"><Calendar className="h-3 w-3" /> Fin</dt>
                                    <dd className="text-sm font-bold">{new Date(internship.end_date).toLocaleDateString()}</dd>
                                </div>
                                {/* <div>
                                    <dt className="text-[10px] text-gray-500 uppercase mb-1 flex items-center gap-1"><Fingerprint className="h-3 w-3" /> Année Acad.</dt>
                                    <dd className="text-sm font-mono font-semibold">{internship.academic_year_code}</dd>
                                </div> */}
                                {/* <div>
                                    <dt className="text-[10px] text-gray-500 uppercase mb-1 flex items-center gap-1"><ClipboardList className="h-3 w-3" /> Type Code</dt>
                                    <dd className="text-sm font-mono">{internship.internship_type_code}</dd>
                                </div> */}
                            </div>
                        </CardContent>
                    </Card>

                    {/* ROW 2 - COL 1: EVALUATOR */}
                    <StatCard
                        title="Évaluateur"
                        value={`${evaluator.first_name} ${evaluator.last_name}`}
                        icon={UserCheck}
                        variant="info"
                    >
                        <div className="mt-3 flex items-center gap-4">
                            {/* Avatar */}
                            <div className="h-12 w-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
                                {evaluator.first_name[0]}
                                {evaluator.last_name[0]}
                            </div>

                            {/* Infos */}
                            <div className="min-w-0">
                                <p className="text-xs text-gray-500 flex items-center gap-1">
                                    <Mail className="h-3 w-3" />
                                    {evaluator.email}
                                </p>

                                <p className="text-[9px] text-gray-400 mt-1 font-mono">
                                    ID: {evaluator.user_code}
                                </p>
                            </div>
                        </div>
                    </StatCard>


                    {/* ROW 2 - COL 2: CURRICULUM */}
                    <StatCard
                        title="Cursus Académique"
                        value={curriculum.curriculum_name}
                        icon={GraduationCap}
                        variant="warning"
                    >
                        <div className="mt-3 space-y-3">
                            {/* Main info */}
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-[11px] text-gray-500">
                                        {curriculum.program_code} • {curriculum.study_level}
                                    </p>
                                </div>

                                <Badge variant="neutral" label={academic_year.label} size="sm" />
                            </div>

                            <Separator />

                            {/* Meta */}
                            <div className="flex justify-between text-[10px] text-gray-400 font-medium">
                                <span>CODE: {curriculum.curriculum_code}</span>
                                <span>
                                    PÉRIODE: {new Date(academic_year.start_date).getFullYear()} -{" "}
                                    {new Date(academic_year.end_date).getFullYear()}
                                </span>
                            </div>
                        </div>
                    </StatCard>

                    {/* FULL WIDTH FOOTER: NOTES */}
                    <StatCard
                        title="Notes complémentaires"
                        value=""
                        icon={Info}
                        variant="info"
                        className="md:col-span-2 bg-gray-50 shadow-sm"
                        compact
                    >
                        <p className="text-sm text-gray-600 italic leading-relaxed mt-1">
                            {internship.notes || "Aucune note spécifique n'est rattachée à cette planification."}
                        </p>
                    </StatCard>


                </div>
            </div>

            <DialogUpdateInternshipPlanningModal
                isOpen={isUpdateModalOpen}
                onClose={() => setIsUpdateModalOpen(false)}
                internshipData={data} // Pass the full 'data' object (PlannificationItem)
                onUpdate={handleUpdateSubmit}
            />
            <DialogVerifyLocationModal
                isOpen={verifyModalOpen}
                onClose={() => setVerifyModalOpen(false)}
                onVerified={handleVerifiedSuccess}
            />

            <DialogAssociateLocationModal
                isOpen={associateDialog}
                onClose={() => setAssociateDialog(false)}
                onSave={handleAssociateLocation}
                internshipCode={internship.internship_code}
                defaultLocationCode={verifiedLocationCode}
            />

        </div>
    );
};

export default InternshipPlanningDetailPage;