"use client";

import React from "react";
import {
    Users,
    GraduationCap,
    Wallet,
    Briefcase,
    RefreshCw,
    MapPin,
    PieChart,
} from "lucide-react";
import { useGlobalAudit } from "@/hooks/feature/dashboard/useDashboardData";
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import { EnrollmentEvolution } from "@/types/dashboardType";
import { Button } from "@/components/ui/button";
import ContentLayout from "@/layout/ContentLayout";
import CompactContentLayout from "@/layout/CompactContentLayout";

const DirectorAuditDashboard = () => {
    const { data, loading, error, refresh } = useGlobalAudit();

    const columns: TableColumn<EnrollmentEvolution>[] = [
        {
            key: "year",
            label: "Année",
            priority: "high",
            render: (value) => <span className="font-semibold">{value}</span>,
        },
        {
            key: "effectif",
            label: "Étudiants",
            priority: "high",
            render: (value) => <span>{value.toLocaleString()}</span>,
        },
    ];

    if (error) {
        return (
            <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-center">
                <p className="text-red-600 mb-4">{error}</p>
                <Button onClick={refresh} variant="outline" size="sm">
                    <RefreshCw className="w-4 h-4 mr-2" /> Réessayer
                </Button>
            </div>
        );
    }


// eslint-disable-next-line @typescript-eslint/no-explicit-any
    const DataRow = ({ icon, label, value, loading }: any) => (
        <div className="flex items-center justify-between border-b border-dashed border-slate-200 pb-3">
            <div className="flex items-center gap-3">
                <div className="p-1.5 bg-slate-50 rounded-md">
                    {icon}
                </div>
                <span className="text-sm font-medium text-slate-600">{label}</span>
            </div>
            {loading ? (
                <div className="h-4 w-12 bg-slate-100 animate-pulse rounded" />
            ) : (
                <span className="font-medium">{value}</span>
            )}
        </div>
    );


    return (
        <ContentLayout
            title="Audit de Direction"
            description="Analyse des effectifs, performance académique et santé financière"
            actions={
                <Button onClick={refresh} variant="ghost" size="sm" disabled={loading}>
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                </Button>
            }
        >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-4">

                {/* Indicateurs et Répartition */}
                <div className="lg:col-span-5 space-y-6">
                    <CompactContentLayout
                        title="Indicateurs Stratégiques"
                        description="Statistiques de l'établissement"
                    >
                        <div className="flex flex-col space-y-4 p-1">
                            {/*  Total Étudiants */}
                            <DataRow
                                icon={<Users className="w-4 h-4 text-blue-600" />}
                                label="Total Étudiants"
                                value={data?.effectifs.total_etudiants_inscrits.toLocaleString()}
                                loading={loading}
                            />

                            {/*  Taux de Remplissage */}
                            <div className="flex flex-col gap-2 border-b border-dashed border-slate-200 pb-3">
                                <div className="flex justify-between items-center text-sm">
                                    <div className="flex items-center gap-2">
                                        <PieChart className="w-4 h-4 text-purple-600" />
                                        <span className="font-medium text-slate-600">Taux de Remplissage</span>
                                    </div>
                                    <span className="font-bold">{data?.effectifs.taux_remplissage || 0}%</span>
                                </div>
                            </div>

                            {/*  Taux Réussite */}
                            <DataRow
                                icon={<GraduationCap className="w-4 h-4 text-green-600" />}
                                label="Taux de Réussite"
                                value={`${data?.performance_academique.taux_reussite_moyen_annee_precedente || 0}%`}
                                loading={loading}
                            />

                            {/*  Recouvrement */}
                            <DataRow
                                icon={<Wallet className="w-4 h-4 text-amber-600" />}
                                label="Recouvrement Global"
                                value={`${data?.sante_financiere.taux_recouvrement_global || 0}%`}
                                loading={loading}
                            />

                            {/* Ratio RH */}
                            <DataRow
                                icon={<Briefcase className="w-4 h-4 text-indigo-600" />}
                                label="Ratio Étudiant / Prof"
                                value={`1 : ${data?.ressources_humaines.ratio_etudiants_enseignant_permanent || 0}`}
                                loading={loading}
                            />
                        </div>
                    </CompactContentLayout>

                    {/* Répartition Géographique */}
                    <CompactContentLayout
                        title="Répartition Géographique"
                    // icon={<MapPin className="w-4 h-4" />}
                    >
                        <div className="space-y-3 max-h-[200px] overflow-y-auto pr-2">
                            {data?.effectifs.repartition_geographique.map((item, idx) => (
                                <div key={idx} className="flex justify-between items-center text-sm py-1 border-b border-slate-50 last:border-0">
                                    <span className="text-slate-600">{item.region}</span>
                                    <span className="font-semibold text-slate-800">{item.nombre.toLocaleString()}</span>
                                </div>
                            ))}
                        </div>
                    </CompactContentLayout>
                </div>

                {/* Partie Droite : Tableau d'évolution */}
                <div className="lg:col-span-7 h-full">
                    <CompactContentLayout
                        title="Évolution des Effectifs"
                        description="Historique sur 5 ans"
                        className="h-full"
                    >
                        <ResponsiveTable
                            columns={columns}
                            data={data?.effectifs.evolution_5_ans || []}
                            isLoading={loading}
                            keyField="year"
                            paginate={5}
                            locale="fr"
                        />
                    </CompactContentLayout>
                </div>
            </div>
        </ContentLayout>
    );
};


export default DirectorAuditDashboard;