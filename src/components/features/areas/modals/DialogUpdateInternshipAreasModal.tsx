"use client";

import React, { useEffect, useState } from "react";
import { useForm, Controller, Control, FieldErrors } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Building2,
  Users,
  Phone,
  User,
  Info,
  Map as MapIcon,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Save,
} from "lucide-react";
import { IGetInternshipAreas, IUpdateInternshipAreas } from "@/types/internshipAreaType";
import { cn } from "@/lib/utils";

const STEP_1_FIELDS = [
  "location_name",
  "default_capacity",
  "emails",
  "address",
  "availability",
  "notes",
] as const;

interface DialogUpdateInternshipAreasModalProps {
  isOpen: boolean;
  onClose: () => void;
  site: IGetInternshipAreas | null;
  onUpdate: (data: IUpdateInternshipAreas) => Promise<void>;
  isUpdating?: boolean;
}

const getDefaultValues = (site: IGetInternshipAreas | null): IUpdateInternshipAreas & { primary_person: NonNullable<IUpdateInternshipAreas["primary_person"]> } => {
  if (!site) {
    return {
      location_code: "",
      location_name: "",
      default_capacity: 0,
      emails: "",
      notes: "",
      availability: "",
      address: "",
      primary_person: {
        person_code: "",
        first_name: "",
        last_name: "",
        email: "",
        phone_number: "",
        occupation: "",
        address: "",
      },
    };
  }
  return {
    location_code: site.location.location_code,
    location_name: site.location.location_name,
    default_capacity: site.location.default_capacity,
    emails: site.location.emails,
    notes: site.location.notes ?? "",
    availability: site.location.availability ?? "",
    address: site.location.address,
    primary_person: site.primary_person
      ? {
          person_code: site.primary_person.person_code ?? "",
          first_name: site.primary_person.first_name ?? "",
          last_name: site.primary_person.last_name ?? "",
          email: site.primary_person.email ?? "",
          phone_number: site.primary_person.phone_number ?? "",
          occupation: site.primary_person.occupation ?? "",
          address: site.primary_person.address ?? "",
        }
      : {
          person_code: "",
          first_name: "",
          last_name: "",
          email: "",
          phone_number: "",
          occupation: "",
          address: "",
        },
  };
};

