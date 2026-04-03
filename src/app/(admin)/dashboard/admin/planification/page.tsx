"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Download, Loader2, RefreshCw } from "lucide-react"; // Added RefreshCw
import { IGetSchedule } from "@/types/planificationType";
import { getCurriculumSchedule, getResourceSchedule, getTeacherSchedule } from "@/actions/planificationAction";
import { useFactorizedProgramStore } from "@/store/programStore";
import dynamic from "next/dynamic";
import { convertIntoFullCalendarFormat, IFullCalendarEvent } from "@/components/features/planification/Calendar/CalendarPlanification";
import { Label } from "@/components/ui/label";
import { PLANIFICATION_FILTER } from "@/constant";
import { PlanificationStatus, Teacher } from "@/types/teacherTypes";
import { useTeacherStore } from "@/store/useTeacherStore";
import { useClassroomStore } from "@/store/useClassroomStore";
import { IGetClassroom } from "@/types/classroomType";
import ContentLayout from "@/layout/ContentLayout";
import PageHeader from "@/layout/PageHeader";
import { Combobox } from "@/components/ui/Combobox";
import { CalendarSkeleton } from "@/components/Skeletons/CalendarSkeleton";
import { Button } from "@/components/ui/button";
import DialogExportWeeklyTimetable from "@/components/features/planification/Modal/DialogExportWeeklyTimetable";

const Calendar = dynamic(
  () => import("@/components/features/planification/Calendar/CalendarPlanification").then(mod => mod.default),
  { 
    loading: () => <CalendarSkeleton />,
    ssr: false 
  }
);

interface FilterItem {
  value: string;
  label: string;
}

