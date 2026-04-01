'use client'
import React, { useState, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card'
import { Calendar, CheckCircle2, ChevronDown, ChevronRight, Edit, Eye, Loader2, MoreHorizontal, Plus, Power, Trash2 } from 'lucide-react'
import {
  ICreateCurriculum,
  ICreateDomain,
  ICreateModule,
  ICreateSemester,
  ICreateUE,
  ICurriculumDetail,
  IDomainPerCurriculum,
  IModulePerDomain,
} from '@/types/programTypes'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../ui/collapsible'
import { Badge } from '../ui/badge'
import { getStatusColor } from '@/lib/utils'
import UETable from '../features/programs/tables/UETable'
import { DialogUpdateCurriculum } from '../features/programs/Modal/DialogUpdateCurriculum'
import { DialogCreateSequence } from '../features/programs/Modal/DialogCreateSequence'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '../ui/dropdown-menu'
import { DialogUpdateSequence } from '../features/programs/Modal/DialogUpdateSequence'
import { DialogCreateDomain } from '../features/programs/Modal/DialogCreateDomain'
import { DialogUpdateDomain } from '../features/programs/Modal/DialogUpdateDomain'
import { DialogCreateModule } from '../features/programs/Modal/DialogCreateModule'
import { DialogUpdateModule } from '../features/programs/Modal/DialogUpdateModule'
import { DialogCreateUE } from '../features/programs/Modal/DialogCreateUE'
import { Button } from '../ui/button'
import { useRouter, useSearchParams, usePathname } from "next/navigation"
import { Separator } from '../ui/separator'
import { useQueryClient } from '@tanstack/react-query'
import { programKeys } from '@/lib/react-query/programQueryKeys'
import {
  useUpdateCurriculumMutation,
  useCreateDomainMutation,
  useUpdateDomainMutation,
  useCreateSemesterMutation,
  useUpdateSemesterMutation,
  useToggleCurriculumStatusMutation,
  useToggleSemesterStatusMutation,
  useToggleDomainStatusMutation,
} from '@/hooks/feature/programs/useCurriculumMutations'
import {
  useCreateModuleMutation,
  useUpdateModuleMutation,
  useCreateUEMutation,
  useToggleModuleStatusMutation,
} from '@/hooks/feature/programs/useMaquetteMutations'
import {
  useModulesForDomainQuery,
  useUEsForModuleQuery,
} from '@/hooks/feature/programs/useMaquetteQueries'

const isEntityActive = (entity: { status_code?: string | null; is_active?: number | null }) => {
  if (typeof entity.is_active === 'number') return entity.is_active === 1
  return (entity.status_code ?? '').toUpperCase() === 'ACTIVE'
}

const getEntityStatusCode = (entity: { status_code?: string | null; is_active?: number | null }) =>
  isEntityActive(entity) ? 'ACTIVE' : 'INACTIVE'

type SequenceStatusItem = Pick<
  ICreateSemester,
  'sequence_code' | 'sequence_name' | 'sequence_number' | 'description' | 'status_code'
>

// ─── TrainingSequenceBadge ────────────────────────────────────────────────────

const TrainingSequenceBadge = ({
  curriculumCode,
  label,
  sequence,
  onOpenEditSequence,
  onToggleStatus,
  isTogglePending = false,
  editable = true,
}: {
  curriculumCode: string
  label: string
  sequence: Pick<
    ICreateSemester,
    'sequence_code' | 'sequence_name' | 'sequence_number' | 'description' | 'status_code'
  > | null
  onOpenEditSequence: (seq: ICreateSemester) => void
  onToggleStatus: (sequence: SequenceStatusItem) => Promise<void>
  isTogglePending?: boolean
  editable?: boolean
}) => (
  <Badge className="flex items-center gap-2 h-6 whitespace-nowrap">
    {label}
    {sequence && editable ? (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className="h-3 w-5 p-0 bg-blue-500 rounded"
          >
            <MoreHorizontal className="h-4 w-7" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => {}}>
            <Eye className="mr-2 h-4 w-4" />
            Détail
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => {
              onOpenEditSequence({
                curriculum_code: curriculumCode,
                sequence_code: sequence.sequence_code,
                sequence_name: sequence.sequence_name,
                sequence_number: sequence.sequence_number,
                description: sequence.description ?? '',
                status_code: sequence.status_code,
              })
            }}
          >
            <Edit className="mr-2 h-4 w-4" />
            Modifier
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={isTogglePending}
            onClick={() => {
              if (sequence) {
                onToggleStatus(sequence)
              }
            }}
          >
            {isEntityActive(sequence)
              ? <Power className="mr-2 h-4 w-4" />
              : <CheckCircle2 className="mr-2 h-4 w-4" />}
            {isEntityActive(sequence) ? 'Désactiver' : 'Activer'}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => {}}>
            <Trash2 className="mr-2 h-4 w-4 text-red-600" />
            Supprimer
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ) : null}
  </Badge>
)

