'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from '@bprogress/next/app';
import { Users, Briefcase, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    useInternshipPlanningDetails,
    useInternshipPlacementsForEvaluations,
} from '@/hooks/feature/plannification-area/useplanningInternshipArea';
import PageHeader from '@/layout/PageHeader';
import BoxedSkeleton from '@/components/Skeletons/BoxedSkeleton';
import Badge from '@/components/custom-ui/Badge';
import CompactContentLayout from '@/layout/CompactContentLayout';
import InfoCard from '@/layout/InfoCard';
import { InternshipTypeOptions } from '@/constant';
import { PlacementEvaluationListSection } from '@/components/features/teacher-my-internship';
import { getFeedbackFormFromResponse } from '@/actions/feedbackAction';
import { transformAPIStudentFormToUI } from '@/lib/feedbackTransformers';
import type { UIStudentFeedbackForm } from '@/types/feedbackTypes';
import type { IGetFeedbackFormFromResponse } from '@/types/feedbackTypes';
import { showToast } from '@/components/ui/showToast';
import { translateInternshipStatus } from '@/lib/utils';

interface InternshipEvaluationDetailContentProps {
    internshipCode: string;
    backUrl: string;
}

export const InternshipEvaluationDetailContent = ({
    internshipCode,
    backUrl,
}: InternshipEvaluationDetailContentProps) => {
    const router = useRouter();
    const {
        data,
        isLoading,
        error,
        refresh: refreshInternshipDetails,
    } = useInternshipPlanningDetails(internshipCode);
    const evaluatorUserCode = data?.evaluator?.user_code;
    const { placements, isLoading: loadingPlacements, refresh: refreshPlacements } =
        useInternshipPlacementsForEvaluations(internshipCode, evaluatorUserCode);

    // const [sharedEvaluationForm, setSharedEvaluationForm] = useState<UIStudentFeedbackForm | null>(null);
    const [evaluationForms, setEvaluationForms] = useState<UIStudentFeedbackForm[]>([]);
    const [formLoading, setFormLoading] = useState(false);
    const [maxGrade] = useState(20);

    const handleEvaluationSuccess = useCallback(async () => {
        await Promise.all([refreshPlacements(), refreshInternshipDetails()]);
    }, [refreshPlacements, refreshInternshipDetails]);

    const loadSharedForm = useCallback(async () => {
        if (placements.length === 0) return;
        // const firstResponseCode = placements[0].response_code;
        // const placementMaxGrade = placements[0].max_grade;
        // setMaxGrade(placementMaxGrade);
        setFormLoading(true);
        // setSharedEvaluationForm(null);
        try {
            const firstResponseCode = placements[0].response_code;
            const result = await getFeedbackFormFromResponse(firstResponseCode);
            if (result.code === 'success' && result.data) {
                // const body = (result.data as { body?: IGetFeedbackFormFromResponse }).body ?? result.data;
                // setSharedEvaluationForm(transformAPIStudentFormToUI(body as IGetFeedbackFormFromResponse));
                // On récupère le body
                // const body = (result.data as any).body ?? result.data;
                const resultData = result.data as { body?: IGetFeedbackFormFromResponse } | IGetFeedbackFormFromResponse;

                // 2. On extrait le body sans utiliser 'any'
                const body = (resultData as { body?: IGetFeedbackFormFromResponse }).body ?? resultData;

                // 2. Vérifiez si l'API renvoie un tableau ou un objet unique
                // Si c'est déjà un tableau, on transforme chaque élément.
                // Sinon, on le transforme et on le met dans un tableau.
                const formsArray = Array.isArray(body)
                    ? body.map(f => transformAPIStudentFormToUI(f))
                    : [transformAPIStudentFormToUI(body as IGetFeedbackFormFromResponse)];

                setEvaluationForms(formsArray);
            } else if (result.code === '404') {
                showToast({
                    variant: 'info-solid',
                    message: 'Erreur',
                    description: 'Aucun formulaire d\'évaluation trouvé',
                    position: 'top-center',
                });
            } else {
                showToast({
                    variant: 'error-solid',
                    message: 'Erreur',
                    description: result.error || 'Impossible de charger le formulaire d\'évaluation',
                    position: 'top-center',
                });
            }
        } catch (err) {
            console.error('Error loading shared evaluation form:', err);
            showToast({
                variant: 'error-solid',
                message: 'Erreur',
                description: 'Impossible de charger le formulaire d\'évaluation',
                position: 'top-center',
            });
        } finally {
            setFormLoading(false);
        }
    }, [placements]);

    // useEffect(() => {
    //     if (placements.length > 0 && !sharedEvaluationForm) {
    //         loadSharedForm();
    //     } else if (placements.length === 0) {
    //         setSharedEvaluationForm(null);
    //     }
    // }, [placements.length, sharedEvaluationForm, loadSharedForm]);

    useEffect(() => {
        // Supprimez la vérification "!sharedEvaluationForm" pour permettre la mise à jour
        if (placements.length > 0) {
            loadSharedForm();
        } else {
            setEvaluationForms([]);
        }
    }, [placements, loadSharedForm]);

    const getInternshipTypeLabel = (code: string) =>
        InternshipTypeOptions.find((opt) => opt.value === code)?.label ?? code;

    if (isLoading) return <BoxedSkeleton />;
    if (error || !data) {
        return (
            <div className="p-6 text-center">
                <Button onClick={() => router.back()}>Retour</Button>
            </div>
        );
    }

    const { internship, evaluator, ue, curriculum, stats } = data;
    const days = Math.ceil(
        (new Date(internship.end_date).getTime() - new Date(internship.start_date).getTime()) / (1000 * 60 * 60 * 24)
    );
    const duration = `${days} jours`;

    return (
        <>
            <PageHeader
                title={
                    <span title={internship.title}>
                        {internship.title}
                    </span>
                }
                backLabel='Retour'
                backUrl={backUrl}
                status={
                    <Badge
                        size='sm'
                        label={translateInternshipStatus(internship.status_code)}
                        value={internship.status_code}
                    />
                }
                description={getInternshipTypeLabel(internship.internship_type_code)}
            >
            </PageHeader>

            <div className="w-full p-4 md:p-6 space-y-6">
                <div className="w-full">
                    <CompactContentLayout
                        title="Informations Générales du Stage"
                        icon={<Briefcase size={18} className="text-indigo-600" />}
                        cardClassName="shadow-sm border-slate-200 w-full"
                    >
                        <div className="space-y-8">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                <div className="space-y-4">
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
                                            <span>{new Date(internship.start_date).toLocaleDateString('fr-FR')}</span>
                                        </div>
                                        <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                                            <span className="text-slate-600 block mb-1">Date de Fin</span>
                                            <span>{new Date(internship.end_date).toLocaleDateString('fr-FR')}</span>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <div className="space-y-2">
                                        <div className="flex flex-col md:flex-row md:gap-1">
                                            <span className="text-gray-600 shrink-0">Programme :</span>
                                            <span className="break-words">{curriculum.curriculum_name}</span>
                                        </div>
                                        <div className="flex justify-between md:justify-start md:gap-1">
                                            <span className="text-gray-600 shrink-0">Niveau :</span>
                                            <span>{curriculum.study_level ?? 'N/A'}</span>
                                        </div>
                                        <div className="flex justify-between md:justify-start md:gap-1">
                                            <span className="text-gray-600 shrink-0">Unité d&apos;Ens. :</span>
                                            <span>{ue?.course_unit_name ?? 'N/A'}</span>
                                        </div>
                                        <div className="flex justify-between md:justify-start md:gap-1">
                                            <span className="text-gray-600 shrink-0">Terrains :</span>
                                            <span>{stats.locations_count ?? 'N/A'}</span>
                                        </div>
                                        <div className="flex justify-between md:justify-start md:gap-1">
                                            <span className="text-gray-600 shrink-0">Étudiants Placés :</span>
                                            <span>{stats.placements_count}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h4 className="font-semibold text-slate-800 flex items-center gap-2 mb-6">
                                    <Target size={16} className="text-orange-600" />
                                    Objectifs & Compétences du Stage
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <InfoCard
                                        title="Objectifs pédagogiques"
                                        value={internship.objectives || 'Aucun objectif défini.'}
                                        variant="info"
                                        compact
                                    />
                                    <InfoCard
                                        title="Compétences à acquérir"
                                        value={internship.skills_to_acquire || 'Non renseignées.'}
                                        variant="success"
                                        compact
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
                                        />
                                    </div>
                                )}
                            </div>
                        </div>
                    </CompactContentLayout>
                </div>

                <div className="w-full">
                    <CompactContentLayout
                        title="Placements à évaluer"
                        icon={<Users className="w-5 h-5 text-blue-600" />}
                        cardClassName="shadow-sm border-slate-200 w-full"
                    >
                        <PlacementEvaluationListSection
                            placements={placements}
                            isLoading={loadingPlacements}
                            // Change this line: Wrap the single form in an array or pass null as empty array
                            feedbackForms={evaluationForms}
                            formLoading={formLoading}
                            maxGrade={maxGrade}
                            onSuccess={handleEvaluationSuccess}

                        />
                    </CompactContentLayout>
                </div>
            </div>
        </>
    );
};















