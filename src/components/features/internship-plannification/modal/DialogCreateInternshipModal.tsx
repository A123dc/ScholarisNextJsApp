"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useForm, Controller, useWatch } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Combobox, Option } from "@/components/ui/Combobox";
import {
  Briefcase, Lock, Loader2,
} from "lucide-react";

import { ICreateInternship } from "@/types/plannificationInternshipAreasTypes";
import { useAcademicYearStore } from "@/store/useAcademicYearStore";
import { useFactorizedProgramStore } from "@/store/programStore";
import { useTeacherStore } from "@/store/useTeacherStore";
import { DatePicker } from "@/components/DatePicker";
import { Textarea } from "@/components/ui/textarea";
import { InternshipType, InternshipTypeOptions } from "@/constant";

interface DialogCreateInternshipModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: ICreateInternship) => Promise<boolean>;
}

export function DialogCreateInternshipModal({
  isOpen,
  onClose,
  onSave,
}: DialogCreateInternshipModalProps) {

  const { selectedAcademicYear, getCurrentAcademicYear } = useAcademicYearStore();
  const {
    factorizedPrograms,
    fetchPrograms,
    UEPerCurriculumList,
    fetchUEsForCurriculum
  } = useFactorizedProgramStore();
  const { teacherList, fetchTeacher } = useTeacherStore();

  const [isFetchingUE, setIsFetchingUE] = useState(false);

  const {
    handleSubmit,
    control,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ICreateInternship>({
    defaultValues: {
      title: "",
      academic_year_code: "",
      curriculum_code: "",
      course_unit_code: null,
      // internship_type_code: "ACADEMIQUE" as any,
      internship_type_code: "ACADEMIQUE" as ICreateInternship["internship_type_code"],
      evaluator_code: "",
      start_date: "",
      end_date: "",
      objectives: "",
      skills_to_acquire: "",
      is_mandatory: 1,
      notes: "",
    },
  });

  const selectedCurriculum = useWatch({ control, name: "curriculum_code" });

  // 1. Generate Curriculum Options
  const curriculumOptions = useMemo(() => {
    const options: Option[] = [];
    factorizedPrograms.forEach((prog) => {
      prog.curriculums.forEach((curr) => {
        options.push({
          label: `${curr.curriculum_name} (${prog.program.program_name})`,
          value: curr.curriculum_code,
        });
      });
    });
    return options;
  }, [factorizedPrograms]);

  // 2. NEW: Generate Title Options based on Selected Curriculum and its Semesters
  const titleOptions = useMemo(() => {
    if (!selectedCurriculum) return [];

    const options: Option[] = [];

    // Find the selected curriculum details from the store
    for (const prog of factorizedPrograms) {
      const curriculum = prog.curriculums.find(c => c.curriculum_code === selectedCurriculum);

      if (curriculum) {
        // If the curriculum has training sequences (semesters), create a title for each
        if (curriculum.training_sequences && curriculum.training_sequences.length > 0) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          curriculum.training_sequences.forEach((seq: any) => {
            const generatedTitle = `Stage ${curriculum.curriculum_name} - ${seq.sequence_name || `Semestre ${seq.ordré}`}`;
            options.push({
              label: generatedTitle,
              value: generatedTitle,
            });
          });
        } else {
          // Fallback if no sequences are found
          const defaultTitle = `Stage ${curriculum.curriculum_name}`;
          options.push({ label: defaultTitle, value: defaultTitle });
        }
        break;
      }
    }
    return options;
  }, [selectedCurriculum, factorizedPrograms]);

  // 3. Fetch UEs & Reset Title when curriculum changes
  useEffect(() => {
    if (selectedCurriculum) {
      setIsFetchingUE(true);
      setValue("course_unit_code", null);
      setValue("title", ""); // Reset title so user chooses from new options

      fetchUEsForCurriculum(selectedCurriculum).finally(() => {
        setIsFetchingUE(false);
      });
    }
  }, [selectedCurriculum, fetchUEsForCurriculum, setValue]);

  // 4. Generate Course Unit (UE) Options
  const courseUnitOptions = useMemo(() => {
    if (!selectedCurriculum || !UEPerCurriculumList[selectedCurriculum]) return [];

    return UEPerCurriculumList[selectedCurriculum].map((ue) => ({
      label: `${ue.course_unit_name} (${ue.course_unit_code})`,
      value: ue.course_unit_code,
    }));
  }, [selectedCurriculum, UEPerCurriculumList]);

  // 5. Generate Teacher (Evaluator) Options
  const teacherOptions = useMemo(() => {
    return teacherList.map((teacher) => ({
      label: `${teacher.first_name} ${teacher.last_name}`,
      value: teacher.user_code,
    }));
  }, [teacherList]);

  // Initial Data Loading
  useEffect(() => {
    if (isOpen) {
      reset();
      setValue("internship_type_code", InternshipType.ACADEMIC);

      if (factorizedPrograms.length === 0) fetchPrograms();
      if (teacherList.length === 0) fetchTeacher();

      const activeYear = selectedAcademicYear || getCurrentAcademicYear()?.year_code || "";
      setValue("academic_year_code", activeYear);

      if (teacherList.length > 0) {
        setValue("evaluator_code", teacherList[0].user_code);
      }
    }
  }, [isOpen, reset, setValue, selectedAcademicYear, getCurrentAcademicYear, factorizedPrograms.length, fetchPrograms, teacherList, fetchTeacher]);

  const onSubmit = async (data: ICreateInternship) => {
    console.log("Submitting data:", data);
    const isSuccess = await onSave(data);
    if (isSuccess) onClose();
  };

  // 1. Get the start_date value to compare it with end_date
  const startDate = useWatch({ control, name: "start_date" });

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 overflow-hidden flex flex-col">
        <DialogHeader className="p-6 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-indigo-600" />
            Nouvelle Planification de Stage
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6">
          <form id="internship-form" onSubmit={handleSubmit(onSubmit)} className="space-y-6">

            <fieldset disabled={isSubmitting} className="space-y-8 disabled:opacity-70 transition-opacity">

              <section className="space-y-4">
                <h3 className="text-sm font-bold tracking-widest uppercase flex items-center gap-2">
                  Contexte Académique
                </h3>

                <div className="grid grid-cols-1 gap-4">
                  {/* Curriculum Selection FIRST (since Title depends on it) */}
                  <div className="space-y-1.5">
                    <Label>Curriculum <span className="text-red-500">*</span></Label>
                    <Controller
                      name="curriculum_code"
                      control={control}
                      rules={{ required: "Veuillez sélectionner un curriculum" }}
                      render={({ field }) => (
                        <Combobox
                          options={curriculumOptions}
                          value={field.value}
                          onChange={field.onChange}
                          placeholder="Sélectionner un curriculum"
                          // className={!field.value ? "text-slate-500" : ""}
                        />

                      )}
                    />
                    {errors.curriculum_code && (
                      <p className="text-sm font-medium text-destructive">{errors.curriculum_code.message}</p>
                    )}
                  </div>

                  {/* Title Selection SECOND (now a Combobox) */}
                  <div className="space-y-1.5">
                    <Label className="flex items-center gap-2">
                      Séquence du Stage <span className="text-red-500">*</span>
                    </Label>
                    <Controller
                      name="title"
                      control={control}
                      rules={{ required: "Le titre est requis" }}
                      render={({ field }) => (
                        <Combobox
                          options={titleOptions}
                          value={field.value}
                          onChange={field.onChange}
                          disabled={!selectedCurriculum}
                          placeholder={selectedCurriculum ? "Sélectionner le titre (ex: Semestre 1)..." : "Sélectionnez d'abord un curriculum"}
                          emptyMessage="Aucun titre généré."
                          // className={!field.value ? "text-slate-500" : ""}
                        />
                      )}
                    />
                    {errors.title && (
                      <p className="text-sm font-medium text-destructive">{errors.title.message}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                    <div className="space-y-1.5">
                      <Label className="flex items-center gap-2">
                        Année Académique <Lock className="w-3 h-3 text-slate-400" />
                      </Label>
                      <Controller
                        name="academic_year_code"
                        control={control}
                        render={({ field }) => (
                          <Input {...field} readOnly className="bg-slate-100 cursor-not-allowed" />
                        )}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="flex items-center gap-2">
                      Unité d&apos;Enseignement (Optionnel)
                      {isFetchingUE && <Loader2 className="w-3 h-3 animate-spin" />}
                    </Label>
                    <Controller
                      name="course_unit_code"
                      control={control}
                      render={({ field }) => (
                        <Combobox
                          options={courseUnitOptions}
                          value={field.value || ""}
                          onChange={field.onChange}
                          disabled={!selectedCurriculum || isFetchingUE}
                          placeholder={
                            isFetchingUE
                              ? "Chargement des unités..."
                              : selectedCurriculum
                                ? "Sélectionner une UE..."
                                : "Sélectionnez d'abord un curriculum"
                          }
                          // className={!field.value ? "text-slate-500" : ""}
                          emptyMessage={isFetchingUE ? "Chargement..." : "Aucune unité d'enseignement trouvée."}
                        />
                      )}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="flex items-center gap-2">
                      Évaluateur <span className="text-red-500">*</span>
                    </Label>
                    <Controller
                      name="evaluator_code"
                      control={control}
                      rules={{ required: "Veuillez sélectionner un évaluateur" }}
                      render={({ field }) => (
                        <Combobox
                          options={teacherOptions}
                          value={field.value}
                          onChange={field.onChange}
                          placeholder="Chercher un enseignant..."
                          emptyMessage="Aucun enseignant trouvé."
                          // className={!field.value ? "text-slate-500" : ""}
                        />
                      )}
                    />
                    {errors.evaluator_code && (
                      <p className="text-sm font-medium text-destructive">{errors.evaluator_code.message}</p>
                    )}
                  </div>
                </div>
              </section>

              {/* Rest of the sections remain the same... */}
              <section className="space-y-4">

                <h3 className="text-sm font-semibold tracking-widest uppercase flex items-center gap-2">
                  Détails & Statut
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-1 gap-4 bg-slate-50 p-4 rounded-lg border">
                  <div className="space-y-1.5">
                    <Label>Statut du Stage</Label>
                    <Controller
                      name="is_mandatory"
                      control={control}
                      render={({ field }) => (
                        <Combobox
                          options={[
                            { label: "Obligatoire", value: "1" },
                            { label: "Optionnel", value: "0" }
                          ]}
                          value={field.value?.toString()}
                          onChange={(val) => field.onChange(Number(val))}
                        />
                      )}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label>Type de Stage</Label>
                    <Controller
                      name="internship_type_code"
                      control={control}
                      rules={{ required: "Requis" }}
                      render={({ field }) => (
                        <Combobox
                          options={InternshipTypeOptions}
                          value={field.value}
                          onChange={field.onChange}
                        />
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Controller
                      name="start_date"
                      control={control}
                      rules={{ required: "La date de début est requise" }}
                      render={({ field }) => (
                        <DatePicker
                          label="Date de Début"
                          selected={field.value ? new Date(field.value) : undefined}
                          onChange={(date) => {
                            if (!date) return field.onChange("");
                            // Manual format to avoid UTC/Timezone shift
                            const yyyy = date.getFullYear();
                            const mm = String(date.getMonth() + 1).padStart(2, '0');
                            const dd = String(date.getDate()).padStart(2, '0');
                            field.onChange(`${yyyy}-${mm}-${dd}`);
                          }}
                        />
                      )}
                    />

                    <Controller
                      name="end_date"
                      control={control}
                      rules={{
                        required: "La date de fin est requise",
                        validate: (value) => {
                          if (!startDate || !value) return true;
                          return new Date(value) >= new Date(startDate) || "La date de fin doit être supérieure à la date de début.";
                        }
                      }}
                      render={({ field }) => (
                        <div className="flex flex-col gap-1">
                          <DatePicker
                            label="Date de Fin"
                            selected={field.value ? new Date(field.value) : undefined}
                            onChange={(date) => {
                              if (!date) return field.onChange("");
                              const yyyy = date.getFullYear();
                              const mm = String(date.getMonth() + 1).padStart(2, '0');
                              const dd = String(date.getDate()).padStart(2, '0');
                              field.onChange(`${yyyy}-${mm}-${dd}`);
                            }}
                          />
                          {errors.end_date && (
                            <p className="text-sm text-destructive font-medium">{errors.end_date.message}</p>
                          )}
                        </div>
                      )}
                    />
                  </div>
                </div>
              </section>

              <section className="space-y-4">
                <h3 className="text-sm font-semibold tracking-widest uppercase flex items-center gap-2">
                  Objectifs & Compétences
                </h3>
                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-1.5">
                    <Label>Objectifs Pédagogiques</Label>
                    <Controller
                      name="objectives"
                      control={control}
                      render={({ field }) => (
                        <Textarea {...field} placeholder="Décrivez les objectifs du stage..." className="h-24" />
                      )}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="flex items-center gap-2">
                      Compétences à acquérir
                    </Label>
                    <Controller
                      name="skills_to_acquire"
                      control={control}
                      render={({ field }) => (
                        <Textarea {...field} placeholder="Liste des compétences..." className="h-24" />
                      )}
                    />
                  </div>
                </div>
              </section>

              <section className="space-y-4">
                <h3 className="text-sm font-semibold tracking-widest uppercase flex items-center gap-2">
                  Informations Complémentaires
                </h3>
                <Controller
                  name="notes"
                  control={control}
                  render={({ field }) => (
                    <Textarea {...field} placeholder="Notes internes..." className="h-20" />
                  )}
                />
              </section>

            </fieldset>
          </form>
        </div>

        <DialogFooter className="p-6 border-t bg-slate-50 gap-3">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>Annuler</Button>
          <Button type="submit" form="internship-form" disabled={isSubmitting} className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30">
            {isSubmitting ? "Création..." : "Créer le stage"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}












