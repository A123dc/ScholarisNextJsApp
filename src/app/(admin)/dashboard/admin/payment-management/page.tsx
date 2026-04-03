"use client"

import { Suspense, useCallback, useEffect, useMemo, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { DollarSign } from "lucide-react"
import { useFactorizedProgramStore } from "@/store/programStore"
import PageHeader from "@/layout/PageHeader"
import { useFinancialData } from "@/hooks/feature/financial/useFinancialData"
import { IRecordDeposit } from "@/types/financialTypes"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import DialogRecordDeposit from "@/components/features/financial/DialogRecordDeposit"
import { showToast } from "@/components/ui/showToast"
import CurrentStudentsList from "@/components/features/financial/CurrentStudentsList"
import ProgramsTabContent, { FinancialDataWrapper } from "@/components/features/financial/ProgramsTabContent"
import { IGetStudentList, IListStudent } from "@/types/staffType"
import { getUserList } from "@/actions/programsAction"
import { getStudentEnrollmentReports } from "@/actions/dashboardAction"
import { useAcademicYearStore } from "@/store/useAcademicYearStore"

const VALID_TABS = ["etudiants", "programs"] as const
type TabValue = typeof VALID_TABS[number]

function GestionScolaritePage() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const activeTab = (VALID_TABS.includes(searchParams.get("tab") as TabValue)
    ? searchParams.get("tab")
    : "etudiants") as TabValue

  const handleTabChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set("tab", value)
    router.push(`?${params.toString()}`, { scroll: false })
  }
  const [selectedCurriculum, setSelectedCurriculum] = useState<string>("")
  const [selectedStudent, setSelectedStudent] = useState<FinancialDataWrapper | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [loadingStudentList, setLoadingStudentList] = useState(true)
  const [studentList, setStudentList] = useState<IListStudent[]>([])
  const [studentTotal, setStudentTotal] = useState(0)
  const [studentPage, setStudentPage] = useState(1)
  const [studentPageSize, setStudentPageSize] = useState(20)
  const [studentKeyword, setStudentKeyword] = useState("")
  const [studentCurriculumCode, setStudentCurriculumCode] = useState<string | undefined>(undefined)

  const { factorizedPrograms } = useFactorizedProgramStore()
  const { selectedAcademicYear, getCurrentAcademicYear } = useAcademicYearStore()
  const { finData, loadingFinData, recordDeposite } = useFinancialData({
    curriculumCode: selectedCurriculum || undefined,
  })
  const getReportInfo = useCallback(async () => {
    if (selectedCurriculum && selectedAcademicYear) {
      await getStudentEnrollmentReports({
        curriculum_code: selectedCurriculum,
        academic_year_code: selectedAcademicYear,
      })
    }
  }, [selectedCurriculum, selectedAcademicYear])

  useEffect(() => {
    if (selectedCurriculum) {
      void getReportInfo()
    }
  }, [getReportInfo, selectedCurriculum])

  const wrappedData: FinancialDataWrapper[] = useMemo(() => 
    finData.map(item => ({
      ...item,
      isPaidOff: item.remaining_balance === 0
    })),
    [finData]
  )

  const loadStudents = useCallback(async () => {
    const offset = (studentPage - 1) * studentPageSize
    setLoadingStudentList(true)

    const result = await getUserList({
      limit: studentPageSize,
      offset,
      keyword: studentKeyword || undefined,
      academic_year_code: selectedAcademicYear ?? getCurrentAcademicYear()?.academic_year_code ?? undefined,
      curriculum_code: studentCurriculumCode || undefined,
    })

    console.log('Params', {
      limit: studentPageSize,
      offset,
      keyword: studentKeyword || undefined,
      academic_year_code: selectedAcademicYear ?? getCurrentAcademicYear()?.academic_year_code ?? undefined,
      curriculum_code: studentCurriculumCode || undefined,
    })
    if (result.code === 'success') {
      const body: IGetStudentList = result.data.body
      setStudentList(body.results)

      if (offset === 0) {
        const total = body?.search?.total ?? 0
        setStudentTotal(total)
      }
    }

    setLoadingStudentList(false)
  }, [studentPage, studentPageSize, studentKeyword, studentCurriculumCode, selectedAcademicYear, getCurrentAcademicYear])

  useEffect(() => {
    loadStudents()
  }, [loadStudents])

  const handleStudentFilterChange = (filters: Record<string, string>) => {
    const curriculumCode = filters["cirriculum.curriculum_code"] || undefined
    setStudentCurriculumCode(curriculumCode)
    setStudentPage(1)
  }

  const handleRecordDeposit = async (deposit: IRecordDeposit) => {
    const academicYearCode =
      selectedAcademicYear ?? getCurrentAcademicYear()?.academic_year_code ?? undefined;
    if (!academicYearCode) {
      showToast({
        variant: "warning-solid",
        message: "Année académique",
        description: "Sélectionnez une année académique avant d'enregistrer un paiement.",
        position: "top-center",
      });
      return false;
    }
    const result = await recordDeposite(deposit, academicYearCode);
    
    if(result.code == "success") {
      showToast({
        variant: "success-solid",
        message: 'Enregistrement',
        description: 'La transaction a été enregistré avec succès',
        position: 'top-center',
      });
      await loadStudents()

      return true
    } else {

      showToast({
        variant: "error-solid",
        message: 'Enregistrement',
        description: result.error || "Erreur lors l'enregistrement de la transaction",
        position: 'top-center',
      });
    }

    return false
  }

  const handleSelectStudent = (student: FinancialDataWrapper) => {
    setSelectedStudent(student);
    setIsDialogOpen(true);
  };

  const academicYearCodeForImport =
    selectedAcademicYear ?? getCurrentAcademicYear()?.academic_year_code ?? undefined;
  return (
    <>
      <PageHeader
        Icon={DollarSign}
        title="Gestion des Paiements"
        description="Gérez les paiements de scolarité de vos étudiants"
      />
      <div className="px-2 pb-2 pt-0 md:px-6 md:pb-6 md:pt-0">
        <Tabs value={activeTab} onValueChange={handleTabChange} className="">
          <TabsList className="bg-white rounded-xl border border-slate-200 p-1.5 inline-flex space-x-1 shadow-sm h-auto w-full mt-6 mb-2">
              <TabsTrigger value="etudiants" className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30">
                Étudiants 
              </TabsTrigger>
              <TabsTrigger value="programs" className="px-6 py-1.5 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30">
                Programmes 
              </TabsTrigger>
            </TabsList>
            <TabsContent value="programs" className="space-y-4">
              <ProgramsTabContent
                factorizedPrograms={factorizedPrograms}
                wrappedData={wrappedData}
                loadingFinData={loadingFinData}
                onSelectStudent={handleSelectStudent}
                onCurriculumChange={setSelectedCurriculum}
                academicYearCode={academicYearCodeForImport}
                onImportComplete={() => void loadStudents()}
              />
            </TabsContent>

            <TabsContent value="etudiants" className="space-y-4">
              <CurrentStudentsList
                studentList={studentList}
                loading={loadingStudentList}
                onRecordPayment={handleRecordDeposit}
                totalItems={studentTotal}
                currentPage={studentPage}
                pageSize={studentPageSize}
                onPageChange={(p) => setStudentPage(p)}
                onPageSizeChange={(s) => { setStudentPageSize(s); setStudentPage(1) }}
                onSearchChange={(kw) => { setStudentKeyword(kw); setStudentPage(1) }}
                onFilterChange={handleStudentFilterChange}
              />
            </TabsContent>
        </Tabs>
      </div>

      <DialogRecordDeposit
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        selectedStudent={selectedStudent}
        allStudents={wrappedData}
        onSave={handleRecordDeposit}
      />
    </>
  )
}

export default function GestionScolaritePagePageWrapper() {
  return (
    <Suspense>
      <GestionScolaritePage />
    </Suspense>
  );
}