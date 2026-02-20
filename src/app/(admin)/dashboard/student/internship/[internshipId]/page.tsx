"use client";

import React from "react";
import {
  Target,
  BookOpen,
  MapPin,
  GraduationCap,
  AlertCircle,
  Loader2,
  Briefcase,
  UserCheck,
  Sparkles,
  Calendar,
  ArrowLeft
} from "lucide-react";

import PageHeader from "@/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Badge from "@/components/custom-ui/Badge";
import { useParams } from "next/navigation";
import { useRouter } from "@bprogress/next/app";
import { useInternshipPlanningDetails } from "@/hooks/feature/plannification-area/useplanningInternshipArea";
import BoxedSkeleton from "@/components/Skeletons/BoxedSkeleton";

export default function StudentInternshipPage() {
  const params = useParams();
  const internshipCode = params.internshipId as string;
  const router = useRouter();
   const handleBack = () => {
    router.push('/dashboard/admin/users');
  };
  // Using the new unified hook
  const { data, isLoading, error, refresh } = useInternshipPlanningDetails(internshipCode);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-indigo-600" />
      </div>
    );
  }
  // }else if (!isLoading) {
  //   return (
  //     <div className="min-h-screen bg-gray-50/50 p-6 flex items-center justify-center">
  //       <div className="text-center">
  //         <h2 className="text-xl font-semibold text-gray-900">Utilisateur introuvable</h2>
  //         <p className="text-gray-600 mt-2">L&apos;utilisateur demandé n&apos;existe pas ou a été supprimé.</p>
  //         <Button onClick={handleBack} className="mt-4">
  //           <ArrowLeft className="h-4 w-4 mr-2" />
  //           Retour à la liste
  //         </Button>
  //       </div>
  //     </div>
  //   );
  // }

  if (error || !data) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center p-4">
        <AlertCircle className="h-10 w-10 text-red-500 mb-4" />
        <h3 className="text-lg font-semibold text-slate-900">Oups !</h3>
        <p className="text-slate-500 mb-4">{error || "Nous n'avons pas pu trouver les détails de ce stage."}</p>
        <Button onClick={refresh} variant="outline">Réessayer</Button>
      </div>
    );
  }

  // Destructuring data for easier access
  const { internship, curriculum, academic_year, ue, evaluator, stats } = data;

  const duration =
    Math.ceil(
      (new Date(internship.end_date).getTime() -
        new Date(internship.start_date).getTime()) /
      (1000 * 60 * 60 * 24)
    ) + " jours";


  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="space-y-6">
        
        <PageHeader
          title={internship.title}
          backLabel='Retour'
          backUrl='/dashboard/student/internship/'
          description="Consultez les informations détaillées de votre stage"
          Icon={GraduationCap}
          status={
            <Badge
              size="sm"
              variant={internship.is_mandatory === 1 ? "danger" : "neutral"}
              label={internship.is_mandatory === 1 ? "Obligatoire" : "Optionnel"}
            />
          }
        />

        <div className="p-6 grid grid-cols-1 xl:grid-cols-2 gap-6">

          {/* LEFT COLUMN: General Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase size={18} className="text-indigo-600" />
                Détails du Stage
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 text-sm">
              <div className="space-y-3">
                <h4 className="flex items-center gap-2 font-semibold text-gray-700">
                  <Calendar size={16} />
                  Période et Identification
                </h4>
                <div>
                  <span className="text-gray-500">Code :</span>{" "}
                  <strong className="text-indigo-600">{internship.internship_code}</strong>
                </div>
                <div>
                  <span className="text-gray-500">Durée :</span> {duration}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Début</span>
                    <span className="text-sm font-semibold text-slate-700">
                      {new Date(internship.start_date).toLocaleDateString("fr-FR")}
                    </span>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Fin</span>
                    <span className="text-sm font-semibold text-slate-700">
                      {new Date(internship.end_date).toLocaleDateString("fr-FR")}
                    </span>
                  </div>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                    <Sparkles className="h-3 w-3" /> Année Académique : {academic_year.label}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="flex items-center gap-2 font-semibold text-gray-700">
                  <UserCheck size={16} />
                  Encadreur / Évaluateur
                </h4>
                {evaluator ? (
                  <div className="bg-indigo-50/50 p-3 rounded-lg border border-indigo-100">
                    <p className="font-medium text-indigo-900">
                      {evaluator.first_name} {evaluator.last_name}
                    </p>
                    <p className="text-indigo-600 text-xs">{evaluator.email}</p>
                  </div>
                ) : (
                  <p className="text-gray-500 italic">Aucun évaluateur assigné pour le moment.</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* RIGHT COLUMN: Curriculum & Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen size={18} className="text-emerald-600" />
                Formation & Disponibilité
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 text-sm">
              <div className="space-y-3">
                <h4 className="flex items-center gap-2 font-semibold text-gray-700">
                  <GraduationCap size={16} />
                  Parcours Académique
                </h4>
                <div>
                  <span className="text-gray-500">Programme :</span> {curriculum.curriculum_name}
                </div>
                <div>
                  <span className="text-gray-500">Niveau :</span> {curriculum.study_level}
                </div>
                <div>
                  <span className="text-gray-500">Unité d'Enseignement :</span> {ue.course_unit_name}
                </div>

                <div className="pt-4 grid grid-cols-2 gap-4">
                  <Badge
                    variant="info"
                    label={`${stats.locations_count}`}
                    description="Lieux de stage"
                    icon={MapPin}
                  />
                  <Badge
                    variant="purple"
                    label={`${stats.placements_count}`}
                    description="Affectations"
                    icon={Briefcase}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* FULL WIDTH: Objectives */}
          <Card className="xl:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target size={18} className="text-orange-600" />
                Objectifs & Compétences
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 text-sm">
              <section>
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-2">
                  Objectifs du Stage
                </h4>
                <div className="text-sm text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-lg italic border-l-4 border-indigo-400">
                  "{internship.objectives || "Aucun objectif spécifique défini."}"
                </div>
              </section>

              <section>
                <h4 className="text-sm font-bold text-slate-900 mb-2">Compétences à Acquérir</h4>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {internship.skills_to_acquire || "Les compétences n'ont pas encore été renseignées."}
                </p>
              </section>

              {internship.notes && (
                <section className="bg-amber-50 p-4 rounded-lg border border-amber-100">
                  <h4 className="text-xs font-bold text-amber-800 uppercase mb-1">Notes administratives</h4>
                  <p className="text-xs text-amber-700">{internship.notes}</p>
                </section>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}