// ─── ModuleRow ────────────────────────────────────────────────────────────────

interface ModuleRowProps {
  module: IModulePerDomain
  isExpanded: boolean
  onToggle: () => void
  sequenceList: ICreateSemester[]
  curriculumCode: string
  curriculumName: string
  domainOptions: { label: string; value: string }[]
  onOpenEditSequence: (seq: ICreateSemester) => void
}

const moduleRowToForm = (mod: IModulePerDomain): ICreateModule => ({
  module_code: mod.module_code,
  domain_code: mod.domain_code,
  sequence_code: mod.sequence_code || mod.training_sequence?.sequence_code || '',
  module_name: mod.module_name,
  internal_code: mod.internal_code,
  coefficient: mod.coefficient,
  description: mod.description ?? null,
  max_score: mod.max_score ?? 0,
})

function ModuleRow({
  module,
  isExpanded,
  onToggle,
  sequenceList,
  curriculumCode,
  curriculumName,
  domainOptions,
  onOpenEditSequence,
}: ModuleRowProps) {
  const queryClient = useQueryClient()
  const { data: ues, isLoading: loadingUE } = useUEsForModuleQuery(module.module_code, isExpanded)

  const { mutateAsync: updateModuleMutate } = useUpdateModuleMutation()
  const { mutateAsync: createUEMutate } = useCreateUEMutation()
  const { mutateAsync: toggleModuleStatusMutate, isPending: isTogglingModule } = useToggleModuleStatusMutation()

  const [isUpdateModuleDialogOpen, setIsUpdateModuleDialogOpen] = useState(false)
  const [isCreateUEDialogOpen, setIsCreateUEDialogOpen] = useState(false)

  const resolvedSequence =
    module.training_sequence ??
    sequenceList.find((seq) => seq.sequence_code === module.sequence_code) ??
    null

  const refreshUEs = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: programKeys.uesForModule(module.module_code) })
  }, [queryClient, module.module_code])

  const handleUpdateModule = async (mod: ICreateModule) => {
    try {
      await updateModuleMutate(mod)
      queryClient.invalidateQueries({ queryKey: programKeys.modulesForDomain(module.domain_code) })
      setIsUpdateModuleDialogOpen(false)
      return true
    } catch {
      return false
    }
  }

  const handleCreateUE = async (ue: ICreateUE) => {
    try {
      await createUEMutate(ue)
      setIsCreateUEDialogOpen(false)
      return true
    } catch {
      return false
    }
  }

  const handleToggleModuleStatus = async () => {
    const nextIsActive = !isEntityActive(module as unknown as { status_code?: string; is_active?: number })
    try {
      await toggleModuleStatusMutate({
        moduleCode: module.module_code,
        domainCode: module.domain_code,
        isActive: nextIsActive,
      })
    } catch {
      // toast shown inside mutation
    }
  }

  return (
    <>
      <Collapsible
        open={isExpanded}
        onOpenChange={onToggle}
        className="w-full"
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between w-full p-2 bg-blue-50 rounded-lg hover:bg-blue-100 mb-2 gap-2">
          <div className="flex gap-2 items-center flex-wrap min-w-0 flex-1">
            <CollapsibleTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 w-8 shrink-0 p-0"
              >
                {isExpanded ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )}
              </Button>
            </CollapsibleTrigger>
            <span className="font-medium">
              {module.module_name}
            </span>
            <Badge className={getStatusColor(getEntityStatusCode(module as unknown as { status_code?: string; is_active?: number }))}>
              {getEntityStatusCode(module as unknown as { status_code?: string; is_active?: number })}
            </Badge>
            {resolvedSequence?.sequence_name && (
              <TrainingSequenceBadge
                curriculumCode={curriculumCode}
                label={resolvedSequence.sequence_name}
                sequence={{
                  sequence_code: resolvedSequence.sequence_code,
                  sequence_name: resolvedSequence.sequence_name,
                  sequence_number: resolvedSequence.sequence_number,
                  description: resolvedSequence.description,
                  status_code: "",
                }}
                onOpenEditSequence={onOpenEditSequence}
                onToggleStatus={async () => {}}
                editable={false}
              />
            )}
            {loadingUE && (
              <Loader2 className="w-4 h-4 ml-2 animate-spin" />
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              className="text-sm h-6 rounded"
              variant={"outline"}
              onClick={() => setIsCreateUEDialogOpen(true)}
            >
              <Plus className="h-4 w-4 mr-1" /> Ajouter une UE
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsUpdateModuleDialogOpen(true)}
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={isTogglingModule}
              onClick={handleToggleModuleStatus}
            >
              {isTogglingModule
                ? <Loader2 className="h-4 w-4 animate-spin" />
                : isEntityActive(module as unknown as { status_code?: string; is_active?: number })
                ? <Power className="h-4 w-4" />
                : <CheckCircle2 className="h-4 w-4" />}
            </Button>
            <Button variant="ghost" size="sm">
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <CollapsibleContent className="mt-2 ml-6">
          {loadingUE
            ? null
            : !ues || ues.length === 0
            ? (
              <div className="text-sm text-muted-foreground p-2">
                Aucune UE pour ce module.
              </div>
            ) : (
              <UETable ues={ues} refresh={refreshUEs} curriculumCode={curriculumCode} />
            )}
        </CollapsibleContent>
      </Collapsible>

      <DialogUpdateModule
        onOpenChange={setIsUpdateModuleDialogOpen}
        initialData={moduleRowToForm(module)}
        open={isUpdateModuleDialogOpen}
        onUpdate={handleUpdateModule}
        curriculumName={curriculumName}
        domainOptions={domainOptions}
        sequenceList={sequenceList}
      />

      <DialogCreateUE
        module={moduleRowToForm(module)}
        onOpenChange={setIsCreateUEDialogOpen}
        open={isCreateUEDialogOpen}
        onSave={handleCreateUE}
      />
    </>
  )
}

