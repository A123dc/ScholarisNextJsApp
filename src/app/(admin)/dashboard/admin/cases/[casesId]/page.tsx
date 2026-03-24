'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
    User, MessageSquare, Clock, CheckCircle2, Info
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDetailCaseData } from '@/hooks/feature/cases/useCasesData';
import PageHeader from '@/layout/PageHeader';
import Badge from "@/components/custom-ui/Badge";
import CompactContentLayout from '@/layout/CompactContentLayout';
import InfoCard from '@/layout/InfoCard';
import CaseDetailSkeleton from '@/components/features/cases/CaseDetailSkeleton.tsx';

const CaseDetailPage = () => {
    const params = useParams();
    const router = useRouter();
    const caseId = params.casesId as string;

    const { dataCases: data, loadingCases: isLoading, errorCases: error } = useDetailCaseData(caseId);
    console.log("-->data", data);

   if (isLoading) return <CaseDetailSkeleton/>;
    
    if (error || !data) {
        return (
            <div className="p-6 text-center space-y-4">
                <p className="text-slate-500">{error || "Cas introuvable"}</p>
                <Button onClick={() => router.back()}>Retour</Button>
            </div>
        );
    }

     const isPending = data.status_code === "PENDING";
    return (
        <>
            <PageHeader
                title={
                    <span className="block truncate" title={data.case_type_title}>
                        {data.case_type_title}
                    </span>
                }
                backLabel='Retour'
                backUrl='/dashboard/admin/cases/'
                status={
                    <Badge
                        size="sm"
                        variant={isPending ? "warning" : "success"}
                        label={isPending ? "En attente" : data.status_code}
                        icon={isPending ? Clock : CheckCircle2}
                    />
                    
                }
            />

            <div className="p-2 md:p-4">
                <CompactContentLayout
                    title="Détails du Dossier"
                    icon={<Info size={18} />}
                    cardClassName="shadow-sm border-slate-200"
                >
                    <div className="flex flex-col space-y-10 w-full">
                        
                       {/* 1. Contact Info FIRST - Inline Format */}
                        <div className="w-full space-y-4">
                            <div className="flex items-center gap-2 text-slate-600 font-semibold text-sm uppercase tracking-wider">
                                <User size={14} />
                                <span>Informations de l&apos;expéditeur</span>
                            </div>
                            <div className="flex flex-col space-y-3 w-full px-2">
                                <div className="w-full flex items-baseline gap-2">
                                    <p className="font-medium">Nom Complet :</p>
                                    <p>{data.full_name}</p>
                                </div>
                                <div className="w-full flex items-baseline gap-2">
                                    <p className="font-medium">Email :</p>
                                    <p> {data.email}</p>
                                </div>
                                <div className="w-full flex items-baseline gap-2">
                                    <p className="font-medium">Téléphone :</p>
                                    <p>{data.phone || "Non renseigné"}</p>
                                </div>
                            </div>
                        </div>

                        {/* 2. Message Content - Full Width */}
                        <div className="w-full space-y-2">
                            <div className="flex items-center gap-2 text-slate-600 font-semibold text-sm uppercase tracking-wider">
                                <MessageSquare size={14} />
                                <span>Contenu de la demande</span>
                            </div>
                            <div className="w-full">
                                 <InfoCard title="Type" value={data.case_type_code} variant="purple" compact/>
                            </div>
                            <div className="flex flex-col space-y-3 w-full">
                                <InfoCard title="Message" value={data.message} variant="info" compact/>
                                <InfoCard title="Thématique" value={data.case_topic_code} variant="neutral" compact />
                            </div>
                        </div>

                        {/* 3. Timeline & Tracking - Inline Format */}
                        <div className="w-full space-y-2">
                            <div className="flex items-center gap-2 text-slate-600 font-semibold text-sm uppercase tracking-wider">
                                <Clock size={14} />
                                <span>Suivi & Chronologie</span>
                            </div>
                            <div className="flex flex-col space-y-3 w-full px-2">
                                <div className="w-full flex items-baseline gap-2">
                                    <p className="font-medium">Date d&apos;ouverture :</p>
                                    <p>
                                        {new Date(data.created_at).toLocaleDateString("fr-FR", { dateStyle: 'long' })}
                                    </p>
                                </div>

                                {data.closed_date && (
                                    <div className="w-full flex items-baseline gap-2">
                                        <p className="font-medium">Date de clôture :</p>
                                        <p>
                                            {new Date(data.closed_date).toLocaleDateString("fr-FR", { dateStyle: 'long' })}
                                        </p>
                                    </div>
                                )}

                                {data.close_notes && (
                                    <div className="w-full flex flex-col gap-1 mt-2">
                                        <p className="text-sm font-bold text-slate-500">Notes de clôture :</p>
                                        <p className="text-sm text-slate-600 italic bg-amber-50/50 p-3 rounded-lg border border-amber-100/50">
                                            {data.close_notes}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Footer Tracking */}
                        <div className="w-full pt-8 flex justify-center border-t border-slate-50">
                            <p className="text-xs text-slate-500 uppercase tracking-[0.2em]">
                                Mis à jour le {new Date(data.updated_at).toLocaleString("fr-FR")}
                            </p>
                        </div>
                    </div>
                </CompactContentLayout>
            </div>
        </>
    );
};

export default CaseDetailPage;