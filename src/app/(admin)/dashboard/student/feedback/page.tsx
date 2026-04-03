/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import React, { useState, useMemo } from 'react'
import { Clock, AlertCircle, Sparkles, Grid3x3, List, MoreHorizontal, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import PageHeader from '@/layout/PageHeader'
import ContentLayout from '@/layout/ContentLayout'
import { useFeedbackAnswer } from '@/hooks/feature/feedback/useFeedbackAnswer'
import { UIStudentCampaign, UIStudentQuestion } from '@/types/feedbackTypes'
import { transformUIAnswerToAPI } from '@/lib/feedbackTransformers'
import { StudentFeedbackCampaignCard } from '@/components/features/student-feedback/StudentFeedbackCampaignCard'
import { DialogStudentFeedback } from '@/components/features/student-feedback/DialogStudentFeedback'
import { ResponsiveTable, TableColumn } from "@/components/tables/ResponsiveTable";
import StatCard from '@/components/cards/StatCard'

type ViewMode = 'card' | 'table'

export default function StudentFeedback() {
  const { campaigns, loading, loadFeedbackForm, submitFeedback } = useFeedbackAnswer()

  const [selectedCampaign, setSelectedCampaign] = useState<UIStudentCampaign | null>(null)
  const [feedbackForm, setFeedbackForm] = useState<any>(null)
  const [showFeedbackDialog, setShowFeedbackDialog] = useState(false)
  const [viewMode, setViewMode] = useState<ViewMode>('card')
  const [currentPage] = useState(1)
  const itemsPerPage = 10

  const activeCampaigns = useMemo(() => campaigns, [campaigns])
  const pendingCampaigns = useMemo(() => activeCampaigns.filter(c => !c.hasResponded), [activeCampaigns])
  const completedCount = useMemo(() => activeCampaigns.filter(c => c.hasResponded).length, [activeCampaigns])

  // Pagination
  // const totalPages = Math.ceil(activeCampaigns.length / itemsPerPage)
  const paginatedCampaigns = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage
    return activeCampaigns.slice(startIndex, startIndex + itemsPerPage)
  }, [activeCampaigns, currentPage, itemsPerPage])



  const handleStartFeedback = async (campaign: UIStudentCampaign) => {
    setSelectedCampaign(campaign)
    const form = await loadFeedbackForm(campaign.responseCode)
    if (form) {
      setFeedbackForm(form)
      setShowFeedbackDialog(true)
    }
  }

  const handleCloseFeedback = () => {
    setShowFeedbackDialog(false)
    setSelectedCampaign(null)
    setFeedbackForm(null)
  }

  const handleSubmitFeedback = async (answers: Record<string, any>) => {
    if (!selectedCampaign || !feedbackForm) return

    const apiAnswers = feedbackForm.questions.map((question: UIStudentQuestion) => {
      const answer = answers[question.id]
      return transformUIAnswerToAPI(question.id, question.type, answer)
    })

    await submitFeedback(selectedCampaign.responseCode, apiAnswers)
  }


  const columns: TableColumn<UIStudentCampaign>[] = [
    {
      key: "campaignTitle",
      label: "Campagne",
      priority: 'medium',
      render: (_, data) => (
        <div className="font-semibold text-slate-900">{data.campaignTitle}</div>
      ),
    },
    {
      key: "formTitle",
      label: "Formulaire",
      priority: 'medium',
      render: (_, data) => (
        <div className="text-sm text-slate-600">{data.formTitle}</div>
      ),
    },
    {
      key: "endDate",
      label: "Date limite",
      priority: 'medium',
      render: (_, data) => (
        <div className="flex items-center space-x-2 text-sm text-slate-600">
          <Clock className="w-4 h-4" />
          <span>{data.endDate ? data.endDate.toLocaleDateString('fr-FR') : 'Aucune'}</span>
        </div>
      ),
    },
    {
      key: "status",
      label: "Statut",
      priority: 'low',
      render: (_, data) => (
        data.hasResponded ? (
          <Badge className="px-2.5 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full border border-green-200">
            Complété
          </Badge>
        ) : (
          <Badge className="px-2.5 py-1 bg-blue-100 text-blue-700 text-xs font-semibold rounded-full border border-blue-200">
            En attente
          </Badge>
        )
      ),
    },
    {
      key: "actions",
      label: "Actions",
      priority: 'high',
      render: (_, row) => (
        row.hasResponded ? (
          <Button
            disabled
            variant="secondary"
            size="sm"
            className="px-4 py-2 text-slate-400 cursor-not-allowed"
          >
            Déjà répondu
          </Button>
        ) : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0 ml-auto">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-[150px]">
              <DropdownMenuLabel>Action</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => handleStartFeedback(row)} className="font-medium">
                Commencer
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      ),
    },
  ];

  return (
    <>
      {/* Header Section */}
      <PageHeader
        title="Mes Évaluations"
        description="Partagez votre expérience d'apprentissage"
        Icon={Sparkles}
      />

      {/* Main Wrapper with requested padding */}
      <div className="p-2">
        <div className="p-4 md:p-6 space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-2 gap-3 md:gap-4">
            <StatCard
              title="En attente"
              value={pendingCampaigns.length}
              icon={Clock}
              variant="info"
              compact
            />

            <StatCard
              title="Complétés"
              value={completedCount}
              icon={CheckCircle2}
              variant="success"
              compact
            />
          </div>

          {/* Content Section */}
          <ContentLayout
            title={`${activeCampaigns.length} évaluation${activeCampaigns.length > 1 ? 's' : ''} disponible${activeCampaigns.length > 1 ? 's' : ''}`}
            description={`${pendingCampaigns.length} en attente • ${completedCount} complété${completedCount > 1 ? 's' : ''}`}
            actions={
              <div className="hidden md:flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2 bg-white border border-slate-200 rounded-lg p-1">
                  <button
                    onClick={() => setViewMode('card')}
                    className={`px-4 py-2 rounded-md transition-all duration-200 flex items-center space-x-2 ${viewMode === 'card'
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/30'
                        : 'text-slate-600 hover:bg-slate-50'
                      }`}
                  >
                    <Grid3x3 className="w-4 h-4" />
                    <span className="text-sm font-medium">Cartes</span>
                  </button>
                  <button
                    onClick={() => setViewMode('table')}
                    className={`px-4 py-2 rounded-md transition-all duration-200 flex items-center space-x-2 ${viewMode === 'table'
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/30'
                        : 'text-slate-600 hover:bg-slate-50'
                      }`}
                  >
                    <List className="w-4 h-4" />
                    <span className="text-sm font-medium">Tableau</span>
                  </button>
                </div>
              </div>
            }
          >
            {loading ? (
              <div className="text-center py-12">
                <p className="text-slate-600">Chargement des évaluations...</p>
              </div>
            ) : (
              <>
                {viewMode === 'card' && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {paginatedCampaigns.map((campaign) => (
                      <StudentFeedbackCampaignCard
                        key={campaign.id}
                        campaign={campaign}
                        onStart={handleStartFeedback}
                      />
                    ))}
                  </div>
                )}

                {viewMode === 'table' && (
                  <div className="mt-4">
                    <ResponsiveTable<UIStudentCampaign>
                      columns={columns}
                      data={activeCampaigns}
                      searchKey={["campaignTitle", "formTitle"]}
                      paginate={10}
                      isLoading={loading}
                      filters={[
                        {
                          key: 'hasResponded',
                          label: 'Statut de réponse',
                          values: [
                            { value: 'false', label: 'En attente' },
                            { value: 'true', label: 'Complété' }
                          ]
                        }
                      ]}
                    />
                  </div>
                )}

                {/* Empty State */}
                {activeCampaigns.length === 0 && (
                  <div className="text-center py-20">
                    <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                      <AlertCircle className="w-10 h-10 text-slate-400" />
                    </div>
                    <h3 className="text-2xl font-bold text-slate-900 mb-2">Aucune évaluation disponible</h3>
                    <p className="text-slate-500">Revenez plus tard pour de nouvelles évaluations</p>
                  </div>
                )}
              </>
            )}
          </ContentLayout>
        </div>
      </div>

      <DialogStudentFeedback
        open={showFeedbackDialog}
        onOpenChange={handleCloseFeedback}
        campaign={selectedCampaign}
        feedbackForm={feedbackForm}
        onSubmit={handleSubmitFeedback}
      />
    </>
  )
}