// 'use client';

// import React, { useState, useEffect, useCallback } from 'react';
// import { useRouter } from '@bprogress/next/app';
// import { Users, Briefcase, Target } from 'lucide-react';
// import { Button } from '@/components/ui/button';
// import {
//     useInternshipPlanningDetails,
//     useInternshipPlacementsForEvaluations,
// } from '@/hooks/feature/plannification-area/useplanningInternshipArea';
// import PageHeader from '@/layout/PageHeader';
// import BoxedSkeleton from '@/components/Skeletons/BoxedSkeleton';
// import Badge from '@/components/custom-ui/Badge';
// import CompactContentLayout from '@/layout/CompactContentLayout';
// import InfoCard from '@/layout/InfoCard';
// import { InternshipTypeOptions } from '@/constant';
// import { PlacementEvaluationListSection } from '@/components/features/teacher-my-internship';
// import { getFeedbackFormFromResponse } from '@/actions/feedbackAction';
// import { transformAPIStudentFormToUI } from '@/lib/feedbackTransformers';
// import type { UIStudentFeedbackForm } from '@/types/feedbackTypes';
// import type { IGetFeedbackFormFromResponse } from '@/types/feedbackTypes';
// import { showToast } from '@/components/ui/showToast';
// import { translateInternshipStatus } from '@/lib/utils';

