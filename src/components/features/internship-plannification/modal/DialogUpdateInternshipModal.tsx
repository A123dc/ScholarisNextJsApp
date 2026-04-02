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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Combobox, Option } from "@/components/ui/Combobox";
import { DatePicker } from "@/components/DatePicker";
import {
  Briefcase, Loader2, Lock, Save,
} from "lucide-react";
import { IUpdateInternshipPlanning, PlannificationItem } from "@/types/plannificationInternshipAreasTypes";
import { useFactorizedProgramStore } from "@/store/programStore";
import { useTeacherStore } from "@/store/useTeacherStore";
import { showToast } from "@/components/ui/showToast";
import { getInternshipTypeList } from "@/actions/internshipAction";
import type { IGetInternshipType } from "@/types/internshipAreaType";
import { INTERNSHIP_STATUS_LABELS } from "@/lib/utils";
import { InternshipStatusCode } from "@/constant";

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
    fetchPrograms,
    UEPerCurriculumList,
    fetchUEsForCurriculum
  } = useFactorizedProgramStore();
  const { teacherList, fetchTeacher } = useTeacherStore();
  const [isFetchingUE, setIsFetchingUE] = useState(false);
  const [internshipTypes, setInternshipTypes] = useState<IGetInternshipType[]>([]);
  const [loadingInternshipTypes, setLoadingInternshipTypes] = useState(false);
  const [currentStep, setCurrentStep] = useState<1 | 2>(1);
  const [stepAttempted, setStepAttempted] = useState<{ 1: boolean; 2: boolean }>({
    1: false,
    2: false,
  });

  const {
    handleSubmit,
    control,
    reset,
    setValue,
    getValues,
    trigger,
    clearErrors,
    formState: { errors, isSubmitting, touchedFields, submitCount },
  } = useForm<IUpdateInternshipPlanning>({
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues: {
      title: "",
      academic_year_code: "",
      curriculum_code: "",
      course_unit_code: null,
      internship_type_code: "",
      evaluator_code: "",
      start_date: "",
      end_date: "",
      objectives: "",
      skills_to_acquire: "",
      is_mandatory: 1,
      notes: "",
      max_grade: 20,
    },
  });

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

  const internshipTypeOptions = useMemo<Option[]>(() => {
    const base = selectableInternshipTypes.map((t) => ({
      label: t.title,
      value: t.internship_type_code,
    }));

    // Use the value directly from the data if the form hasn't been touched yet
    const code = selectedInternshipTypeCode || internshipData?.internship.internship_type_code || "";

    if (!code || base.some((o) => o.value === code)) return base;

    const meta = internshipTypes.find((t) => t.internship_type_code === code);
    const label = meta
      ? `${meta.title}${meta.is_active !== 1 ? " (inactif)" : ""}`
      : `${code}`; // This prevents the field from looking empty while loading

    return [{ label, value: code }, ...base];
  }, [selectableInternshipTypes, internshipTypes, selectedInternshipTypeCode, internshipData]);

  // --- Effects ---

  useEffect(() => {
    if (isOpen && internshipData) {
      setCurrentStep(1);
      setStepAttempted({ 1: false, 2: false });
      void loadInternshipTypes();
      if (factorizedPrograms.length === 0) fetchPrograms();
      if (teacherList.length === 0) fetchTeacher();

      const { internship, curriculum, ue, academic_year } = internshipData;

      reset({
        title: internship?.title || "",
        curriculum_code: curriculum?.curriculum_code || "",
        course_unit_code: ue?.course_unit_code || "",
        evaluator_code: internship?.evaluator_code || "",
        academic_year_code: academic_year?.academic_year_code || "",
        internship_type_code: internship.internship_type_code || "",
        start_date: internship.start_date ? internship.start_date.split('T')[0] : "",
        end_date: internship.end_date ? internship.end_date.split('T')[0] : "",
        objectives: internship?.objectives || "",
        skills_to_acquire: internship?.skills_to_acquire || "",
        is_mandatory: internship?.is_mandatory ?? 1,
        notes: internship?.notes || "",
        max_grade: internship?.max_grade ?? 20,

      });
    }
  }, [
    isOpen,
    internshipData,
    reset,
    loadInternshipTypes,
    factorizedPrograms.length,
    fetchPrograms,
    teacherList.length,
    fetchTeacher,
  ]);

  // Fetch UEs when curriculum changes or is initialized
  useEffect(() => {
    if (selectedCurriculum) {
      setIsFetchingUE(true);
      fetchUEsForCurriculum(selectedCurriculum).finally(() => setIsFetchingUE(false));
    }
  }, [selectedCurriculum, fetchUEsForCurriculum]);

  // useEffect(() => {
  //   if (!isOpen || loadingInternshipTypes || !internshipData) return;
  //   const codes = internshipTypeOptions.map((t) => t.value);
  //   if (codes.length === 0) {
  //     setValue("internship_type_code", "");
  //     return;
  //   }
  //   const current = getValues("internship_type_code");
  //   if (!current || !codes.includes(current)) {
  //     setValue("internship_type_code", codes[0], { shouldValidate: false });
  //   }
  // }, [isOpen, loadingInternshipTypes, internshipTypeOptions, setValue, getValues, internshipData]);

  const onSubmit = async (data: IUpdateInternshipPlanning) => {
    if (!internshipData) return;

    const sanitizedData = {
      ...data,
      max_grade: Number(data.max_grade),
      is_mandatory: Number(data.is_mandatory),
      course_unit_code: data.course_unit_code === "" ? null : data.course_unit_code,
    };
    console.log("Payload de mise à jour:", sanitizedData)
    await onUpdate(sanitizedData, internshipData.internship.internship_code);
  };

  const startDate = useWatch({ control, name: "start_date" });

  const shouldShowError = (fieldName: keyof IUpdateInternshipPlanning) => {
    const touched = Boolean(touchedFields?.[fieldName]);
    const attempted = stepAttempted[currentStep] || submitCount > 0;
    return touched || attempted;
  };

  const handleNextStep = async () => {
    const step1Fields: string[] = [
      "curriculum_code",
      "title",
      "academic_year_code",
      "evaluator_code",
      "max_grade",
    ];

    setStepAttempted((prev) => ({ ...prev, 1: true }));
    const isValid = await trigger(step1Fields);
    if (!isValid) return;
    setCurrentStep(2);
  };

  const handlePreviousStep = () => setCurrentStep(1);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 overflow-hidden flex flex-col">
        <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-indigo-600" />
            Modifier un stage
          </DialogTitle>
          <div className="mt-2 flex items-center justify-between">
            <p className="text-sm text-slate-600">
              Étape <span className="font-semibold">{currentStep}</span> sur <span className="font-semibold">2</span>
            </p>
            <div className="flex items-center gap-2">
              <div className={`h-2.5 w-10 rounded-full ${currentStep === 1 ? "bg-indigo-600" : "bg-slate-300"}`} />
              <div className={`h-2.5 w-10 rounded-full ${currentStep === 2 ? "bg-indigo-600" : "bg-slate-300"}`} />
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-2 md:px-4 lg:px-6">
          <form
            id="update-planning-form"
            onSubmit={(e) => {
              e.preventDefault();
              if (currentStep === 1) {
                void handleNextStep();
                return;
              }
              void handleSubmit(onSubmit)();
            }}
            className="space-y-6"
          >
            <fieldset disabled={isSubmitting} className="space-y-8 disabled:opacity-70 transition-opacity">
              {currentStep === 1 && (
                <section className="space-y-4">
                  <h3 className="text-sm font-bold tracking-widest uppercase flex items-center gap-2">
                    Contexte Académique
                  </h3>

                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-1.5">
                      <Label>
                        Curriculum <span className="text-red-500">*</span>
                      </Label>
                      <Controller
                        name="curriculum_code"
                        control={control}
                        rules={{ required: "Veuillez sélectionner un curriculum" }}
                        render={({ field }) => (
                          <Combobox
                            options={curriculumOptions}
                            value={field.value}
                            onChange={(val) => {
                              field.onChange(val);
                              clearErrors("curriculum_code");
                            }}
                            placeholder="Sélectionner un curriculum"
                          />
                        )}
                      />
                      {errors.curriculum_code && shouldShowError("curriculum_code") && (
                        <p className="text-sm font-medium text-destructive">{errors.curriculum_code.message}</p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label className="flex items-center gap-2">
                        Titre du stage <span className="text-red-500">*</span>
                      </Label>
                      <Controller
                        name="title"
                        control={control}
                        rules={{ required: "Le titre est requis" }}
                        render={({ field }) => (
                          <Input
                            id="title"
                            value={field.value}
                            onChange={(e) => field.onChange(e.target.value)}
                            placeholder="Renseignez le titre du stage..."
                            disabled={isSubmitting}
                            className={errors.title ? "border-red-500" : ""}
                          />
                        )}
                      />
                      {errors.title && shouldShowError("title") && (
                        <p className="text-sm font-medium text-destructive">{errors.title.message}</p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label className="flex items-center gap-2">
                        Note maximale <span className="text-red-500">*</span>
                      </Label>
                      <Controller
                        name="max_grade"
                        control={control}
                        rules={{ required: "La note maximale est requise" }}
                        render={({ field }) => (
                          <Input
                            id="max_grade"
                            value={field.value}
                            onChange={(e) => field.onChange(e.target.value)}
                            placeholder="Renseignez la note maximale..."
                            disabled={isSubmitting}
                            className={errors.max_grade ? "border-red-500" : ""}
                          />
                        )}
                      />
                      {errors.max_grade && shouldShowError("max_grade") && (
                        <p className="text-sm font-medium text-destructive">{String(errors.max_grade.message ?? "")}</p>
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
                            onChange={(val) => {
                              field.onChange(val);
                              clearErrors("evaluator_code");
                            }}
                            placeholder="Chercher un enseignant..."
                            emptyMessage="Aucun enseignant trouvé."
                          />
                        )}
                      />
                      {errors.evaluator_code && shouldShowError("evaluator_code") && (
                        <p className="text-sm font-medium text-destructive">{errors.evaluator_code.message}</p>
                      )}
                    </div>
                  </div>
                </section>
              )}

              {currentStep === 2 && (
                <>
                  <section className="space-y-4">
                    <h3 className="text-sm font-semibold tracking-widest uppercase flex items-center gap-2">
                      Détails & Statut
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-1 gap-4 bg-slate-50 p-4 rounded-lg border">
                      <Controller
                        name="is_mandatory"
                        control={control}
                        render={({ field }) => (
                          <Combobox
                            options={[
                              { label: "Planifié", value: "1" }, 
                              { label: "Terminé", value: "0" }   
                            ]}
                            value={field.value?.toString()}
                            onChange={(val) => field.onChange(Number(val))}
                          />
                        )}
                      />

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
                              onChange={(val) => {
                                field.onChange(val);
                                clearErrors("internship_type_code");
                              }}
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
                        {errors.internship_type_code && shouldShowError("internship_type_code") && (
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
                                  setValue("start_date", `${yyyy}-${mm}-${dd}`, { shouldTouch: true, shouldValidate: true });
                                  clearErrors("start_date");
                                }}
                              />
                              {errors.start_date && shouldShowError("start_date") && (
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
                              if (!startDate || !value) return true;
                              return new Date(value) >= new Date(startDate) || "La date de fin doit être égale ou supérieure à la date de début";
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
                              {errors.end_date && shouldShowError("end_date") && (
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
                </>
              )}
            </fieldset>
          </form>
        </div>

        <DialogFooter className="p-4 border-t bg-slate-50 gap-3">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>Annuler</Button>
          <div className="flex items-center gap-3">
            {currentStep === 2 && (
              <Button type="button" variant="outline" onClick={handlePreviousStep} disabled={isSubmitting}>
                Précédent
              </Button>
            )}

            {currentStep === 1 ? (
              <Button
                type="button"
                onClick={handleNextStep}
                disabled={isSubmitting}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
              >
                Suivant
              </Button>
            ) : (
              <Button
                type="button"
                disabled={isSubmitting}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
                onClick={() => {
                  setStepAttempted((prev) => ({ ...prev, 2: true }));
                  void handleSubmit(onSubmit)();
                }}
              >
                <Save className="w-4 h-4 mr-2" />
                {isSubmitting ? "Mise à jour..." : "Mettre à jour le stage"}
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}