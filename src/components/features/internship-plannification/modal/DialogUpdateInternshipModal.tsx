/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useForm, Controller, useWatch } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Combobox, Option } from "@/components/ui/Combobox";
import { DatePicker } from "@/components/DatePicker";
import {
  Briefcase, Loader2,
} from "lucide-react";
import { IUpdateInternshipPlanning, PlannificationItem } from "@/types/plannificationInternshipAreasTypes";
import { useFactorizedProgramStore } from "@/store/programStore";
import { useTeacherStore } from "@/store/useTeacherStore";
import { showToast } from "@/components/ui/showToast";
import { getInternshipTypeList } from "@/actions/internshipAction";
import type { IGetInternshipType } from "@/types/internshipAreaType";

interface DialogUpdateInternshipPlanningModalProps {
  isOpen: boolean;
  onClose: () => void;
  internshipData: PlannificationItem | null;
  onUpdate: (data: IUpdateInternshipPlanning, code: string) => Promise<void>;
}



export function DialogUpdateInternshipPlanningModal({
  isOpen,
  onClose,
  internshipData,
  onUpdate,
}: DialogUpdateInternshipPlanningModalProps) {

  const {
    factorizedPrograms,
    UEPerCurriculumList,
    fetchUEsForCurriculum
  } = useFactorizedProgramStore();
  const { teacherList } = useTeacherStore();
  const [isFetchingUE, setIsFetchingUE] = useState(false);
  const [internshipTypes, setInternshipTypes] = useState<IGetInternshipType[]>([]);
  const [loadingInternshipTypes, setLoadingInternshipTypes] = useState(false);

  const {
    handleSubmit,
    control,
    reset,
    setValue,
    watch,
    trigger,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<IUpdateInternshipPlanning>();

  const selectedCurriculum = useWatch({ control, name: "curriculum_code" });
  const selectedInternshipTypeCode = useWatch({ control, name: "internship_type_code" });

  // --- Data Selectors (Memoized) ---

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

  const courseUnitOptions = useMemo(() => {
    if (!selectedCurriculum || !UEPerCurriculumList[selectedCurriculum]) return [];
    return UEPerCurriculumList[selectedCurriculum].map((ue) => ({
      label: `${ue.course_unit_name} (${ue.course_unit_code})`,
      value: ue.course_unit_code,
    }));
  }, [selectedCurriculum, UEPerCurriculumList]);

  const teacherOptions = useMemo(() => {
    return teacherList.map((t) => ({
      label: `${t.first_name} ${t.last_name}`,
      value: t.user_code,
    }));
  }, [teacherList]);


  //  2. NEW: Generate Title Options based on Selected Curriculum and its Semesters
  const titleOptions = useMemo(() => {
    if (!selectedCurriculum) return [];

    const options: Option[] = [];

    // Find the selected curriculum details from the store
    for (const prog of factorizedPrograms) {
      const curriculum = prog.curriculums.find(c => c.curriculum_code === selectedCurriculum);

      if (curriculum) {
        // If the curriculum has training sequences (semesters), create a title for each
        if (curriculum.training_sequences && curriculum.training_sequences.length > 0) {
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

  const loadInternshipTypes = useCallback(async () => {
    setLoadingInternshipTypes(true);
    const result = await getInternshipTypeList();
    setLoadingInternshipTypes(false);
    if (result.code === "success" && result.data != null) {
      const raw = (result.data as { body?: IGetInternshipType[] }).body ?? result.data;
      const list = Array.isArray(raw) ? raw : (raw as { data?: IGetInternshipType[] })?.data ?? [];
      setInternshipTypes(list);
    } else if (result.code !== "success") {
      setInternshipTypes([]);
      showToast({
        variant: "error-solid",
        message: "Erreur",
        description: result.error ?? "Impossible de charger les types de stage",
        position: "top-center",
      });
    }
  }, []);

  const selectableInternshipTypes = useMemo(() => {
    const active = internshipTypes.filter((t) => t.is_active === 1);
    return active.length > 0 ? active : internshipTypes;
  }, [internshipTypes]);

  /** Inclut le type actuel du stage s'il n'est pas dans la liste sélectionnable (inactif ou retiré du catalogue). */
  const internshipTypeOptions = useMemo<Option[]>(() => {
    const base = selectableInternshipTypes.map((t) => ({
      label: t.title,
      value: t.internship_type_code,
    }));
    const code = typeof selectedInternshipTypeCode === "string" ? selectedInternshipTypeCode.trim() : "";
    if (!code || base.some((o) => o.value === code)) return base;
    const meta = internshipTypes.find((t) => t.internship_type_code === code);
    const label = meta
      ? `${meta.title}${meta.is_active !== 1 ? " (inactif)" : ""}`
      : `${code} (référence conservée)`;
    return [{ label, value: code }, ...base];
  }, [selectableInternshipTypes, internshipTypes, selectedInternshipTypeCode]);

  // --- Effects ---

  useEffect(() => {
    if (isOpen) {
      void loadInternshipTypes();
    }
  }, [isOpen, loadInternshipTypes]);

  // Initial Store Loading
  useEffect(() => {
    if (internshipData && isOpen) {
      // This line is the "magic" fix - it extracts the sub-objects
      // so you can use 'internship', 'curriculum', and 'ue' directly below.
      const { internship, curriculum, ue, academic_year } = internshipData;

      reset({
        title: internship?.title || "",
        curriculum_code: curriculum?.curriculum_code || "", // Now it finds 'curriculum'
        course_unit_code: ue?.course_unit_code || "",       // Now it finds 'ue'
        evaluator_code: internship?.evaluator_code || "",
        academic_year_code: academic_year?.academic_year_code || "",
        internship_type_code: internship.internship_type_code || "",

        // Formatting dates for the HTML input (YYYY-MM-DD)
        start_date: internship.start_date ? internship.start_date.split('T')[0] : "",
        end_date: internship.end_date ? internship.end_date.split('T')[0] : "",

        objectives: internship?.objectives || "",
        skills_to_acquire: internship?.skills_to_acquire || "",
        is_mandatory: internship?.is_mandatory ?? 1,
        notes: internship?.notes || "",
      });
    }
  }, [internshipData, isOpen, reset]);

  // Fetch UEs when curriculum changes or is initialized
  useEffect(() => {
    if (selectedCurriculum) {
      setIsFetchingUE(true);
      fetchUEsForCurriculum(selectedCurriculum).finally(() => setIsFetchingUE(false));
    }
  }, [selectedCurriculum, fetchUEsForCurriculum]);

  const onSubmit = async (data: IUpdateInternshipPlanning) => {
    if (!internshipData) return;

    const sanitizedData = {
      ...data,
      is_mandatory: Number(data.is_mandatory),
      course_unit_code: data.course_unit_code === "" ? null : data.course_unit_code,
    };

    await onUpdate(sanitizedData, internshipData.internship.internship_code);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 overflow-hidden flex flex-col">
        <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-indigo-600" />
            Modifier la Planification
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6">
          <form id="update-planning-form" onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <fieldset disabled={isSubmitting} className="space-y-8 disabled:opacity-70 transition-opacity">

              {/* 1. Context Section */}
              <section className="space-y-4">
                <h3 className="text-sm font-bold tracking-widest uppercase flex items-center gap-2">
                  Contexte Académique
                </h3>

                <div className="grid grid-cols-1 gap-4">
                  {/* Curriculum Selection */}
                  <div className="space-y-1.5">
                    <Label>Curriculum <span className="text-red-500">*</span></Label>
                    <Controller
                      name="curriculum_code"
                      control={control}
                      rules={{ required: "Requis" }}
                      render={({ field }) => (
                        <Combobox
                          options={curriculumOptions}
                          value={field.value}
                          onChange={(val) => {
                            field.onChange(val);
                            setValue("course_unit_code", "");
                          }}
                          placeholder="Sélectionner un curriculum"
                        />
                      )}
                    />
                    {errors.curriculum_code && (
                      <p className="text-sm font-medium text-destructive">{errors.curriculum_code.message}</p>
                    )}
                  </div>

                  {/* Title / Sequence */}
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
                          options={titleOptions || []}
                          value={field.value}
                          onChange={field.onChange}
                          disabled={!selectedCurriculum}
                          placeholder={selectedCurriculum ? "Sélectionner le titre..." : "Sélectionnez d'abord un curriculum"}
                          emptyMessage="Aucun titre généré."
                        />
                      )}
                    />
                  </div>

                  {/* UE Selection */}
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
                          placeholder="Sélectionner une UE..."
                          emptyMessage={isFetchingUE ? "Chargement..." : "Aucune unité d'enseignement trouvée."}
                        />
                      )}
                    />
                  </div>

                  {/* Evaluator */}
                  <div className="space-y-1.5">
                    <Label className="flex items-center gap-2">
                      Évaluateur <span className="text-red-500">*</span>
                    </Label>
                    <Controller
                      name="evaluator_code"
                      control={control}
                      rules={{ required: "Requis" }}
                      render={({ field }) => (
                        <Combobox
                          options={teacherOptions}
                          value={field.value}
                          onChange={field.onChange}
                          placeholder="Chercher un enseignant..."
                          emptyMessage="Aucun enseignant trouvé."
                        />
                      )}
                    />
                  </div>
                </div>
              </section>

              {/* 2. Timeline & Settings Section */}
              <section className="space-y-4">
                <h3 className="text-sm font-bold tracking-widest uppercase flex items-center gap-2">
                  Détails & Statut
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-1 gap-4 p-4 bg-slate-50 rounded-lg border">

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
                    <Label className="flex items-center gap-2">
                      Type de stage <span className="text-red-500">*</span>
                      {loadingInternshipTypes && (
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-500" aria-hidden />
                      )}
                    </Label>
                    <Controller
                      name="internship_type_code"
                      control={control}
                      rules={{ required: "Veuillez sélectionner un type de stage" }}
                      render={({ field }) => (
                        <Combobox
                          options={internshipTypeOptions}
                          value={field.value}
                          onChange={field.onChange}
                          disabled={loadingInternshipTypes || internshipTypeOptions.length === 0}
                          placeholder={
                            loadingInternshipTypes
                              ? "Chargement des types..."
                              : internshipTypeOptions.length === 0
                                ? "Aucun type disponible"
                                : "Sélectionner un type de stage"
                          }
                          emptyMessage={
                            loadingInternshipTypes
                              ? "Chargement..."
                              : "Aucun type de stage configuré. Créez-en dans Configuration → Stages."
                          }
                        />
                      )}
                    />
                    {errors.internship_type_code && (
                      <p className="text-sm font-medium text-destructive">{errors.internship_type_code.message}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Controller
                      name="start_date"
                      control={control}
                      rules={{ required: "La date de début est requise" }}
                      render={({ field }) => (
                        <div className="flex flex-col gap-1">
                          <Label>
                            Date de Début <span className="text-red-500">*</span>
                          </Label>
                          <DatePicker
                            label=""
                            selected={field.value ? new Date(field.value) : undefined}
                            onChange={(date) => {
                              if (!date) {
                                setValue("start_date", "", { shouldTouch: true, shouldValidate: true });
                                return;
                              }
                              const yyyy = date.getFullYear();
                              const mm = String(date.getMonth() + 1).padStart(2, '0');
                              const dd = String(date.getDate()).padStart(2, '0');
                              const formattedDate = `${yyyy}-${mm}-${dd}`;

                              setValue("start_date", formattedDate, { shouldTouch: true, shouldValidate: true });

                              // Relancer la validation de end_date si elle existe déjà
                              if (watch("end_date")) {
                                trigger("end_date");
                              }
                              clearErrors("start_date");
                            }}
                          />
                          {errors.start_date && (
                            <p className="text-sm text-destructive font-medium">{errors.start_date.message}</p>
                          )}
                        </div>
                      )}
                    />
                    <Controller
                      name="end_date"
                      control={control}
                      rules={{
                        required: "La date de fin est requise",
                        validate: (value) => {
                          const startDate = watch("start_date");
                          if (!startDate || !value) return true;

                          // Comparaison des dates (sans tenir compte des heures)
                          return new Date(value) >= new Date(startDate) ||
                            "La date de fin doit être égale ou supérieure à la date de début";
                        }
                      }}
                      render={({ field }) => (
                        <div className="flex flex-col gap-1">
                          <Label>
                            Date de Fin <span className="text-red-500">*</span>
                          </Label>
                          <DatePicker
                            label=""
                            selected={field.value ? new Date(field.value) : undefined}
                            onChange={(date) => {
                              if (!date) {
                                setValue("end_date", "", { shouldTouch: true, shouldValidate: true });
                                return;
                              }
                              const yyyy = date.getFullYear();
                              const mm = String(date.getMonth() + 1).padStart(2, '0');
                              const dd = String(date.getDate()).padStart(2, '0');
                              setValue("end_date", `${yyyy}-${mm}-${dd}`, { shouldTouch: true, shouldValidate: true });
                              clearErrors("end_date");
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

              {/* 3. Content Section */}
              <section className="space-y-4">
                <h3 className="text-sm font-bold tracking-widest uppercase flex items-center gap-2">
                  Objectifs & Compétences
                </h3>
                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-1.5">
                    <Label>Objectifs Pédagogiques</Label>
                    <Controller
                      name="objectives"
                      control={control}
                      render={({ field }) => <Textarea {...field} placeholder="Décrivez les objectifs..." className="h-24" />}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Compétences à acquérir</Label>
                    <Controller
                      name="skills_to_acquire"
                      control={control}
                      render={({ field }) => <Textarea {...field} placeholder="Liste des compétences..." className="h-24" />}
                    />
                  </div>
                </div>
              </section>

              <section className="space-y-4">
                <h3 className="text-sm font-bold tracking-widest uppercase flex items-center gap-2">
                  Informations Complémentaires
                </h3>
                <Controller
                  name="notes"
                  control={control}
                  render={({ field }) => <Textarea {...field} placeholder="Notes internes..." className="h-20" />}
                />
              </section>
            </fieldset>
          </form>
        </div>

        <DialogFooter className="p-4 border-t bg-slate-50 gap-3">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Annuler
          </Button>
          <Button
            type="submit"
            form="update-planning-form"
            disabled={isSubmitting}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
          >
            {isSubmitting ? "Enregistrement..." : "Sauvegarder les modifications"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}