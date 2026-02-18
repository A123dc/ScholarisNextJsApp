"use client";

import React from 'react';
import { useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Mail, Briefcase, UserPlus, Clock, DollarSign, FileText, AlertCircle,
  Calendar,
  Award,
  Download,
  CheckCircle2,
  XCircle,
  MessageSquare,
  Zap
} from 'lucide-react';
import { Avatar } from '@/components/custom-ui/Avatar';
import PageHeader from '@/layout/PageHeader';
import StatCard from '@/components/cards/StatCard';
import { useCandidateData } from '@/hooks/recrutement/useRrutementData';
import { Textarea } from '@/components/ui/textarea';
import { STATUS_OPTIONS } from '@/constant';

export const STATUS_STYLES = {
  ACTIVE: { label: "Active", color: "bg-green-100 text-green-600 border-green-200" },
  INACTIVE: { label: "Inactive", color: "bg-red-100 text-red-600 border-red-200" },
};

export default function ApplicationDetailPage() {
  const params = useParams();

  console.log("Page: All URL Params:", params);
  // If your folder is named [offer_code], this will work. 
  // If not, use the correct key here.
  const offerCode = params?.['recrutement-id'] as string;
  console.log("Page: Extracted offerCode:", offerCode);
  // Use the Hook (replaces all local fetch logic)
  const { data, loading, error, refetch } = useCandidateData(offerCode);

  // Handle Loading State
  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p className="text-slate-500 font-medium animate-pulse">Chargement des données...</p>
      </div>
    );
  }

  // Handle Error State
  if (error) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-red-50 border border-red-100 p-8 rounded-2xl max-w-md shadow-sm">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-red-900 mb-2">Erreur de chargement!</h3>

          {/* FIX HERE: If error is an object, extract the message string */}
          <p className="text-red-700 mb-6">
            <p className="text-red-700 mb-6">
              {typeof error === 'object' && error !== null
                ? (error as Record<string, unknown>).error as string
                : String(error)}
            </p>
          </p>
        </div>
      </div>
    );
  }
  //  Handle empty state
  if (!data) return null;
  // Destructure for easier use
  const { offer, applications, evaluations, required_documents } = data.body;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <PageHeader
        title="Détail du Recrutement"
        description={`Offre: ${offer.job_title}`}
        backUrl='/dashboard/admin/recrutement/'
        backLabel='Retour'
      />
      <div className="p-2 sm:p-4 lg:p-6 max-w-7xl mx-auto">
        {/* Header Card */}
        <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50 mb-6 shadow-sm">
          <CardContent className="pt-6">
            <div className="flex flex-col lg:flex-row items-start gap-6">
              <Avatar
                fallback={offer.job_title}
                size="xl"
                variant="info"
                className="shadow-lg border-2 border-white"
              />

              <div className="flex-1 w-full">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">{offer.job_title}</h2>
                    <p className="text-slate-500 flex items-center gap-2 mt-1">
                      <span className="font-mono bg-slate-200/50 px-2 py-0.5 rounded text-xs uppercase tracking-wider">
                        {offer.offer_code}
                      </span>
                    </p>
                  </div>
                  {/* Find the matching option to get the clean Label */}
                  {(() => {
                    const statusOption = STATUS_OPTIONS.find(opt => opt.code === offer.offer_status);
                    const style = STATUS_STYLES[offer.offer_status as keyof typeof STATUS_STYLES] || STATUS_STYLES.INACTIVE;

                    return (
                      <Badge
                        variant="outline"
                        className={`${style.color} px-4 py-1.5 rounded-2xl text-xs font-bold uppercase tracking-tight shadow-sm`}
                      >
                        {statusOption ? statusOption.label : offer.offer_status}
                      </Badge>
                    );
                  })()}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">

                  <StatCard
                    title="Échéance"
                    value={new Date(offer.deadline).toLocaleDateString('fr-FR')}
                    icon={Clock}
                    variant="info"
                    compact
                  ></StatCard>
                  {/* Carte Rémunération */}
                  <StatCard
                    title="Rémunération"
                    value={`${offer.remuneration.toLocaleString()} FCFA`}
                    icon={DollarSign}
                    variant="success"
                    compact
                  />

                  {/* Carte Type de contrat */}
                  <StatCard
                    title="Type de contrat"
                    value={offer.contract_type_code}
                    icon={Briefcase}
                    variant="purple"
                    compact
                  />
                  {/* Carte Candidatures */}
                  <StatCard
                    title="Candidatures"
                    value={`${applications.total} Total`}
                    icon={UserPlus}
                    variant="warning"
                    compact
                  />
                </div>
              </div>

              <div className="w-full lg:w-auto">
                <StatCard
                  title="Score Moyen"
                  value={`${evaluations.average_score}%`}
                  variant="info"
                  main
                  className="w-full lg:w-44"
                  compact
                >
                  <span className="text-xs font-medium opacity-80">{evaluations.count} avis enregistrés</span>
                </StatCard>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Content Tabs */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Tabs defaultValue="description" className="w-full">
              <TabsList className="bg-white rounded-xl border border-slate-200 p-1.5 inline-flex space-x-1 shadow-sm h-auto w-full mt-6 mb-2">
                <TabsTrigger value="description" className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30">Description</TabsTrigger>
                <TabsTrigger value="requirements" className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30">Profil recherché</TabsTrigger>
                <TabsTrigger value="documents" className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30">Documents ({required_documents.length})</TabsTrigger>
              </TabsList>

              <TabsContent value="description" className="mt-4 animate-in fade-in-50 duration-500">
                <StatCard
                  title="Détails de la mission"
                  value={offer.job_description}
                  icon={FileText}
                  variant="success"
                  compact
                ></StatCard>
              </TabsContent>

              <TabsContent value="requirements" className="mt-4">
                <StatCard
                  title="Exigences & Compétences"
                  value={offer.requirements}
                  icon={Zap}
                  variant="purple"
                  compact></StatCard>
              </TabsContent>

              <TabsContent value="documents" className="mt-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
                  {required_documents.map((doc, idx) => (
                    <StatCard
                      key={idx}
                      title={doc.title}
                      value={doc.type_code} // Displays the document code (e.g., CV, LM)
                      icon={FileText}
                      variant="info"
                      compact
                    />
                  ))}
                </div>
                {required_documents.length === 0 && (
                  <div className="text-center p-8 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                    <p className="text-slate-500 text-sm">Aucun document requis pour cette offre.</p>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>
          {/* Actions Sidebar */}
          <div className="space-y-4">
            <Card className="border-2">
              <CardHeader><CardTitle className="text-base">Actions rapides</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                <Button className="w-full justify-start gap-2" variant="outline">
                  <Calendar className="w-4 h-4" />Planifier entretien
                </Button>
                <Button className="w-full justify-start gap-2" variant="outline">
                  <Award className="w-4 h-4" />Ajouter évaluation
                </Button>
                <Button className="w-full justify-start gap-2" variant="outline">
                  <Mail className="w-4 h-4" />Envoyer email
                </Button>
                <Button className="w-full justify-start gap-2" variant="outline">
                  <Download className="w-4 h-4" />Télécharger CV
                </Button>

                <Separator className="my-4" />

                <Button className="w-full gap-2 bg-green-600 hover:bg-green-700">
                  <UserPlus className="w-4 h-4" />Intégrer au personnel
                </Button>

                <>
                  <Button className="w-full gap-2 bg-green-600 hover:bg-green-700">
                    <CheckCircle2 className="w-4 h-4" />Accepter
                  </Button>
                  <Button variant="destructive" className="w-full gap-2">
                    <XCircle className="w-4 h-4" />Refuser
                  </Button>
                </>

              </CardContent>
            </Card>

            <StatCard
              title="Notes internes"
              value=""
              icon={MessageSquare}
              variant="neutral"
              compact
            >
              <div className="space-y-3 mt-2">
                <Textarea
                  rows={4}
                  placeholder="Ajoutez des notes..."
                // defaultValue={application.notes}
                />
                <Button
                  size="sm"
                  variant="info"
                  className=" w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
                >
                  Sauvegarder
                </Button>
              </div>
            </StatCard>

          </div>

        </div>
      </div>
    </div>
  );
}