export function DialogUpdateInternshipAreasModal({
  isOpen,
  onClose,
  site,
  onUpdate,
  isUpdating = false,
}: DialogUpdateInternshipAreasModalProps) {
  const [step, setStep] = useState<1 | 2>(1);

  const {
    handleSubmit,
    control,
    reset,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<IUpdateInternshipAreas & { primary_person: NonNullable<IUpdateInternshipAreas["primary_person"]> }>({
    defaultValues: getDefaultValues(site),
    mode: "onChange",
  });

  useEffect(() => {
    if (isOpen && site) {
      reset(getDefaultValues(site));
      setStep(1);
    }
  }, [isOpen, site, reset]);

  const handleNext = async () => {
    const isValid = await trigger([...STEP_1_FIELDS]);
    if (isValid) setStep(2);
  };

  const handlePrev = () => setStep(1);

  const onSubmit = async (data: IUpdateInternshipAreas & { primary_person: NonNullable<IUpdateInternshipAreas["primary_person"]> }) => {
    if (!site) return;
    const updateData: IUpdateInternshipAreas = {
      ...data,
      primary_person: data.primary_person
        ? {
            ...data.primary_person,
            person_code: data.primary_person.person_code || site.primary_person?.person_code || "",
          }
        : undefined,
    };
    await onUpdate(updateData);
  };

  const handleClose = () => {
    if (!isSubmitting && !isUpdating) onClose();
  };

  if (!site) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 overflow-hidden flex flex-col gap-0">
        <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-2xl font-bold text-slate-900">
            Modifier le terrain de stage
          </DialogTitle>
          <StepIndicator current={step} total={2} />
        </DialogHeader>

        <form
          id="update-internship-form"
          onSubmit={handleSubmit(onSubmit)}
          className="flex-1 overflow-y-auto"
        >
          <div className="p-6">
            {step === 1 && <Step1Content control={control} errors={errors} disabled={isSubmitting || isUpdating} />}
            {step === 2 && <Step2Content control={control} errors={errors} disabled={isSubmitting || isUpdating} />}
          </div>

          <DialogFooter className="p-4 border-t bg-slate-50 gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isSubmitting || isUpdating}
            >
              Annuler
            </Button>
            {step === 1 ? (
              <Button type="button" variant="info" onClick={handleNext} className="gap-2">
                Suivant
                <ChevronRight className="h-4 w-4" />
              </Button>
            ) : (
              <>
                <Button type="button" variant="outline-info" onClick={handlePrev} className="gap-2">
                  <ChevronLeft className="h-4 w-4" />
                  Précédent
                </Button>
                <Button
                  type="submit"
                  variant="info"
                  disabled={isSubmitting || isUpdating}
                  className="gap-2"
                >
                  {isSubmitting || isUpdating ? (
                    "Mise à jour en cours..."
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Enregistrer les modifications
                    </>
                  )}
                </Button>
              </>
            )}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function StepIndicator({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex items-center gap-2 mt-3">
      {Array.from({ length: total }, (_, i) => (
        <div
          key={i}
          className={cn(
            "h-1 flex-1 rounded-full transition-colors",
            i + 1 <= current ? "bg-blue-600" : "bg-slate-200"
          )}
        />
      ))}
    </div>
  );
}

type FormType = IUpdateInternshipAreas & { primary_person: NonNullable<IUpdateInternshipAreas["primary_person"]> };

interface StepContentProps {
  control: Control<FormType>;
  errors: FieldErrors<FormType>;
  disabled?: boolean;
}

function Step1Content({ control, errors, disabled }: StepContentProps) {
  return (
    <div className="space-y-6">
      <section className="space-y-4">
        <SectionTitle icon={<Building2 className="w-4 h-4" />}>Information de base</SectionTitle>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="Nom du terrain / Lieu" required error={errors.location_name?.message}>
            <Controller
              name="location_name"
              control={control}
              rules={{ required: "Le nom du terrain est requis" }}
              render={({ field }) => <Input {...field} placeholder="Ex: Clinique Centrale" disabled={disabled} />}
            />
          </FormField>
          <FormField label="Capacité d'accueil" required error={errors.default_capacity?.message}>
            <div className="relative">
              <Users className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Controller
                name="default_capacity"
                control={control}
                rules={{
                  required: "La capacité est requise",
                  min: { value: 1, message: "La capacité doit être supérieure à 0" },
                }}
                render={({ field }) => (
                  <Input
                    type="number"
                    className="pl-9"
                    {...field}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    disabled={disabled}
                  />
                )}
              />
            </div>
          </FormField>
        </div>
      </section>

      <section className="space-y-4">
        <SectionTitle icon={<MapIcon className="w-4 h-4" />}>Localisation & contact</SectionTitle>
        <div className="space-y-4">
          <FormField label="Emails institutionnels" required error={errors.emails?.message}>
            <Controller
              name="emails"
              control={control}
              rules={{ required: "L'email est requis" }}
              render={({ field }) => <Input {...field} placeholder="contact@clinique.example" disabled={disabled} />}
            />
          </FormField>
          <FormField label="Adresse physique complète" required error={errors.address?.message}>
            <Controller
              name="address"
              control={control}
              rules={{ required: "L'adresse est requise" }}
              render={({ field }) => <Input {...field} placeholder="Av. de la Santé, Ville" disabled={disabled} />}
            />
          </FormField>
        </div>
      </section>

      <section className="space-y-4">
        <FormField label="Disponibilité" required error={errors.availability?.message}>
          <Controller
            name="availability"
            control={control}
            rules={{ required: "Requis" }}
            render={({ field }) => (
              <Input {...field} value={field.value ?? ""} placeholder="Ex: S1 2026, ou Septembre à Décembre" className="bg-white" disabled={disabled} />
            )}
          />
        </FormField>
      </section>

      <section className="space-y-2">
        <SectionTitle icon={<Info className="w-4 h-4" />}>Notes</SectionTitle>
        <Controller
          name="notes"
          control={control}
          render={({ field }) => (
            <Textarea {...field} placeholder="Notes ou prérequis spécifiques..." className="h-[120px] resize-none" disabled={disabled} />
          )}
        />
      </section>
    </div>
  );
}

function Step2Content({ control, errors, disabled }: StepContentProps) {
  const primaryErrors = errors.primary_person;

  return (
    <div className="space-y-6">
      <section className="space-y-4">
        <div>
          <SectionTitle icon={<User className="w-4 h-4" />}>
            Contact (Superviseur) principal
          </SectionTitle>
          <p className="text-sm text-muted-foreground mt-1">Tous les champs sont requis</p>
        </div>
        <Controller name="primary_person.person_code" control={control} render={({ field }) => <input type="hidden" {...field} />} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="Prénom" required error={primaryErrors?.first_name?.message}>
            <Controller
              name="primary_person.first_name"
              control={control}
              rules={{ required: "Le prénom est requis" }}
              render={({ field }) => <Input {...field} placeholder="Ex: Marie" disabled={disabled} />}
            />
          </FormField>
          <FormField label="Nom" required error={primaryErrors?.last_name?.message}>
            <Controller
              name="primary_person.last_name"
              control={control}
              rules={{ required: "Le nom est requis" }}
              render={({ field }) => <Input {...field} placeholder="Ex: Dupont" disabled={disabled} />}
            />
          </FormField>
          <FormField label="Poste / Titre" required error={primaryErrors?.occupation?.message}>
            <div className="relative">
              <Briefcase className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Controller
                name="primary_person.occupation"
                control={control}
                rules={{ required: "Le poste est requis" }}
                render={({ field }) => <Input className="pl-9" {...field} placeholder="Ex: Médecin Chef" disabled={disabled} />}
              />
            </div>
          </FormField>
          <FormField label="Téléphone direct" required error={primaryErrors?.phone_number?.message}>
            <div className="relative">
              <Phone className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Controller
                name="primary_person.phone_number"
                control={control}
                rules={{ required: "Le téléphone est requis" }}
                render={({ field }) => <Input className="pl-9" {...field} placeholder="+237..." disabled={disabled} />}
              />
            </div>
          </FormField>
          <FormField label="Email direct" required error={primaryErrors?.email?.message} className="md:col-span-2">
            <Controller
              name="primary_person.email"
              control={control}
              rules={{
                required: "L'email est requis",
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Format d'email invalide" },
              }}
              render={({ field }) => <Input type="email" {...field} placeholder="alice.durand@example.com" disabled={disabled} />}
            />
          </FormField>
          <FormField label="Adresse" required error={primaryErrors?.address?.message} className="md:col-span-2">
            <div className="relative">
              <MapIcon className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <Controller
                name="primary_person.address"
                control={control}
                rules={{ required: "L'adresse est requise" }}
                render={({ field }) => <Input className="pl-9" {...field} placeholder="Quartier Centre" disabled={disabled} />}
              />
            </div>
          </FormField>
        </div>
      </section>
    </div>
  );
}

function SectionTitle({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <h3 className="font-bold tracking-widest text-gray-800 uppercase flex items-center gap-2">
      {icon}
      {children}
    </h3>
  );
}

function FormField({
  label,
  required,
  error,
  className,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      <label className="block">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {error && <p className="text-red-500 text-xs mt-0.5">{error}</p>}
    </div>
  );
}
