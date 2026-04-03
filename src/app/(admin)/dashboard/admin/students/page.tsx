'use client'
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/no-unescaped-entities */
import { useCallback, useEffect, useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ICreateStudent, IGetEnrollmentRequest, IUpdateStudentApplication, IGetStudentList } from "@/types/staffType";
import { createUser, getUserList, updateUser } from "@/actions/programsAction";
import { getStudentApplicationList, updateStudentApplication } from "@/actions/studentAction";
import { showToast } from "@/components/ui/showToast";
import CreateEnrollmentDialog from "@/components/features/admin-students/modals/DialogCreateEnrollmentRequest";
import { DialogCreateStudent } from "@/components/features/students/modal/DialogCreateStudent";
import { DialogUpdateEnrollment } from "@/components/features/students/modal/DialogUpdateEnrollment";
import CurrentStudents from "@/components/features/admin-students/CurrentStudentsTab";
import EnrollmentRequests from "@/components/features/admin-students/EnrollmentRequestsTab";
import PageHeader from "@/layout/PageHeader";
import { GraduationCap } from "lucide-react";
import { useAcademicYearStore } from "@/store/useAcademicYearStore";


export default function StudentsPage() {
  const [enrollmentRequests, setEnrollmentRequests] = useState<IGetEnrollmentRequest[]>([]);
  const [studentList, setStudentList] = useState<IGetStudentList | undefined>(undefined)
  const [loadingStudentList, setLoadingStudentList] = useState(true);
  const [loadingApplicationList, setLoadingApplicationList] = useState(false);
  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);
  const [sturentFormData, setStudentFormData] = useState<Partial<ICreateStudent>>({});
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState<string | null>(null);
  const [action, setAction] = useState<'CREATE' | 'UPDATE'>('CREATE')
  const [isCreateEnrollmentOpen, setIsCreateEnrollmentOpen] = useState(false);
  const [isUpdateEnrollmentOpen, setIsUpdateEnrollmentOpen] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState<IGetEnrollmentRequest | null>(null);

  const [studentPage, setStudentPage] = useState(1);
  const [studentPageSize, setStudentPageSize] = useState(20);
  const [studentKeyword, setStudentKeyword] = useState("");
  const [studentCurriculumCode, setStudentCurriculumCode] = useState<string | undefined>(undefined);
  const [studentTotal, setStudentTotal] = useState(0);

  const [enrollmentPage, setEnrollmentPage] = useState(1);
  const [enrollmentPageSize, setEnrollmentPageSize] = useState(20);
  const [enrollmentKeyword, setEnrollmentKeyword] = useState("");
  const [enrollmentStatusCode, setEnrollmentStatusCode] = useState<string | undefined>(undefined);
  const [enrollmentTotal, setEnrollmentTotal] = useState(0);

  const { selectedAcademicYear, getCurrentAcademicYear } = useAcademicYearStore();

  const loadStudents = useCallback(async () => {
    const offset = (studentPage - 1) * studentPageSize;
    setLoadingStudentList(true);
    const result = await getUserList({
      limit: studentPageSize,
      offset,
      keyword: studentKeyword || undefined,
      academic_year_code: selectedAcademicYear ?? getCurrentAcademicYear()?.academic_year_code ?? undefined,
      curriculum_code: studentCurriculumCode || undefined,
    });
    console.log('Params', {
      limit: studentPageSize,
      offset,
      keyword: studentKeyword || undefined,
      academic_year_code: selectedAcademicYear ?? getCurrentAcademicYear()?.academic_year_code ?? undefined,
      curriculum_code: studentCurriculumCode || undefined,
    })
    console.log('-->loadStudents.result', result)
    if (result.code =='success') {
      const body: IGetStudentList = result.data.body;
      console.log('@@@loadStudents.body', body)
      setStudentList(body);
      if (offset ==0) {
        const total = body?.search?.total ?? 0;
        setStudentTotal(total);
      }
    }
    setLoadingStudentList(false);
  }, [studentPage, studentPageSize, studentKeyword, studentCurriculumCode, selectedAcademicYear, getCurrentAcademicYear]);

  const loadEnrollmentRequests = useCallback(async () => {
    const offset = (enrollmentPage - 1) * enrollmentPageSize;
    setLoadingApplicationList(true);
    const result = await getStudentApplicationList({
      limit: enrollmentPageSize,
      offset,
      keyword: enrollmentKeyword || undefined,
      status_code: enrollmentStatusCode || undefined,
    });
    if (result.code == 'success') {
      const body = result.data.body;
      console.log('-->loadEnrollmentRequests.body', body.items)
      setEnrollmentRequests(body.items);
      if (offset == 0) {
        setEnrollmentTotal(body?.pagination?.total ?? 0);
      }
    } else {
      console.error('Error loading enrollment requests:', result.error);
      showToast({
        variant: 'error-solid',
        message: 'Erreur',
        description: "Impossible de charger les demandes d'inscription.",
      });
    }
    setLoadingApplicationList(false);
  }, [enrollmentPage, enrollmentPageSize, enrollmentKeyword, enrollmentStatusCode]);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  useEffect(() => {
    loadEnrollmentRequests();
  }, [loadEnrollmentRequests]);


  const handleCreateStudent = async (data: ICreateStudent) => {
    const result = await createUser(data);

    if (result.code =='success') {
      showToast({
        variant: 'success-solid',
        message: 'Succès',
        description: 'Étudiant créé avec succès',
      });
      await loadStudents();
      setIsStudentModalOpen(false);
    } else {
      showToast({
        variant: 'error-solid',
        message: 'Erreur',
        description: result.error || "Erreur lors de la création de l'étudiant",
      });
    }

    return false
  };

  const handleUpdateStudent = async (data: ICreateStudent) => {
    const payload: ICreateStudent = {
      ...sturentFormData,
      ...data,
      user_code: sturentFormData?.user_code || "",
      password_plaintext: data.password_plaintext || (sturentFormData?.password_plaintext ?? ""),
    } as ICreateStudent;

    console.log('@@@handleUpdateStudent.payload', payload)

    const result = await updateUser(payload);
    console.log('result-->', result);

    if (result.code =='success') {
      showToast({
        variant: 'success-solid',
        message: 'Succès',
        description: 'Étudiant mis à jour avec succès',
      });
      await loadStudents();
      setIsStudentModalOpen(false);
      setAction('CREATE');
      setStudentFormData({});
    } else {
      showToast({
        variant: 'error-solid',
        message: 'Erreur',
        description: result.error || "Erreur lors de la mise à jour de l'étudiant",
      });
    }


    return false
  };



  const handleApproveRequest = (requestId: string) => {
    showToast({
      variant: 'success-solid',
      message: 'Demande approuvée',
      description: "La demande d'inscription a été approuvée avec succès.",
    });
  };

  const handleStudentFilterChange = (filters: Record<string, string>) => {
    const curriculumCode = filters["cirriculum.curriculum_code"] || undefined;
    setStudentCurriculumCode(curriculumCode);
    setStudentPage(1);
  };

  const handleEnrollmentFilterChange = (filters: Record<string, string>) => {
    setEnrollmentStatusCode(filters["application_status_code"] || undefined);
    setEnrollmentPage(1);
  };

  const handleCreateEnrollment = () => {
    setIsCreateEnrollmentOpen(true);
  };

  const handleEnrollmentSuccess = () => {
    loadStudents();
    loadEnrollmentRequests();
  };

  const handleUpdateEnrollment = (application: IGetEnrollmentRequest) => {
    console.log('handleUpdateEnrollment.application', application)
    setSelectedApplication(application);
    setIsUpdateEnrollmentOpen(true);
  };

  const handleUpdateApplication = async (data: IUpdateStudentApplication, application_code: string) => {
    const result = await updateStudentApplication(data, application_code);

    if (result.code =='success') {
      showToast({
        variant: 'success-solid',
        message: 'Succès',
        description: 'Demande d\'inscription mise à jour avec succès',
      });
      loadEnrollmentRequests();
      return true;
    } else {
      showToast({
        variant: 'error-solid',
        message: 'Erreur',
        description: result.error || "Erreur lors de la mise à jour de la demande",
      });
      return false;
    }
  };


  return (
    <>

      {/* Header */}
      <PageHeader
        title='Gestion des Étudiants'
        description='Gestion des inscriptions, étudiants actuels et diplômés'
        Icon={GraduationCap}
      >
      </PageHeader>

      <div className="space-y-6 p-4 md:p-6 mx-auto">
        <Tabs defaultValue="etudiants" className="space-y-4" >
          <TabsList
            className="bg-white rounded-xl border border-slate-200 p-1 flex flex-nowrap space-x-1 w-full overflow-x-auto scroll-smooth shadow-sm h-auto mb-2">
            <TabsTrigger value="etudiants"
              className="inline-block text-center px-3 py-1.5 rounded-lg font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
            >
              Étudiants actuels ({studentList?.search.total ?? 0})
            </TabsTrigger>
            <TabsTrigger value="inscriptions"
              className="inline-block text-center px-3 py-1.5 rounded-lg font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:shadow-blue-500/30"
            >
              Demandes d'inscription ({enrollmentTotal})
            </TabsTrigger>
          </TabsList>
          {/* Current Students Tab */}
          <TabsContent value="etudiants" className="space-y-4">
            <CurrentStudents
              setAction={setAction}
              setDeleteDialogOpen={setDeleteDialogOpen}
              setIsStudentDialogOpen={setIsStudentModalOpen}
              setFormData={setStudentFormData}
              setStudentToDelete={setStudentToDelete}
              studentList={studentList?.results ?? []}
              loading={loadingStudentList}
              refresh={loadStudents}
              totalItems={studentTotal}
              currentPage={studentPage}
              pageSize={studentPageSize}
              onPageChange={(p) => setStudentPage(p)}
              onPageSizeChange={(s) => { setStudentPageSize(s); setStudentPage(1); }}
              onSearchChange={(kw) => { setStudentKeyword(kw); setStudentPage(1); }}
              onFilterChange={handleStudentFilterChange}
            />
          </TabsContent>

          {/* Enrollment Requests Tab */}
          <TabsContent value="inscriptions" className="space-y-4">
            <EnrollmentRequests
              enrollmentRequests={enrollmentRequests}
              handleApproveRequest={handleApproveRequest}
              onCreateEnrollment={handleCreateEnrollment}
              onUpdateEnrollment={handleUpdateEnrollment}
              loading={loadingApplicationList}
              totalItems={enrollmentTotal}
              currentPage={enrollmentPage}
              pageSize={enrollmentPageSize}
              onPageChange={(p) => setEnrollmentPage(p)}
              onPageSizeChange={(s) => { setEnrollmentPageSize(s); setEnrollmentPage(1); }}
              onSearchChange={(kw) => { setEnrollmentKeyword(kw); setEnrollmentPage(1); }}
              onFilterChange={handleEnrollmentFilterChange}
            />
          </TabsContent>
        </Tabs>



        {/* Create / Update Student Dialog */}
        <DialogCreateStudent
          open={isStudentModalOpen}
          onOpenChange={setIsStudentModalOpen}
          defaultValues={sturentFormData}
          mode={action}
          onSave={action =="UPDATE" ? handleUpdateStudent : handleCreateStudent}
        />


        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
              <AlertDialogDescription>
                Cette action supprimera définitivement l'étudiant. Cette action
                ne peut pas être annulée.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel
                onClick={() => {
                  setDeleteDialogOpen(false);
                  setStudentToDelete(null);
                }}
              >
                Annuler
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  if (studentToDelete) {
                    // handleDeleteStudent(studentToDelete);
                  }
                  setDeleteDialogOpen(false);
                  setStudentToDelete(null);
                }}
                className="bg-red-600 hover:bg-red-700"
              >
                Supprimer
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Create Enrollment Dialog */}
        <CreateEnrollmentDialog
          open={isCreateEnrollmentOpen}
          onOpenChange={setIsCreateEnrollmentOpen}
          onSuccess={handleEnrollmentSuccess}
        />

        {/* Update Enrollment Dialog */}
        <DialogUpdateEnrollment
          open={isUpdateEnrollmentOpen}
          onOpenChange={setIsUpdateEnrollmentOpen}
          application={selectedApplication ? {
            application_code: selectedApplication.application_code,
            curriculum_code: selectedApplication.curriculum_code,
            first_name: selectedApplication.first_name,
            last_name: selectedApplication.last_name,
            place_of_birth: selectedApplication.place_of_birth,
            date_of_birth: selectedApplication.date_of_birth,
            phone_number: selectedApplication.phone_number,
            student_number: selectedApplication.application_code,
            gender: selectedApplication.gender as "MALE" | "FEMALE"
          } : null}
          onSave={handleUpdateApplication}
        />

      </div>
    </>
  );
}