export default function CoursePlanningTab() {
  const [selectedFilter, setSelectedFilter] = useState(PLANIFICATION_FILTER[0]);
  const [subFilterValue, setSubFilterValue] = useState<FilterItem[]>([]);
  const [selectedSubFilter, setSelectedSubFilter] = useState<FilterItem | null>(null);
  const [timetableData, setTimetableData] = useState<IGetSchedule[]>([]);
  const [isLoadingCalendarData, setIsLoadingCalendarData] = useState(false);

  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [currentWeekRange, setCurrentWeekRange] = useState({ start: "", end: "" });
  const [currentView, setCurrentView] = useState("");
  
  const { factorizedPrograms } = useFactorizedProgramStore();
  const { teacherList } = useTeacherStore();
  const { classrooms } = useClassroomStore();

  const getFilteredResult = useCallback(async (start: string, end: string) => {
    if (!selectedSubFilter) {
      setTimetableData([]);
      return;
    }

    const key = String(selectedFilter.value);
    setIsLoadingCalendarData(true);

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let result: any;
      switch (key) {
        case String(PlanificationStatus.CURRICULUM):
          result = await getCurriculumSchedule(selectedSubFilter.value, start, end);
          break;
        case String(PlanificationStatus.TEACHER):
          result = await getTeacherSchedule(selectedSubFilter.value, start, end);
          break;
        case String(PlanificationStatus.RESSOURCE):
          result = await getResourceSchedule(selectedSubFilter.value, start, end);
          break;
      }
      if (result?.code === "success") setTimetableData(result.data.body);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoadingCalendarData(false);
    }
  }, [selectedFilter, selectedSubFilter]);

  const handleCalendarRangeChange = useCallback(async (start: string, end: string) => {
    setCurrentWeekRange({ start, end });
    await getFilteredResult(start, end);
  }, [getFilteredResult]);

  // NEW: Manual refresh handler
  const handleRefresh = () => {
    if (currentWeekRange.start && currentWeekRange.end) {
      getFilteredResult(currentWeekRange.start, currentWeekRange.end);
    }
  };

  const curriculumOptions = useMemo(() => {
    const allCurriculums = (factorizedPrograms || []).flatMap((fp) => fp.curriculums || []);
    return allCurriculums.map((curr) => ({ value: curr.curriculum_code, label: curr.curriculum_name }));
  }, [factorizedPrograms]);

  useEffect(() => {
    setTimetableData([]);
    const key = String(selectedFilter.value);
    switch (key) {
      case String(PlanificationStatus.CURRICULUM): {
        const allCurriculums = (factorizedPrograms || []).flatMap((fp) => fp.curriculums || []);
        setSubFilterValue(allCurriculums.map((curr) => ({ value: curr.curriculum_code, label: curr.curriculum_name })));
        break;
      }
      case String(PlanificationStatus.TEACHER): {
        setSubFilterValue((teacherList || []).map((t: Teacher) => ({ value: String(t.user_code), label: `${t?.first_name ?? ""} ${t?.last_name ?? ""}`.trim() })));
        break;
      }
      case String(PlanificationStatus.RESSOURCE): {
        setSubFilterValue((classrooms || []).map((r: IGetClassroom) => ({ value: String(r.resource_code), label: r.resource_name })));
        break;
      }
      default:
        setSubFilterValue([]);
        break;
    }
  }, [selectedFilter, classrooms, factorizedPrograms, teacherList]);

  // IMPORTANT: Trigger fetch immediately when sub-filter or dates change
  useEffect(() => {
    if (selectedSubFilter && currentWeekRange.start && currentWeekRange.end) {
      getFilteredResult(currentWeekRange.start, currentWeekRange.end);
    }
  }, [selectedSubFilter, currentWeekRange.start, currentWeekRange.end, getFilteredResult]);

  return (
    <>
      <PageHeader
          title=" planification des cours"
          description="Dates de début et fin de chaque séquence par filière et niveau"
      />
      <div className="p-4 md:p-6 xl:p-6">
        <ContentLayout
          title="Calendrier de plannification"
          actions={
            <div className="flex items-center gap-2">
              {/* Refresh Button */}
              <Button 
                onClick={handleRefresh} 
                variant="outline" 
                size="sm"
                disabled={isLoadingCalendarData || !selectedSubFilter}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${isLoadingCalendarData ? 'animate-spin' : ''}`} />
                Actualiser
              </Button>

              {/* Export Button */}
              {currentView.toLowerCase().includes('week') && (
                <Button onClick={() => setIsExportModalOpen(true)} variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" /> Exporter le planning
                </Button>
              )}
            </div>
          }
        >
          <div className="text-gray-700 bg-white p-2 sm:p-4 rounded-lg shadow">
            <div className="flex flex-col mb-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="sequence_code" className="mb-1 font-bold text-lg">Filtrer par <span className="text-red-600">*</span></Label>
                  <Combobox
                    options={PLANIFICATION_FILTER}
                    value={selectedFilter.value || ""}
                    onChange={(value) => {
                      setSelectedFilter(PLANIFICATION_FILTER.find(filter => filter.value === value) || PLANIFICATION_FILTER[0]);
                      if(!value) {
                        setSelectedSubFilter(null);
                        setSubFilterValue([]);
                      }
                    }}
                    placeholder="Sélectionner un type"
                    className='py-5'
                  />
                </div>
                { subFilterValue.length > 0 &&
                  <div className="space-y-1">
                    <Label htmlFor="sequence_code" className="mb-1 font-bold text-lg">Veuillez choisir une valeur <span className="text-red-600">*</span></Label>
                    <Combobox
                      options={subFilterValue}
                      value={selectedSubFilter?.value || ""}
                      onChange={(value) => {
                        const selected = subFilterValue.find(f => f.value === value) || null;
                        setSelectedSubFilter(selected);
                      }}
                      placeholder="Choisissez une valeur"
                      className='py-5'
                    />
                  </div>
                }
              </div>
            </div>

            <div className="relative min-h-[500px]">
              {isLoadingCalendarData && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center space-y-4 bg-white/80 backdrop-blur-sm rounded-md">
                  <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
                  <p className="text-lg font-semibold text-gray-700">Chargement des données...</p>
                </div>
              )}
              
              {selectedSubFilter ? (
                <Calendar
                  events={convertIntoFullCalendarFormat(timetableData).map(event => ({
                    ...event,
                    classroom: timetableData.find(s => s.session_code === event.id)?.resource_name ?? "",
                    teacher: timetableData.find(s => s.session_code === event.id)?.teacher_last_name ?? "",
                    extendedProps: {
                      ...event.extendedProps,
                      curriculum_code: String(selectedFilter.value) == PlanificationStatus.CURRICULUM ? selectedSubFilter?.value : null
                    }
                  })) as IFullCalendarEvent[]}
                  onDateChange={handleCalendarRangeChange}
                  onViewChange={setCurrentView}
                  curriculum_code={String(selectedFilter.value) == PlanificationStatus.CURRICULUM ? selectedSubFilter?.value : null}
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  refreshData={getFilteredResult as any}
                />
              ) : (
                <div className="flex h-full min-h-[500px] items-center justify-center rounded-lg border-2 border-dashed bg-gray-50">
                  <p className="text-center text-lg text-gray-500">
                    Veuillez sélectionner un filtre et une valeur pour afficher le calendrier.
                  </p>
                </div>
              )}
            </div>
          </div>
        </ContentLayout>
      </div>

      <DialogExportWeeklyTimetable
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        curriculumOptions={curriculumOptions}
        initialCurriculumCode={
          String(selectedFilter.value) === String(PlanificationStatus.CURRICULUM)
            ? selectedSubFilter?.value ?? null
            : null
        }
        currentStartDate={currentWeekRange.start}
        currentEndDate={currentWeekRange.end}
      />
    </>
  );
}










// "use client";

// import { useCallback, useEffect, useMemo, useState } from "react";
// import { Download, Loader2 } from "lucide-react"; // Importer une icône pour le chargement
// import {  IGetSchedule } from "@/types/planificationType";
// import { getCurriculumSchedule, getResourceSchedule, getTeacherSchedule } from "@/actions/planificationAction";
// import { useFactorizedProgramStore } from "@/store/programStore";
// import dynamic from "next/dynamic";
// import { convertIntoFullCalendarFormat, IFullCalendarEvent } from "@/components/features/planification/Calendar/CalendarPlanification";
// import { Label } from "@/components/ui/label";
// import { PLANIFICATION_FILTER } from "@/constant";
// import { PlanificationStatus, Teacher } from "@/types/teacherTypes";
// import { useTeacherStore } from "@/store/useTeacherStore";
// import { useClassroomStore } from "@/store/useClassroomStore";
// import { IGetClassroom } from "@/types/classroomType";
// import ContentLayout from "@/layout/ContentLayout";
// import PageHeader from "@/layout/PageHeader";
// import { Combobox } from "@/components/ui/Combobox";
// import { CalendarSkeleton } from "@/components/Skeletons/CalendarSkeleton";
// import { Button } from "@/components/ui/button";
// import DialogExportWeeklyTimetable from "@/components/features/planification/Modal/DialogExportWeeklyTimetable";

// // Dynamic import pour le calendrier (180KB)
// const Calendar = dynamic(
//   () => import("@/components/features/planification/Calendar/CalendarPlanification").then(mod => mod.default),
//   { 
//     loading: () => <CalendarSkeleton />,
//     ssr: false 
//   }
// );

// interface FilterItem {
//   value: string;
//   label: string;
// }

// export default function CoursePlanningTab() {
//   const [selectedFilter, setSelectedFilter] = useState(PLANIFICATION_FILTER[0]);
//   const [subFilterValue, setSubFilterValue] = useState<FilterItem[]>([]);
//   const [selectedSubFilter, setSelectedSubFilter] = useState<FilterItem | null>(null);
//   const [timetableData, setTimetableData] = useState<IGetSchedule[]>([]);
//   const [isLoadingCalendarData, setIsLoadingCalendarData] = useState(false);

//   // 1. STATE FOR MODAL AND DATES
//   const [isExportModalOpen, setIsExportModalOpen] = useState(false);
//   const [currentWeekRange, setCurrentWeekRange] = useState({ start: "", end: "" });
//   const [currentView, setCurrentView] = useState("");
  
//   const { factorizedPrograms} = useFactorizedProgramStore();
//   const {teacherList} = useTeacherStore();
//   const {classrooms} = useClassroomStore();


//   const getFilteredResult = useCallback(async (start: string, end: string) => {
//     if (!selectedSubFilter) {
//       setTimetableData([]);
//       return
//     };

//     const key = String(selectedFilter.value);
//     setIsLoadingCalendarData(true);

//     try {
//       // eslint-disable-next-line @typescript-eslint/no-explicit-any
//       let result: any;
//       switch (key) {
//         case String(PlanificationStatus.CURRICULUM):
//           result = await getCurriculumSchedule(selectedSubFilter.value, start, end);
//           console.log('result', result);
//           if (result.code === "success") setTimetableData(result.data.body);
//           break;
//         case String(PlanificationStatus.TEACHER):
//           result = await getTeacherSchedule(selectedSubFilter.value, start, end);
//           console.log('result', result);
//           if (result?.code === "success") setTimetableData(result.data.body);
//           break;
//         case String(PlanificationStatus.RESSOURCE):
//           result = await getResourceSchedule(selectedSubFilter.value, start, end);
//           console.log('result', result);
//           if (result?.code === "success") setTimetableData(result.data.body);
//           break;
//         default:
//           setSubFilterValue([]);
//           setIsLoadingCalendarData(false);
//           return;
//       }
//     } catch (error) {
//       console.error(error);
//       // Optionnel: ajouter un toast pour notifier l'utilisateur de l'erreur
//     } finally {
//       setIsLoadingCalendarData(false);
//     }
//   }, [selectedFilter, selectedSubFilter]);


// const handleCalendarRangeChange = useCallback(async (start: string, end: string) => {
//   setCurrentWeekRange({ start, end });
//   // Since getFilteredResult is async, we await it here
//   await getFilteredResult(start, end);
// }, [getFilteredResult]);

//   // 3. PREPARE OPTIONS
//   const curriculumOptions = useMemo(() => {
//     const allCurriculums = (factorizedPrograms || []).flatMap((fp) => fp.curriculums || []);
//     return allCurriculums.map((curr) => ({ value: curr.curriculum_code, label: curr.curriculum_name }));
//   }, [factorizedPrograms]);


//   useEffect(() => {
//     setTimetableData([])
//     const key = String(selectedFilter.value);
//     console.log('key', key)
//     switch (key) {
//       case String(PlanificationStatus.CURRICULUM): {
//         const allCurriculums = (factorizedPrograms || []).flatMap((fp) => fp.curriculums || []);
//         console.log('allCurriculums', allCurriculums)
//         setSubFilterValue(allCurriculums.map((curr) => ({ value: curr.curriculum_code, label: curr.curriculum_name })));
//         break;
//       }
//       case String(PlanificationStatus.TEACHER): {
//         setSubFilterValue((teacherList || []).map((t: Teacher) => ({ value: String(t.user_code), label: `${t?.first_name ?? ""} ${t?.last_name ?? ""}`.trim() })));
//         break;
//       }
//       case String(PlanificationStatus.RESSOURCE): {
//         setSubFilterValue((classrooms || []).map((r: IGetClassroom) => ({ value: String(r.resource_code), label: r.resource_name })));
//         break;
//       }
//       default:
//         setSubFilterValue([]);
//         break;
//     }
//   }, [selectedFilter, classrooms, factorizedPrograms, teacherList]);

//   useEffect(() => {
//     const today = new Date();
//     const start = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split("T")[0];
//     const end = new Date(today.getFullYear(), today.getMonth() + 1, 0).toISOString().split("T")[0];
//     getFilteredResult(start, end);
//   }, [getFilteredResult, selectedFilter]);

//   const loadCalendarData = async (curriculum_code: string | null) =>{
//     if(curriculum_code) {
//       const today = new Date();
//       const start = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split("T")[0];
//       const end = new Date(today.getFullYear(), today.getMonth() + 1, 0).toISOString().split("T")[0];
//       const result = await getCurriculumSchedule(curriculum_code, start, end);
//       console.log('loadCalendarData.result', result);
//       if (result.code === "success") {
//         setTimetableData(result.data.body);
//       }
//     }
//   }

//   return (
//     <>
//       <PageHeader
//           title=" planification  des cours"
//           description="Dates de début et fin de chaque séquence par filière et niveau"
//       />
//       <div className="p-4 md:p-6 xl:p-6">
//         <ContentLayout
//           title="Calendrier de plannification"
//           actions={
//             // 4. SHOW BUTTON ONLY ON WEEK VIEW
//             currentView.toLowerCase().includes('week') && (
//               <Button onClick={() => setIsExportModalOpen(true)} variant="outline">
//                 <Download className="h-4 w-4 mr-2" /> Exporter le planning
//               </Button>
//             )
//           }
//         >
//           <div className="text-gray-700 bg-white p-2 sm:p-4 rounded-lg shadow">
//             <div>
//               <div className="flex flex-col mb-6">
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                   <div className="space-y-1">
//                     <Label htmlFor="sequence_code" className="mb-1 font-bold text-lg">Filtrer par <span className="text-red-600">*</span></Label>
//                     <Combobox
//                       options={PLANIFICATION_FILTER}
//                       value={selectedFilter.value || ""}
//                       onChange={(value) => {
//                         setSelectedFilter(PLANIFICATION_FILTER.find(filter => filter.value === value) || PLANIFICATION_FILTER[0]);
//                         if(!value) {
//                           setSelectedSubFilter(null);
//                           setSubFilterValue([]);
//                         }
//                       }}
//                       placeholder="Sélectionner un cours"
//                       className='py-5'
//                     />
//                   </div>
//                   { subFilterValue.length > 0 &&
//                     <div className="space-y-1">
//                       <Label htmlFor="sequence_code" className="mb-1 font-bold text-lg">Veuillez choisir une valeur <span className="text-red-600">*</span></Label>
//                       <Combobox
//                         options={subFilterValue}
//                         value={selectedSubFilter?.value || ""}
//                         onChange={(value) => {
//                           const selected = subFilterValue.find(f => f.value === value) || null;
//                           setSelectedSubFilter(selected);
//                         }}
//                         placeholder="Choisissez une séquence"
//                         className='py-5'
//                       />
//                     </div>
//                   }
//                 </div>
//               </div>

//               {/* ----- DÉBUT DES MODIFICATIONS POUR L'EXPÉRIENCE DE CHARGEMENT ----- */}

//               <div className="relative min-h-[500px]">
//                 {isLoadingCalendarData && (
//                   <div className="absolute inset-0 z-10 flex flex-col items-center justify-center space-y-4 bg-white/80 backdrop-blur-sm rounded-md">
//                     <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
//                     <p className="text-lg font-semibold text-gray-700">Chargement des données...</p>
//                   </div>
//                 )}
                
//                 {selectedSubFilter ? (
//                   <Calendar
//                     events={convertIntoFullCalendarFormat(timetableData).map(event => ({
//                       ...event,
//                       classroom: timetableData.find(s => s.session_code === event.id)?.resource_name ?? "",
//                       teacher: timetableData.find(s => s.session_code === event.id)?.teacher_last_name ?? "",
//                       extendedProps: {
//                         ...event.extendedProps,
//                         curriculum_code: String(selectedFilter.value) == PlanificationStatus.CURRICULUM ? selectedSubFilter?.value : null
//                       }
//                     })) as IFullCalendarEvent[]}
//                     // onDateChange={getFilteredResult}
//                     onDateChange={handleCalendarRangeChange}
//                     onViewChange={setCurrentView}
//                     curriculum_code={String(selectedFilter.value) == PlanificationStatus.CURRICULUM ? selectedSubFilter ? selectedSubFilter?.value : null : null}
//                     refreshData={loadCalendarData}
//                   />
//                 ) : (
//                   <div className="flex h-full min-h-[500px] items-center justify-center rounded-lg border-2 border-dashed bg-gray-50">
//                     <p className="text-center text-lg text-gray-500">
//                       Veuillez sélectionner un filtre et une valeur pour afficher le calendrier.
//                     </p>
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>
//         </ContentLayout>
//       </div>


//       {/* 5. ADD THE MODAL */}
//       <DialogExportWeeklyTimetable
//         isOpen={isExportModalOpen}
//         onClose={() => setIsExportModalOpen(false)}
//         curriculumOptions={curriculumOptions}
//         initialCurriculumCode={
//           String(selectedFilter.value) === String(PlanificationStatus.CURRICULUM)
//             ? selectedSubFilter?.value ?? null
//             : null
//         }
//         currentStartDate={currentWeekRange.start}
//         currentEndDate={currentWeekRange.end}
//       />
//     </>
//   );
// }