// interface InternshipEvaluationDetailContentProps {
//     internshipCode: string;
//     backUrl: string;
// }

// export const InternshipEvaluationDetailContent = ({
//     internshipCode,
//     backUrl,
// }: InternshipEvaluationDetailContentProps) => {
//     const router = useRouter();
//     const {
//         data,
//         isLoading,
//         error,
//         refresh: refreshInternshipDetails,
//     } = useInternshipPlanningDetails(internshipCode);
//     const evaluatorUserCode = data?.evaluator?.user_code;
//     const { placements, isLoading: loadingPlacements, refresh: refreshPlacements } =
//         useInternshipPlacementsForEvaluations(internshipCode, evaluatorUserCode);

//     const [sharedEvaluationForm, setSharedEvaluationForm] = useState<UIStudentFeedbackForm | null>(null);
//     const [formLoading, setFormLoading] = useState(false);
//     const [maxGrade, setMaxGrade] = useState(20);

//     const handleEvaluationSuccess = useCallback(async () => {
//         await Promise.all([refreshPlacements(), refreshInternshipDetails()]);
//     }, [refreshPlacements, refreshInternshipDetails]);

//     const loadSharedForm = useCallback(async () => {
//         if (placements.length === 0) return;
//         const firstResponseCode = placements[0].response_code;
//         const placementMaxGrade = placements[0].max_grade;
//         setMaxGrade(placementMaxGrade);
//         setFormLoading(true);
//         setSharedEvaluationForm(null);
//         try {
//             const result = await getFeedbackFormFromResponse(firstResponseCode);
//             if (result.code === 'success' && result.data) {
//                 const body = (result.data as { body?: IGetFeedbackFormFromResponse }).body ?? result.data;
//                 setSharedEvaluationForm(transformAPIStudentFormToUI(body as IGetFeedbackFormFromResponse));
//             } else if (result.code === '404') {
//                 showToast({
//                     variant: 'info-solid',
//                     message: 'Erreur',
//                     description: 'Aucun formulaire d\'évaluation trouvé',
//                     position: 'top-center',
//                 });
//             } else {
//                 showToast({
//                     variant: 'error-solid',
//                     message: 'Erreur',
//                     description: result.error || 'Impossible de charger le formulaire d\'évaluation',
//                     position: 'top-center',
//                 });
//             }
//         } catch (err) {
//             console.error('Error loading shared evaluation form:', err);
//             showToast({
//                 variant: 'error-solid',
//                 message: 'Erreur',
//                 description: 'Impossible de charger le formulaire d\'évaluation',
//                 position: 'top-center',
//             });
//         } finally {
//             setFormLoading(false);
//         }
//     }, [placements]);

