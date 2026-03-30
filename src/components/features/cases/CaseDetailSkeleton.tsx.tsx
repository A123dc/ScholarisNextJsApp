'use client';

import React from 'react';
import { Skeleton } from "@/components/ui/skeleton";
import PageHeader from '@/layout/PageHeader';
import CompactContentLayout from '@/layout/CompactContentLayout';
import { Info, User, MessageSquare, Clock } from 'lucide-react';

const CaseDetailSkeleton = () => {
    return (
        <>
            {/* Header Skeleton */}
            <PageHeader
                title={<Skeleton className="h-8 w-64 bg-slate-200" />}
                backLabel="Retour"
                backUrl="/dashboard/admin/cases/"
                status={<Skeleton className="h-6 w-24 rounded-full bg-slate-200" />}
            />

            <div className="p-4 md:p-6">
                <CompactContentLayout
                    title="Détails du Dossier"
                    icon={<Info size={18} className="text-slate-300" />}
                    cardClassName="shadow-sm border-slate-200"
                >
                    <div className="flex flex-col space-y-10 w-full">
                        
                        {/* 1. Contact Info Section */}
                        <div className="w-full space-y-4">
                            <div className="flex items-center gap-2 text-slate-300 font-semibold text-sm uppercase">
                                <User size={14} />
                                <span>Informations de l&apos;expéditeur</span>
                            </div>
                            <div className="flex flex-col space-y-4 px-2">
                                <div className="flex gap-2 items-center">
                                    <Skeleton className="h-4 w-32 bg-slate-200" /> 
                                    <Skeleton className="h-4 w-48 bg-slate-100" />
                                </div>
                                <div className="flex gap-2 items-center">
                                    <Skeleton className="h-4 w-20 bg-slate-200" /> 
                                    <Skeleton className="h-4 w-56 bg-slate-100" />
                                </div>
                                <div className="flex gap-2 items-center">
                                    <Skeleton className="h-4 w-24 bg-slate-200" /> 
                                    <Skeleton className="h-4 w-40 bg-slate-100" />
                                </div>
                            </div>
                        </div>

                        {/* 2. Content Section */}
                        <div className="w-full space-y-4">
                            <div className="flex items-center gap-2 text-slate-300 font-semibold text-sm uppercase">
                                <MessageSquare size={14} />
                                <span>Contenu de la demande</span>
                            </div>
                            <div className="space-y-3">
                                <Skeleton className="h-12 w-full rounded-lg bg-slate-200" />
                                <Skeleton className="h-32 w-full rounded-lg bg-slate-100" />
                                <Skeleton className="h-12 w-full rounded-lg bg-slate-200" />
                            </div>
                        </div>

                        {/* 3. Timeline Section */}
                        <div className="w-full space-y-4">
                            <div className="flex items-center gap-2 text-slate-300 font-semibold text-sm uppercase">
                                <Clock size={14} />
                                <span>Suivi & Chronologie</span>
                            </div>
                            <div className="space-y-3 px-2">
                                <Skeleton className="h-4 w-1/2 bg-slate-100" />
                                <Skeleton className="h-4 w-1/3 bg-slate-100" />
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="w-full pt-8 flex justify-center border-t border-slate-50">
                            <Skeleton className="h-3 w-48 bg-slate-100" />
                        </div>
                    </div>
                </CompactContentLayout>
            </div>
        </>
    );
};

export default CaseDetailSkeleton;