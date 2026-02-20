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
import { Textarea } from "@/components/ui/textarea";
import { Combobox, Option } from "@/components/ui/Combobox";
import { DatePicker } from "@/components/DatePicker";
import {
  Briefcase, GraduationCap, ClipboardList, UserCheck,
  BookOpen, Loader2, Target, Award, FileText, Calendar, Edit3
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { IUpdateInternshipPlanning, PlannificationItem } from "@/types/plannificationInternshipAreasTypes";
import { useFactorizedProgramStore } from "@/store/programStore";
import { useTeacherStore } from "@/store/useTeacherStore";
import { InternshipTypeOptions } from "@/constant";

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

  const {
    handleSubmit,
    control,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<IUpdateInternshipPlanning>();

  const selectedCurriculum = useWatch({ control, name: "curriculum_code" });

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

  // --- Effects ---

  // Initial Store Loading
  useEffect(() => {
    if (internshipData && isOpen) {
      // This line is the "magic" fix - it extracts the sub-objects
      // so you can use 'internship', 'curriculum', and 'ue' directly below.
      const { internship, curriculum, ue, academic_year } = internshipData;

      reset({
        title: internship.title,
        curriculum_code: curriculum.curriculum_code, // Now it finds 'curriculum'
        course_unit_code: ue.course_unit_code,       // Now it finds 'ue'
        evaluator_code: internship.evaluator_code || "",
        academic_year_code: academic_year.academic_year_code,
        internship_type_code: internship.internship_type_code,

        // Formatting dates for the HTML input (YYYY-MM-DD)
        start_date: internship.start_date ? internship.start_date.split('T')[0] : "",
        end_date: internship.end_date ? internship.end_date.split('T')[0] : "",

        objectives: internship.objectives,
        skills_to_acquire: internship.skills_to_acquire,
        is_mandatory: internship.is_mandatory,
        notes: internship.notes,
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
    // Use internshipData.internship because the ID is inside that sub-object
    await onUpdate(data, internshipData.internship.internship_code);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 overflow-hidden flex flex-col">
        <DialogHeader className="p-6 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-2xl font-bold text-slate-900">
            Modifier la Planification
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6">
          <form id="update-planning-form" onSubmit={handleSubmit(onSubmit)} className="space-y-8">

            {/* 1. Context Section */}
            <section className="space-y-4">
              <h3 className="text-xs font-bold tracking-widest uppercase flex items-center gap-2">
                <GraduationCap className="w-4 h-4" /> Contexte Académique
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                <div className="space-y-1.5 md:col-span-1">
                  <Label>Titre du Stage *</Label>
                  <Controller
                    name="title"
                    control={control}
                    rules={{ required: "Requis" }}
                    render={({ field }) => <Input {...field} />}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Curriculum *</Label>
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
                          setValue("course_unit_code", ""); // Reset UE on curriculum change
                        }}
                        placeholder="Sélectionner..."
                      />
                    )}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="flex items-center gap-2">
                    Unité d'Enseignement {isFetchingUE && <Loader2 className="w-3 h-3 animate-spin" />}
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
                      />
                    )}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Évaluateur / Enseignant *</Label>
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
                      />
                    )}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Type de Stage *</Label>
                  <Controller
                    name="internship_type_code"
                    control={control}
                    render={({ field }) => (
                      <Combobox
                        options={InternshipTypeOptions}
                        value={field.value}
                        onChange={field.onChange}
                      />
                    )}
                  />
                </div>
              </div>
            </section>

            {/* 2. Timeline Section */}
            <section className="space-y-4">
              <h3 className="text-xs font-bold tracking-widest uppercase flex items-center gap-2">
                <Calendar className="w-4 h-4" /> Dates et Paramètres
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-1 gap-4 p-4 bg-slate-50 rounded-lg border">
                <Controller
                  name="start_date"
                  control={control}
                  render={({ field }) => (
                    <DatePicker
                      label="Date de Début"
                      selected={field.value ? new Date(field.value) : undefined}
                      onChange={(date) => field.onChange(date?.toISOString().split('T')[0])}
                    />
                  )}
                />
                <Controller
                  name="end_date"
                  control={control}
                  render={({ field }) => (
                    <DatePicker
                      label="Date de Fin"
                      selected={field.value ? new Date(field.value) : undefined}
                      onChange={(date) => field.onChange(date?.toISOString().split('T')[0])}
                    />
                  )}
                />
                <div className="space-y-1.5">
                  <Label>Obligatoire ?</Label>
                  <Controller
                    name="is_mandatory"
                    control={control}
                    render={({ field }) => (
                      <Select
                        onValueChange={(value) => field.onChange(Number(value))}
                        value={field.value?.toString()} // ensure value is string for Select
                        disabled={isSubmitting}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Sélectionner" />
                        </SelectTrigger>
                        <SelectContent className="w-full">
                          <SelectItem value="1">Oui</SelectItem>
                          <SelectItem value="0">Non</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>

              </div>
            </section>

            {/* 3. Content Section */}
            <section className="space-y-4">
              <h3 className="text-xs font-bold tracking-widest uppercase flex items-center gap-2">
                <Target className="w-4 h-4" /> Objectifs & Compétences
              </h3>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Objectifs Pédagogiques</Label>
                  <Controller
                    name="objectives"
                    control={control}
                    render={({ field }) => <Textarea {...field} rows={3} />}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Compétences à acquérir</Label>
                  <Controller
                    name="skills_to_acquire"
                    control={control}
                    render={({ field }) => <Textarea {...field} rows={3} />}
                  />
                </div>
              </div>
            </section>

            <section className="space-y-4">
              <h3 className="text-sm font-bold tracking-wides uppercase flex items-center gap-2">
                <FileText className="w-4 h-4" /> Informations Complémentaires
              </h3>
              <Controller
                name="notes"
                control={control}
                render={({ field }) => <Textarea {...field} rows={3} />}
              />
            </section>
          </form>
        </div>

        <DialogFooter className="p-6 border-t bg-slate-50 gap-3">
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