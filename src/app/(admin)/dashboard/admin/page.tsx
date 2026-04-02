'use client'

import { useMemo, useState } from 'react';
import {
  Bell,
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
import { useTaskListQuery } from '@/hooks/feature/tasks/useTaskQueries';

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

  const { tasks: rawTasks, isLoading: isTasksLoading } = useTaskListQuery({ page_size: '5' });
  console.log('-->rawTasks', rawTasks);
  const welcomeTasks = useMemo(
    () =>
      rawTasks.map((task) => ({
        id: task.task_code,
        label: task.subject,
        done: task.status === 'COMPLETED' || task.status === 'CANCELLED',
        priority: (task.priority_code === 'URGENT' || task.priority_code === 'HIGH'
          ? 'urgent'
          : 'normal') as 'urgent' | 'normal',
      })),
    [rawTasks]
  );

  const welcomeNotifications = useMemo(
    () => [
      {
        id: 'n1',
        title: 'Nouvelle requete etudiante',
        body: "Attestation de scolarite — dossier prioritaire.",
        time: 'Il y a 12 min',
        unread: true,
      },
      {
        id: 'n2',
        title: 'Rappel calendrier',
        body: 'Conseil pedagogique prevu demain a 09h00.',
        time: 'Il y a 1 h',
        unread: true,
      },
      {
        id: 'n3',
        title: 'Synchronisation terminee',
        body: "Les donnees d'inscription ont ete rafraichies.",
        time: 'Il y a 3 h',
        unread: false,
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
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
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
                  Vous etes sur <strong className="font-semibold text-foreground">Scholaris</strong>
                  , l&apos;espace staff de la plateforme institutionnelle. Centralisez vos taches, restez informe des
                  sollicitations et accedez aux indicateurs cles depuis un seul tableau de bord.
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
              title="Taches du moment"
              description={
                <span className="text-xs md:text-sm">
                  {isTasksLoading
                    ? 'Chargement...'
                    : `${welcomeTasks.length} tache${welcomeTasks.length !== 1 ? 's' : ''} recente${welcomeTasks.length !== 1 ? 's' : ''}`}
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
              {isTasksLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-14 animate-pulse rounded-xl border border-slate-200/80 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/40" />
                ))
              ) : welcomeTasks.length === 0 ? (
                <p className="py-4 text-center text-sm text-muted-foreground">Aucune tache a afficher</p>
              ) : (
                welcomeTasks.map((task) => (
                  <div
                    key={task.id}
                    className={`flex gap-3 rounded-xl border px-3 py-3 transition-colors ${
                      task.done
                        ? 'border-slate-200/80 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-900/30'
                        : task.priority === 'urgent'
                          ? 'border-amber-200/90 bg-amber-50/40 dark:border-amber-900/40 dark:bg-amber-950/20'
                          : 'border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-950/20'
                    }`}
                  >
                    {task.done ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden />
                    ) : (
                      <Circle className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" aria-hidden />
                    )}
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-medium leading-snug ${
                          task.done
                            ? 'text-slate-500 line-through dark:text-slate-500'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {task.label}
                      </p>
                      {task.priority === 'urgent' && !task.done ? (
                        <span className="mt-1 inline-block text-[10px] font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-400">
                          Prioritaire
                        </span>
                      ) : null}
                    </div>
                  </div>
                ))
              )}
            </CompactContentLayout>

            <CompactContentLayout
              title="Notifications"
              description={
                <span className="text-xs md:text-sm">Exemple de fil d&apos;activite institutionnel</span>
              }
              icon={
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-200">
                  <Bell className="h-4 w-4" />
                </div>
              }
              actions={<Badge variant="info" label="Mock" icon={Bell} size="sm" />}
              cardClassName="border-slate-200/80 shadow-sm dark:border-slate-800"
              contentClassName="space-y-3"
            >
              {welcomeNotifications.map((n) => (
                <div
                  key={n.id}
                  className={`rounded-xl border px-3 py-3 transition-colors ${
                    n.unread
                      ? 'border-blue-200/80 bg-blue-50/40 dark:border-blue-900/50 dark:bg-blue-950/25'
                      : 'border-slate-200/70 bg-white dark:border-slate-800 dark:bg-slate-950/15'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{n.title}</p>
                    {n.unread ? (
                      <span className="h-2 w-2 shrink-0 rounded-full bg-blue-600 dark:bg-blue-400" aria-label="Non lu" />
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{n.body}</p>
                  <p className="mt-2 text-[10px] font-medium text-slate-400 dark:text-slate-500">{n.time}</p>
                </div>
              ))}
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