// ─── DomainRow ────────────────────────────────────────────────────────────────

interface DomainRowProps {
  domain: IDomainPerCurriculum
  isExpanded: boolean
  onToggle: () => void
  expandedModules: Set<string>
  onModuleToggle: (moduleCode: string) => void
  sequenceList: ICreateSemester[]
  curriculumCode: string
  curriculumName: string
  curriculumDomains: IDomainPerCurriculum[]
  onOpenEditSequence: (seq: ICreateSemester) => void
}

function DomainRow({
  domain,
  isExpanded,
  onToggle,
  expandedModules,
  onModuleToggle,
  sequenceList,
  curriculumCode,
  curriculumName,
  curriculumDomains,
  onOpenEditSequence,
}: DomainRowProps) {
  const { data: modules, isLoading: loadingModules } = useModulesForDomainQuery(
    domain.domain_code,
    isExpanded,
  )

  const { mutateAsync: updateDomainMutate } = useUpdateDomainMutation()
  const { mutateAsync: createModuleMutate } = useCreateModuleMutation()
  const { mutateAsync: toggleDomainStatusMutate, isPending: isTogglingDomain } = useToggleDomainStatusMutation()

  const [isUpdateDomainDialogOpen, setIsUpdateDomainDialogOpen] = useState(false)
  const [isCreateModuleDialogOpen, setIsCreateModuleDialogOpen] = useState(false)

  const handleUpdateDomain = async (d: ICreateDomain) => {
    try {
      await updateDomainMutate({ ...d, curriculum_code: curriculumCode })
      setIsUpdateDomainDialogOpen(false)
    } catch {
      // toast shown inside mutation
    }
  }

  const handleCreateModule = async (module: ICreateModule) => {
    try {
      await createModuleMutate(module)
      setIsCreateModuleDialogOpen(false)
      return true
    } catch {
      return false
    }
  }

  const handleToggleDomainStatus = async () => {
    const nextIsActive = !isEntityActive({ is_active: domain.is_active })
    try {
      await toggleDomainStatusMutate({
        domainCode: domain.domain_code,
        isActive: nextIsActive,
      })
    } catch {
      // toast shown inside mutation
    }
  }

  const domainAsCreateDomain: ICreateDomain = {
    curriculum_code: domain.curriculum_code,
    domain_code: domain.domain_code,
    domain_name: domain.domain_name,
    description: domain.description ?? "",
    internal_code: domain.internal_code,
    sequence_code: domain.sequence_code ?? "",
  }

  return (
    <>
      <Collapsible
        key={domain.domain_code}
        open={isExpanded}
        onOpenChange={onToggle}
        className="w-full"
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between w-full p-2 bg-gray-50 rounded-lg hover:bg-gray-100 mb-3 gap-2">
          <div className="flex flex-wrap gap-2 items-center min-w-0 flex-1 md:w-auto">
            <CollapsibleTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 w-8 shrink-0 p-0"
                aria-expanded={isExpanded}
                aria-label={isExpanded ? 'Réduire le domaine' : 'Développer le domaine'}
              >
                {isExpanded ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )}
              </Button>
            </CollapsibleTrigger>
            <Calendar className="h-4 w-4 shrink-0 text-purple-600" />
            <span className="font-medium">{domain.domain_name}</span>
            <Badge className={getStatusColor(getEntityStatusCode({ is_active: domain.is_active }))}>
              {getEntityStatusCode({ is_active: domain.is_active })}
            </Badge>
            {loadingModules && (
              <Loader2 className="w-4 h-4 ml-2 shrink-0 animate-spin" />
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              className="text-sm h-6 rounded"
              variant={"outline"}
              onClick={() => setIsCreateModuleDialogOpen(true)}
            >
              <Plus className="h-4 w-4 mr-1" /> Ajouter un module
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsUpdateDomainDialogOpen(true)}
            >
              <Edit className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={isTogglingDomain}
              onClick={handleToggleDomainStatus}
            >
              {isTogglingDomain
                ? <Loader2 className="h-4 w-4 animate-spin" />
                : isEntityActive({ is_active: domain.is_active })
                ? <Power className="h-4 w-4" />
                : <CheckCircle2 className="h-4 w-4" />}
            </Button>
            <Button variant="ghost" size="sm">
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <CollapsibleContent className="mt-2 ml-6">
          {loadingModules ? null : !modules || modules.length === 0 ? (
            <div className="text-sm text-muted-foreground p-2">
              Aucun module pour ce domaine.
            </div>
          ) : (
            modules.map((mod) => (
              <ModuleRow
                key={mod.module_code}
                module={mod}
                isExpanded={expandedModules.has(mod.module_code)}
                onToggle={() => onModuleToggle(mod.module_code)}
                sequenceList={sequenceList}
                curriculumCode={curriculumCode}
                curriculumName={curriculumName}
                domainOptions={curriculumDomains.map((d) => ({
                  label: d.domain_name,
                  value: d.domain_code,
                }))}
                onOpenEditSequence={onOpenEditSequence}
              />
            ))
          )}
        </CollapsibleContent>
      </Collapsible>

      {isUpdateDomainDialogOpen && (
        <DialogUpdateDomain
          initialData={domainAsCreateDomain}
          onOpenChange={setIsUpdateDomainDialogOpen}
          open={isUpdateDomainDialogOpen}
          onUpdate={handleUpdateDomain}
          sequenceList={sequenceList}
          curriculumName={curriculumName}
        />
      )}

      {isCreateModuleDialogOpen && (
        <DialogCreateModule
          onOpenChange={setIsCreateModuleDialogOpen}
          open={isCreateModuleDialogOpen}
          onSave={handleCreateModule}
          domain={domainAsCreateDomain}
          curriculumName={curriculumName}
          sequenceList={sequenceList}
        />
      )}
    </>
  )
}

