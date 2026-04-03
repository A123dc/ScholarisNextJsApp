'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import { useRouter } from "next/navigation";
import {
    BookOpen, Briefcase, Target, MapPin, Info,
    Download
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    useInternshipPlanningDetails
} from '@/hooks/feature/plannification-area/useplanningInternshipArea';
import PageHeader from '@/layout/PageHeader';
import BoxedSkeleton from '@/components/Skeletons/BoxedSkeleton';
import Badge from "@/components/custom-ui/Badge";
import CompactContentLayout from '@/layout/CompactContentLayout';
import InfoCard from '@/layout/InfoCard';
import { InternshipStatusCode, InternshipTypeOptions } from '@/constant';
import DialogStudentInternshipModalViewer from '@/components/features/student-my-internship/modal/DialogStudentInternshipModalViewer';
import { translateInternshipStatus } from '@/lib/utils';

const InternshipStudentDetailPage = () => {
    const params = useParams();
    const router = useRouter();
    const internshipCode = params.internshipId as string;
    const [ispenModal,setIsOpenModal] = useState(false);

    const { data, isLoading, error } = useInternshipPlanningDetails(internshipCode);
  
    const getInternshipTypeLabel = (code: string) => {
        return InternshipTypeOptions.find(opt => opt.value === code)?.label || code;
    };


    if (isLoading) return <BoxedSkeleton />;
    if (error || !data) return <div className="p-6 text-center"><Button onClick={() => router.back()}>Retour</Button></div>;

    const { internship, evaluator, ue, curriculum, stats, assignment } = data;
    const duration = Math.ceil((new Date(internship.end_date).getTime() - new Date(internship.start_date).getTime()) / (1000 * 60 * 60 * 24)) + " jours";

    const activeAssignment = assignment && assignment.length > 0 ? assignment[0] : null;

    return (
        <>
            <PageHeader
                title={
                    <span
                        className="block truncate"
                        title={internship.title}
                    >
                        {internship.title}
                    </span>
                }
                backLabel='Retour'
                backUrl='/dashboard/student/internship/'
                status={
                     <Badge
                        size='sm'
                        label={translateInternshipStatus(internship.status_code)}
                        variant={
                            internship.status_code === InternshipStatusCode.PLANNED
                                ? "success"
                                : internship.status_code === InternshipStatusCode.DONE
                                    ? "warning"
                                    : "neutral"
                        }
                    />
                }
                description={getInternshipTypeLabel(internship.internship_type_code)}
            >

                <Button onClick={() =>{setIsOpenModal(true)}} variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Exporter
                </Button>
            </PageHeader>

            <div className="p-2">
                <div className="p-4 md:p-6 grid grid-cols-1 xl:grid-cols-2 gap-6">

                    <CompactContentLayout
                        title="Affectation et Lieu de Stage"
                        icon={<MapPin size={18} />}
                        cardClassName="shadow-sm border-slate-200"
                    >
                        {activeAssignment ? (
                            <div className="space-y-4">
                                <div className="space-y-1">
                                    <div className="flex items-center justify-between">
                                        {/* <span className=" font-medium text-slate-600 leading-tight">
                                            {activeAssignment.location_name}
                                        </span> */}
                                        <div className="flex justify-between md:justify-start md:gap-1">
                                            <span className="text-slate-600">Terrain de stage:</span>
                                            <span>
                                                {activeAssignment.location_name}
                                            </span>
                                        </div>
                                        <Badge
                                            size="sm"
                                            variant={activeAssignment.status === "PLANNED" ? "info" : "success"}
                                            label={activeAssignment.status === "PLANNED" ? "Planifié" : activeAssignment.status}
                                        />
                                    </div>
                                    <div className="flex justify-between md:justify-start md:gap-1">
                                        <span className="text-slate-600">Lieu de stage:</span>
                                        <MapPin size={14} className="mt-1 shrink-0" />
                                        <span>{activeAssignment.location_address}</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                    <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                                        <span className=" text-slate-600 block mb-0.5">Date de Placement</span>
                                        <span>
                                            {new Date(activeAssignment.placement_date).toLocaleDateString("fr-FR")}
                                        </span>
                                    </div>
                                    <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                                        <span className=" text-slate-600 block mb-0.5">Disponibilité</span>
                                        <span>{activeAssignment.availability}</span>
                                    </div>
                                </div>

                                {activeAssignment.final_notes && (
                                    <div className="p-3 bg-amber-50 rounded-md border border-amber-100 flex gap-2">
                                        <Info size={16} className="text-amber-600 shrink-0" />
                                        <p className="text-sm text-amber-800 italic">{activeAssignment.final_notes}</p>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="py-8 text-center text-slate-400 italic text-sm">
                                Aucune affectation trouvée pour le moment.
                            </div>
                        )}
                    </CompactContentLayout>

                    <CompactContentLayout
                        title="Détails et Période"
                        icon={<Briefcase size={18} />}
                        cardClassName="shadow-sm border-slate-200"
                    >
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
                                    <span>{new Date(internship.start_date).toLocaleDateString("fr-FR")}</span>
                                </div>
                                <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                                    <span className="text-slate-600 block mb-1">Date de Fin</span>
                                    <span>{new Date(internship.end_date).toLocaleDateString("fr-FR")}</span>
                                </div>
                            </div>
                        </div>
                    </CompactContentLayout>

                    <CompactContentLayout
                        title="Cursus Statistiques"
                        icon={<BookOpen size={18} />}
                        cardClassName="shadow-sm border-slate-200"
                    >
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
                    </CompactContentLayout>

                    <CompactContentLayout
                        title="Objectifs et Compétences"
                        icon={<Target size={18} />}
                        cardClassName="shadow-sm border-slate-200"
                    >
                        <div className="space-y-2">
                            <div className="grid grid-cols-1 gap-2">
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
            </div>

            <DialogStudentInternshipModalViewer
            isOpen={ispenModal}
            onClose={() =>setIsOpenModal(false)}
            data={data}
            
            />
        </>
    );
};

export default InternshipStudentDetailPage;