'use client'

import { useMemo, useState } from 'react';
import {
  ListTodo,
  Sparkles,
  Circle,
  CheckCircle2,
  Users,
  Calendar,
} from 'lucide-react';
import PageHeader from '@/layout/PageHeader';
import { useUserStore } from '@/store/useAuthStore';
import DialogExportStudentEnrollment from './dashboard/modal/DialogExportStudentEnrollment';
import { useFactorizedProgramStore } from "@/store/programStore";
import Badge from '@/components/custom-ui/Badge';
import { useAcademicYearStore } from '@/store/useAcademicYearStore';
import CompactContentLayout from '@/layout/CompactContentLayout';
import { ResponsiveTable, type TableColumn } from '@/components/tables/ResponsiveTable';
import { useMyToDoTasksQuery, useMyOngoingTasksQuery, useMyCompletedTasksQuery } from '@/hooks/feature/tasks/useTaskQueries';
import type { ITask } from '@/types/taskType';

const DashboardPerformance = () => {
  const [isEnrollmentModalOpen, setIsEnrollmentModalOpen] = useState(false);
  const { factorizedPrograms } = useFactorizedProgramStore();
  const { academicYears, selectedAcademicYear } = useAcademicYearStore();
  const sessionUser = useUserStore((s) => s.user);

  const selectedYearLabel = useMemo(() => {
    if (!selectedAcademicYear) return "Selectionner...";
    const currentYear = academicYears.find(
      (ay) => ay.academic_year_code === selectedAcademicYear
    );
    if (!currentYear) return "Annee invalide";
    return `${currentYear.start_date.split('-')[0]} - ${currentYear.end_date.split('-')[0]}`;
  }, [selectedAcademicYear, academicYears]);

  const { tasks: toDoTasks, isLoading: isToDoLoading } = useMyToDoTasksQuery({ page_size: '1' });
  const { tasks: ongoingTasks, isLoading: isOngoingLoading } = useMyOngoingTasksQuery({ page_size: '1' });
  const { tasks: completedTasks, isLoading: isCompletedLoading } = useMyCompletedTasksQuery({ page_size: '1' });

  const taskColumns = useMemo<TableColumn<ITask>[]>(
    () => [
      {
        key: 'subject',
        label: 'Tâche',
        priority: 'high',
        render: (value) => (
          <span className="text-sm font-medium text-slate-900 dark:text-slate-100">{String(value ?? '')}</span>
        ),
      },
      {
        key: 'due_date',
        label: 'Échéance',
        priority: 'high',
        render: (value) => {
          const raw = typeof value === 'string' ? value : '';
          const dateOnly = raw ? raw.split('T')[0] : '';
          return <span className="text-sm text-slate-700 dark:text-slate-300">{dateOnly || '—'}</span>;
        },
      },
    ],
    []
  );

  const curriculumOptions = useMemo(() => {
    const allCurriculums = (factorizedPrograms || []).flatMap((fp) => fp.curriculums || []);
    return allCurriculums.map((curr) => ({
      value: curr.curriculum_code,
      label: curr.curriculum_name,
    }));
  }, [factorizedPrograms]);

  return (
    <>
      <PageHeader title="Tableau de Bord Academique" />

      <div className="p-4 md:p-6 xl:p-6 mx-auto space-y-6">
        <section className="space-y-4" aria-label="Accueil">
          <div className="rounded-xl border bg-card p-6 md:p-8 text-card-foreground flex flex-col py-4 w-full pb-1 pt-0 overflow-hidden gap-3 border-slate-200/80 shadow-sm dark:border-slate-800">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between py-4 md:py-0">
              <div className="space-y-2 max-w-2xl">
                <Badge variant="info" label="Scholaris — plateforme de pilotage EPFPS" icon={Sparkles} size="sm" />

                <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                  Bienvenue
                  {sessionUser?.user?.first_name ? (
                    <span className="text-primary">
                      {`, ${sessionUser.user.first_name}`}
                      {sessionUser.user.last_name ? ` ${sessionUser.user.last_name}` : ''}
                    </span>
                  ) : null}
                </h2>

                <p className="text-sm leading-relaxed text-muted-foreground md:text-base">
                  Vous êtes sur <strong className="font-semibold text-foreground">Scholaris</strong>,
                  l’espace staff de la plateforme institutionnelle.
                  Centralisez vos tâches, restez informé des sollicitations
                  et accédez aux indicateurs clés depuis un seul tableau de bord.
                </p>
              </div>

              <div className="flex flex-wrap gap-2 md:justify-end">
                <Badge variant="info" label="Staff administratif" icon={Users} size="sm" />
                <Badge variant="info" label={selectedYearLabel} icon={Calendar} size="sm" />
              </div>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <CompactContentLayout
              title="À faire"
              description={
                <span className="text-xs md:text-sm">
                  {isToDoLoading ? 'Chargement...' : `${toDoTasks.length} tâche${toDoTasks.length !== 1 ? 's' : ''}`}
                </span>
              }
              icon={
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-200">
                  <ListTodo className="h-4 w-4" />
                </div>
              }
              cardClassName="border-slate-200/80 shadow-sm dark:border-slate-800"
              contentClassName="space-y-2"
            >
              <ResponsiveTable<ITask>
                columns={taskColumns}
                data={toDoTasks}
                paginate={1}
                isLoading={isToDoLoading}
                locale="fr"
                keyField="task_code"
              />
            </CompactContentLayout>

            <CompactContentLayout
              title="En cours"
              description={
                <span className="text-xs md:text-sm">
                  {isOngoingLoading
                    ? 'Chargement...'
                    : `${ongoingTasks.length} tâche${ongoingTasks.length !== 1 ? 's' : ''}`}
                </span>
              }
              icon={
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-200">
                  <Circle className="h-4 w-4" />
                </div>
              }
              cardClassName="border-slate-200/80 shadow-sm dark:border-slate-800"
              contentClassName="space-y-2"
            >
              <ResponsiveTable<ITask>
                columns={taskColumns}
                data={ongoingTasks}
                paginate={1}
                isLoading={isOngoingLoading}
                locale="fr"
                keyField="task_code"
              />
            </CompactContentLayout>

            <CompactContentLayout
              title="Terminées"
              description={
                <span className="text-xs md:text-sm">
                  {isCompletedLoading
                    ? 'Chargement...'
                    : `${completedTasks.length} tâche${completedTasks.length !== 1 ? 's' : ''}`}
                </span>
              }
              icon={
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
              }
              cardClassName="border-slate-200/80 shadow-sm dark:border-slate-800"
              contentClassName="space-y-2"
            >
              <ResponsiveTable<ITask>
                columns={taskColumns}
                data={completedTasks}
                paginate={1}
                isLoading={isCompletedLoading}
                locale="fr"
                keyField="task_code"
              />
            </CompactContentLayout>
          </div>
        </section>
      </div>

      <DialogExportStudentEnrollment
        isOpen={isEnrollmentModalOpen}
        onClose={() => setIsEnrollmentModalOpen(false)}
        curriculumOptions={curriculumOptions}
      />
    </>
  );
};

export default DashboardPerformance;