// ─── MaquetteCard ─────────────────────────────────────────────────────────────

type MyComponentProps = {
  curriculum: ICurriculumDetail
  programName: string
}

const MaquetteCard = ({ curriculum, programName }: MyComponentProps) => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const pathname = usePathname()

  // URL-persisted expansion state
  const [isCardExpanded, setIsCardExpandedRaw] = useState(() =>
    (searchParams.get('open') ?? '') === curriculum.curriculum_code
  )

  const [expandedItems, setExpandedItems] = useState<Set<string>>(() => {
    const val = searchParams.get('domains')
    return new Set(val ? [val].filter(Boolean) : [])
  })

  const [expandedModules, setExpandedModules] = useState<Set<string>>(() => {
    const val = searchParams.get('modules')
    return new Set(val ? [val].filter(Boolean) : [])
  })

  // Sync a URL param without overwriting others (store only last value)
  const syncUrlLastValue = useCallback(
    (key: string, value: string | null) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value) params.set(key, value)
      else params.delete(key)
      router.replace(`${pathname}?${params.toString()}`, { scroll: false })
    },
    [searchParams, router, pathname],
  )

  const handleCardExpandChange = (expanded: boolean) => {
    setIsCardExpandedRaw(expanded)
    if (expanded) {
      syncUrlLastValue('open', curriculum.curriculum_code)
    } else {
      const current = searchParams.get('open') ?? ''
      syncUrlLastValue('open', current === curriculum.curriculum_code ? null : current || null)
    }
  }

  const toggleDomainExpanded = (domainId: string) => {
    const newExpanded = new Set(expandedItems)
    if (newExpanded.has(domainId)) newExpanded.delete(domainId)
    else newExpanded.add(domainId)
    setExpandedItems(newExpanded)
    syncUrlLastValue('domains', newExpanded.has(domainId) ? domainId : null)
  }

  const toggleModuleExpanded = (moduleId: string) => {
    const newExpanded = new Set(expandedModules)
    if (newExpanded.has(moduleId)) newExpanded.delete(moduleId)
    else newExpanded.add(moduleId)
    setExpandedModules(newExpanded)
    syncUrlLastValue('modules', newExpanded.has(moduleId) ? moduleId : null)
  }

  // Curriculum-level mutations
  const { mutateAsync: updateCurriculumMutate } = useUpdateCurriculumMutation()
  const { mutateAsync: createDomainMutate } = useCreateDomainMutation()
  const { mutateAsync: createSemesterMutate } = useCreateSemesterMutation()
  const { mutateAsync: updateSemesterMutate } = useUpdateSemesterMutation()
  const { mutateAsync: toggleCurriculumStatusMutate, isPending: isTogglingCurriculum } = useToggleCurriculumStatusMutation()
  const { mutateAsync: toggleSemesterStatusMutate, isPending: isTogglingSemester } = useToggleSemesterStatusMutation()

  // Curriculum-level dialog states
  const [selectedCurriculum, setSelectedCurriculum] = useState<ICreateCurriculum | null>(null)
  const [isUpdateCurriculumDialogOpen, setIsUpdateCurriculumDialogOpen] = useState(false)

  const [isCreateDomainDialogOpen, setIsCreateDomainDialogOpen] = useState(false)

  const [selectedSequence, setSelectedSequence] = useState<ICreateSemester | null>(null)
  const [isCreateSequenceDialogOpen, setIsCreateSequenceDialogOpen] = useState(false)
  const [isUpdateSequenceDialogOpen, setIsUpdateSequenceDialogOpen] = useState(false)

  const handleUpdateCurriculum = async (c: ICreateCurriculum) => {
    if (!selectedCurriculum) return
    try {
      await updateCurriculumMutate({ curriculum: c, curriculumCode: selectedCurriculum.curriculum_code })
      setIsUpdateCurriculumDialogOpen(false)
    } catch {
      // toast shown inside mutation
    }
  }

  const handleCreateDomain = async (domain: ICreateDomain) => {
    try {
      await createDomainMutate({ ...domain, curriculum_code: curriculum.curriculum_code })
      setIsCreateDomainDialogOpen(false)
    } catch {
      // toast shown inside mutation
    }
  }

  const handleCreateSequence = async (sequence: ICreateSemester) => {
    try {
      await createSemesterMutate(sequence)
      setIsCreateSequenceDialogOpen(false)
    } catch {
      // toast shown inside mutation
    }
  }

  const handleUpdateSequence = async (sequence: ICreateSemester) => {
    if (!selectedSequence) return
    try {
      await updateSemesterMutate({ sequence, sequenceCode: selectedSequence.sequence_code })
      setIsUpdateSequenceDialogOpen(false)
    } catch {
      // toast shown inside mutation
    }
  }

  const handleOpenEditSequence = (seq: ICreateSemester) => {
    setSelectedSequence(seq)
    setIsUpdateSequenceDialogOpen(true)
  }

  const handleToggleCurriculumStatus = async () => {
    const nextIsActive = !isEntityActive({ status_code: curriculum.status_code })
    try {
      await toggleCurriculumStatusMutate({
        curriculumCode: curriculum.curriculum_code,
        isActive: nextIsActive,
      })
    } catch {
      // toast shown inside mutation
    }
  }

  const handleToggleSequenceStatus = async (
    sequence: Pick<
      ICreateSemester,
      'sequence_code' | 'sequence_name' | 'sequence_number' | 'description' | 'status_code'
    >,
  ) => {
    const nextIsActive = !isEntityActive({ status_code: sequence.status_code })
    try {
      await toggleSemesterStatusMutate({
        sequenceCode: sequence.sequence_code,
        isActive: nextIsActive,
      })
    } catch {
      // toast shown inside mutation
    }
  }

  return (
    <>
      <Collapsible
        open={isCardExpanded}
        onOpenChange={handleCardExpandChange}
        className="w-full"
      >
        <Card className="border-l-4 border-l-blue-500 gap-4">
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="w-full md:w-auto">
                <CollapsibleTrigger asChild>
                  <div className="flex items-center">
                    <Button variant="ghost" size="sm" className="h-10 -ml-3 w-auto">
                      {isCardExpanded ? (
                        <ChevronDown className="w-4 h-4" />
                      ) : (
                        <ChevronRight className="w-4 h-4" />
                      )}
                    </Button>
                    <CardTitle className="text-lg text-blue-900 cursor-pointer">
                      {curriculum.curriculum_name}
                    </CardTitle>
                  </div>
                </CollapsibleTrigger>
                <CardDescription>
                  <div className="flex flex-wrap items-center gap-2 my-1 text-sm">
                    <span>Filière: {programName}</span>
                    <span>|</span>
                    <span>Année académique: {new Date().getFullYear()}</span>
                  </div>
                </CardDescription>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge className={getStatusColor(curriculum.status_code)}>
                  {curriculum.status_code}
                </Badge>
                <div className="flex gap-1">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-7 w-7 p-4">
                        <MoreHorizontal className="h-4 w-7" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuItem
                        onClick={() =>
                          router.push(`/dashboard/admin/programs/${curriculum.curriculum_code}`)
                        }
                      >
                        <Eye className="mr-2 h-5 w-5" />
                        Detail
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => {
                          setSelectedCurriculum({
                            curriculum_code: curriculum.curriculum_code,
                            curriculum_name: curriculum.curriculum_name,
                            program_code: curriculum.program.program_code,
                            study_level: curriculum.study_level,
                            status_code: curriculum.status_code,
                          })
                          setIsUpdateCurriculumDialogOpen(true)
                        }}
                      >
                        <Edit className="mr-2 h-4 w-4" />
                        Modifier
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        disabled={isTogglingCurriculum}
                        onClick={handleToggleCurriculumStatus}
                      >
                        {isEntityActive({ status_code: curriculum.status_code })
                          ? <Power className="mr-2 h-4 w-4" />
                          : <CheckCircle2 className="mr-2 h-4 w-4" />}
                        {isEntityActive({ status_code: curriculum.status_code }) ? 'Désactiver' : 'Activer'}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => {}}>
                        <Trash2 className="mr-2 h-4 w-4 text-red-600" />
                        Supprimer
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 text-sm mt-2">
              {curriculum.training_sequences.map((seq) => (
                <TrainingSequenceBadge
                  key={seq.sequence_code}
                  curriculumCode={curriculum.curriculum_code}
                  label={seq.sequence_name}
                  sequence={seq}
                  onOpenEditSequence={handleOpenEditSequence}
                  onToggleStatus={handleToggleSequenceStatus}
                  isTogglePending={isTogglingSemester}
                />
              ))}
              <Button
                className="text-sm h-6 rounded ml-3"
                variant={"outline"}
                onClick={() => setIsCreateSequenceDialogOpen(true)}
              >
                <Plus /> Ajouter une sequence
              </Button>
            </div>
          </CardHeader>

          <CollapsibleContent>
            <Separator />
            <Button
              className="text-sm h-6 rounded w-fit my-3 ml-7"
              variant={"outline"}
              onClick={() => setIsCreateDomainDialogOpen(true)}
            >
              <Plus className="h-4 w-4" /> Nouveau domaine
            </Button>
            <CardContent>
              {curriculum.domains.map((domain) => (
                <DomainRow
                  key={domain.domain_code}
                  domain={domain}
                  isExpanded={expandedItems.has(domain.domain_code)}
                  onToggle={() => toggleDomainExpanded(domain.domain_code)}
                  expandedModules={expandedModules}
                  onModuleToggle={toggleModuleExpanded}
                  sequenceList={curriculum.training_sequences}
                  curriculumCode={curriculum.curriculum_code}
                  curriculumName={curriculum.curriculum_name}
                  curriculumDomains={curriculum.domains}
                  onOpenEditSequence={handleOpenEditSequence}
                />
              ))}
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      {selectedCurriculum && isUpdateCurriculumDialogOpen && (
        <DialogUpdateCurriculum
          initialData={selectedCurriculum}
          open={isUpdateCurriculumDialogOpen}
          onOpenChange={setIsUpdateCurriculumDialogOpen}
          onUpdate={handleUpdateCurriculum}
        />
      )}

      <DialogCreateSequence
        onOpenChange={setIsCreateSequenceDialogOpen}
        open={isCreateSequenceDialogOpen}
        onSave={handleCreateSequence}
        curriculumCode={curriculum.curriculum_code}
        curriculumName={curriculum.curriculum_name}
      />

      {selectedSequence && isUpdateSequenceDialogOpen && (
        <DialogUpdateSequence
          initialData={selectedSequence}
          open={isUpdateSequenceDialogOpen}
          onOpenChange={setIsUpdateSequenceDialogOpen}
          onUpdate={handleUpdateSequence}
          curriculumCode={curriculum.curriculum_code}
          curriculumName={curriculum.curriculum_name}
        />
      )}

      <DialogCreateDomain
        curriculumName={curriculum.curriculum_name}
        onOpenChange={setIsCreateDomainDialogOpen}
        open={isCreateDomainDialogOpen}
        onSave={handleCreateDomain}
        sequenceList={curriculum.training_sequences}
      />
    </>
  )
}

export default MaquetteCard