//     useEffect(() => {
//         if (placements.length > 0 && !sharedEvaluationForm) {
//             loadSharedForm();
//         } else if (placements.length === 0) {
//             setSharedEvaluationForm(null);
//         }
//     }, [placements.length, sharedEvaluationForm, loadSharedForm]);

//     const getInternshipTypeLabel = (code: string) =>
//         InternshipTypeOptions.find((opt) => opt.value === code)?.label ?? code;

//     if (isLoading) return <BoxedSkeleton />;
//     if (error || !data) {
//         return (
//             <div className="p-6 text-center">
//                 <Button onClick={() => router.back()}>Retour</Button>
//             </div>
//         );
//     }

//     const { internship, evaluator, ue, curriculum, stats } = data;
//     const days = Math.ceil(
//         (new Date(internship.end_date).getTime() - new Date(internship.start_date).getTime()) / (1000 * 60 * 60 * 24)
//     );
//     const duration = `${days} jours`;

//     return (
//         <>
//             <PageHeader
//                 title={
//                     <span title={internship.title}>
//                         {internship.title}
//                     </span>
//                 }
//                 backLabel='Retour'
//                 backUrl={backUrl}
//                 status={
//                     <Badge
//                         size='sm'
//                         label={translateInternshipStatus(internship.status_code)}
//                         value={internship.status_code}
//                     />
//                 }
//                 description={getInternshipTypeLabel(internship.internship_type_code)}
//             >
//             </PageHeader>

