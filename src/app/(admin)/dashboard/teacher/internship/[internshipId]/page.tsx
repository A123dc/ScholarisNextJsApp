'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useRouter } from "@bprogress/next/app";
import {
    BookOpen, Users,
    Briefcase, Target,
    ClipboardSignature,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    useInternshipPlanningDetails,
    useInternshipCandidates
} from '@/hooks/feature/plannification-area/useplanningInternshipArea';
import PageHeader from '@/layout/PageHeader';
import BoxedSkeleton from '@/components/Skeletons/BoxedSkeleton';
import Badge from "@/components/custom-ui/Badge";
import CompactContentLayout from '@/layout/CompactContentLayout';
import InfoCard from '@/layout/InfoCard';
import { InternshipTypeOptions } from '@/constant';
import { StudentListSection } from '@/components/features/teacher-my-internship/StudentListSection';
import { generatesInternshipFeedback } from '@/actions/plannificationInternshipAreaAction';
import { showToast } from '@/components/ui/showToast';

const InternshipTeacherDetailPage = () => {
    const params = useParams();
    const router = useRouter();
    const internshipCode = params.internshipId as string;

    const { data, isLoading, error, refresh } = useInternshipPlanningDetails(internshipCode);
    const { candidates, isLoading: loadingCandidates, refresh: refreshCandidates } = useInternshipCandidates(internshipCode);
    // const [isInitializing, setIsInitializing] = useState(false);

    useEffect(() => {
        console.log("Liste des candidats mise à jour :", candidates);
    }, [candidates]);

    // const handleInitializeFeedback = async () => {
    //     setIsInitializing(true);
    //     try {
    //         const result = await generatesInternshipFeedback(internshipCode);
    //         if (result.code === 'success') {
    //             showToast({
    //                 variant: "success-solid",
    //                 message: "Succès",
    //                 description: "Les formulaires ont été envoyés aux étudiants."
    //             });
    //             refreshCandidates();
    //         } else {
    //             showToast({
    //                 variant: "success-solid",
    //                 message: "Succès",
    //                 description: "Erreur lors de l'initialisation."
    //             });
    //         }
    //     } catch (err) {
    //         showToast({
    //             variant: "success-solid",
    //             message: "Succès",
    //             description: "Une erreur inattendue est survenue."
    //         });
    //     } finally {
    //         setIsInitializing(false);
    //     }
    // };

    const getInternshipTypeLabel = (code: string) => {
        return InternshipTypeOptions.find(opt => opt.value === code)?.label || code;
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
                        title={internship.title}
                    >
                        {internship.title}
                    </span>
                }
                backLabel='Retour'
                backUrl='/dashboard/teacher/internship'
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
                {/* <div className="flex items-center gap-2">
                    <Button
                        onClick={handleInitializeFeedback}
                        disabled={isInitializing || stats.placements_count === 0}
                        variant={"info"}
                    >
                        <ClipboardSignature size={18} />
                        {isInitializing ? "Initialisation..." : "Initialiser les Feedbacks"}
                    </Button>
                </div> */}
            </PageHeader>

            <div className="w-full p-2 md:p-4 space-y-6">
                <div className="w-full">
                    <CompactContentLayout
                        title="Informations Générales du Stage"
                        icon={<Briefcase size={18} className="text-indigo-600" />}
                        cardClassName="shadow-sm border-slate-200 w-full"
                    // contentClassName="p-2 md:p-4"
                    >
                        <div className="space-y-8">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

                                {/* 1. Détails et Période */}
                                <div className="space-y-8">
                                    <div className="space-y-2">
                                        <div className="flex justify-between md:justify-start md:gap-1">
                                            <span className="text-slate-600">Durée estimée :</span>
                                            <span>{duration}</span>
                                        </div>
                                        <div className="flex items-start justify-between md:justify-start md:gap-1">
                                            <span className="text-slate-600 shrink-0">Évaluateur :</span>
                                            <div className="flex flex-row flex-wrap items-center gap-1.5 text-right md:text-left">
                                                <span>
                                                    {`${evaluator.first_name} ${evaluator.last_name}`}
                                                </span>
                                                <span className="text-slate-600">({evaluator.email})</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                                            <span className="text-slate-600 block mb-1">Date de Début</span>
                                            <span>{new Date(internship.start_date).toLocaleDateString("fr-FR")}</span>
                                        </div>
                                        <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                                            <span className="text-slate-600 block mb-1">Date de Fin</span>
                                            <span>{new Date(internship.end_date).toLocaleDateString("fr-FR")}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* 2. Cursus & Statistiques */}
                                <div>
                                    <div className="space-y-2">

                                        <div className="flex flex-col md:flex-row md:gap-1">
                                            <span className="text-gray-600 shrink-0">Programme :</span>
                                            <span className=" break-words">{curriculum.curriculum_name}</span>
                                        </div>
                                        <div className="flex justify-between md:justify-start md:gap-1">
                                            <span className="text-gray-600 shrink-0">Niveau :</span>
                                            <span>{curriculum.study_level ?? "N/A"}</span>
                                        </div>
                                        <div className="flex justify-between md:justify-start md:gap-1">
                                            <span className="text-gray-600 shrink-0">Unité d&apos;Ens. :</span>
                                            <span>{ue?.course_unit_name ?? "N/A"}</span>
                                        </div>

                                        <div className="flex justify-between md:justify-start md:gap-1">
                                            <span className="text-gray-600 shrink-0">Terrains :</span>
                                            <span>{stats.locations_count ?? "N/A"}</span>
                                        </div>
                                        <div className="flex justify-between md:justify-start md:gap-1">
                                            <span className="text-gray-600 shrink-0">Étudiants Placés :</span>
                                            <span>{stats.placements_count}</span>
                                        </div>
                                    </div>


                                </div>
                            </div>

                            {/* 3. Objectifs & Compétences (Full Width interne) */}
                            <div>
                                <h4 className="font-semibold text-slate-800 flex items-center gap-2 mb-6">
                                    <Target size={16} className="text-orange-600" />
                                    Objectifs & Compétences du Stage
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                                    <div className="mt-6">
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
                        </div>
                    </CompactContentLayout>
                </div>

                {/* SECTION 2 : LISTE DES ÉTUDIANTS (FULL WIDTH) */}
                <div className="w-full">
                    <CompactContentLayout
                        title="Liste des Étudiants"
                        icon={<Users className="w-5 h-5 text-blue-600" />}
                        cardClassName="shadow-sm border-slate-200 w-full"
                    >
                        <StudentListSection
                            candidates={candidates}
                            isLoading={loadingCandidates}
                        />
                    </CompactContentLayout>
                </div>
            </div>


        </>
    );
};

export default InternshipTeacherDetailPage;