//             <div className="w-full p-4 md:p-6 space-y-6">
//                 <div className="w-full">
//                     <CompactContentLayout
//                         title="Informations Générales du Stage"
//                         icon={<Briefcase size={18} className="text-indigo-600" />}
//                         cardClassName="shadow-sm border-slate-200 w-full"
//                     >
//                         <div className="space-y-8">
//                             <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
//                                 <div className="space-y-4">
//                                     <div className="space-y-2">
//                                         <div className="flex justify-between md:justify-start md:gap-1">
//                                             <span className="text-slate-600">Durée estimée :</span>
//                                             <span>{duration}</span>
//                                         </div>
//                                         <div className="flex items-start justify-between md:justify-start md:gap-1">
//                                             <span className="text-slate-600 shrink-0">Évaluateur :</span>
//                                             <div className="flex flex-row flex-wrap items-center gap-1.5 text-right md:text-left">
//                                                 <span>
//                                                     {`${evaluator.first_name} ${evaluator.last_name}`}
//                                                 </span>
//                                                 <span className="text-slate-600">({evaluator.email})</span>
//                                             </div>
//                                         </div>
//                                     </div>
//                                     <div className="grid grid-cols-2 gap-2">
//                                         <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
//                                             <span className="text-slate-600 block mb-1">Date de Début</span>
//                                             <span>{new Date(internship.start_date).toLocaleDateString('fr-FR')}</span>
//                                         </div>
//                                         <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
//                                             <span className="text-slate-600 block mb-1">Date de Fin</span>
//                                             <span>{new Date(internship.end_date).toLocaleDateString('fr-FR')}</span>
//                                         </div>
//                                     </div>
//                                 </div>

//                                 <div>
//                                     <div className="space-y-2">
//                                         <div className="flex flex-col md:flex-row md:gap-1">
//                                             <span className="text-gray-600 shrink-0">Programme :</span>
//                                             <span className="break-words">{curriculum.curriculum_name}</span>
//                                         </div>
//                                         <div className="flex justify-between md:justify-start md:gap-1">
//                                             <span className="text-gray-600 shrink-0">Niveau :</span>
//                                             <span>{curriculum.study_level ?? 'N/A'}</span>
//                                         </div>
//                                         <div className="flex justify-between md:justify-start md:gap-1">
//                                             <span className="text-gray-600 shrink-0">Unité d&apos;Ens. :</span>
//                                             <span>{ue?.course_unit_name ?? 'N/A'}</span>
//                                         </div>
//                                         <div className="flex justify-between md:justify-start md:gap-1">
//                                             <span className="text-gray-600 shrink-0">Terrains :</span>
//                                             <span>{stats.locations_count ?? 'N/A'}</span>
//                                         </div>
//                                         <div className="flex justify-between md:justify-start md:gap-1">
//                                             <span className="text-gray-600 shrink-0">Étudiants Placés :</span>
//                                             <span>{stats.placements_count}</span>
//                                         </div>
//                                     </div>
//                                 </div>
//                             </div>

//                             <div>
//                                 <h4 className="font-semibold text-slate-800 flex items-center gap-2 mb-6">
//                                     <Target size={16} className="text-orange-600" />
//                                     Objectifs & Compétences du Stage
//                                 </h4>
//                                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                                     <InfoCard
//                                         title="Objectifs pédagogiques"
//                                         value={internship.objectives || 'Aucun objectif défini.'}
//                                         variant="info"
//                                         compact
//                                     />
//                                     <InfoCard
//                                         title="Compétences à acquérir"
//                                         value={internship.skills_to_acquire || 'Non renseignées.'}
//                                         variant="success"
//                                         compact
//                                     />
//                                 </div>
//                                 {internship.notes && (
//                                     <div className="mt-6">
//                                         <InfoCard
//                                             title="Notes complémentaires"
//                                             value={internship.notes}
//                                             variant="neutral"
//                                             compact
//                                             quote
//                                         />
//                                     </div>
//                                 )}
//                             </div>
//                         </div>
//                     </CompactContentLayout>
//                 </div>

//                 <div className="w-full">
//                     <CompactContentLayout
//                         title="Placements à évaluer"
//                         icon={<Users className="w-5 h-5 text-blue-600" />}
//                         cardClassName="shadow-sm border-slate-200 w-full"
//                     >
//                         <PlacementEvaluationListSection
//                             placements={placements}
//                             isLoading={loadingPlacements}
//                             feedbackForm={sharedEvaluationForm}
//                             formLoading={formLoading}
//                             maxGrade={maxGrade}
//                             onSuccess={handleEvaluationSuccess}
//                         />
//                     </CompactContentLayout>
//                 </div>
//             </div>
//         </>
//     );
// };
