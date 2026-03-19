"use client";

import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Save } from "lucide-react";
import { IAddContactPayload } from "@/types/internshipAreaType";
import { RelationshipLabels, RelationshipType } from "@/constant";
import { cn } from "@/lib/utils";

interface DialogAddContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  locationCode: string;
  locationName: string;
  onSave: (locationCode: string, data: IAddContactPayload) => Promise<boolean>;
}

export function DialogAddContactModal({
  isOpen,
  onClose,
  locationCode,
  locationName,
  onSave,
}: DialogAddContactModalProps) {
  const {
    handleSubmit,
    control,
    reset,
    formState: { isSubmitting, errors },
  } = useForm<IAddContactPayload>({
    defaultValues: {
      relationship_type_code: "EMERGENCY_CONTACT",
      person: {
        first_name: "",
        last_name: "",
        email: "",
        phone_number: "",
        address: "",
        occupation: "",
      },
    },
    mode: "onChange",
  });

  useEffect(() => {
    if (isOpen) reset();
  }, [isOpen, reset]);

  const onSubmit = async (data: IAddContactPayload) => {
    const success = await onSave(locationCode, data);
    if (success) {
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 overflow-hidden flex flex-col gap-0">
        <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-2xl font-bold text-slate-900">
            Ajouter un contact
          </DialogTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Nouveau contact pour : <span className="font-semibold text-indigo-600">{locationName}</span>
          </p>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6">
          <form id="add-contact-form" onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <section className="space-y-4">
              <FormField label="Type de relation" required error={errors.relationship_type_code?.message}>
                <Controller
                  name="relationship_type_code"
                  control={control}
                  rules={{ required: "Le type de relation est requis" }}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger className="w-full capitalize">
                        <SelectValue placeholder="Choisir le type..." />
                      </SelectTrigger>
                      <SelectContent>
                        {RelationshipType &&
                          Object.values(RelationshipType).map((type) => (
                            <SelectItem key={type} value={type}>
                              {RelationshipLabels[type]}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </FormField>
            </section>

            <section className="space-y-4">
              <h3 className="font-bold tracking-widest text-gray-800 uppercase">
                Informations personnelles
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField label="Prénom" required error={errors.person?.first_name?.message}>
                  <Controller
                    name="person.first_name"
                    control={control}
                    rules={{ required: "Le prénom est requis" }}
                    render={({ field }) => <Input {...field} placeholder="Ex: Marie" />}
                  />
                </FormField>
                <FormField label="Nom" required error={errors.person?.last_name?.message}>
                  <Controller
                    name="person.last_name"
                    control={control}
                    rules={{ required: "Le nom est requis" }}
                    render={({ field }) => <Input {...field} placeholder="Ex: Dupont" />}
                  />
                </FormField>
                <FormField label="Email" error={errors.person?.email?.message}>
                  <Controller
                    name="person.email"
                    control={control}
                    render={({ field }) => <Input type="email" {...field} placeholder="martin.kone@example.com" />}
                  />
                </FormField>
                <FormField label="Téléphone" error={errors.person?.phone_number?.message}>
                  <Controller
                    name="person.phone_number"
                    control={control}
                    render={({ field }) => <Input {...field} placeholder="+237..." />}
                  />
                </FormField>
                <FormField label="Occupation / Poste" error={errors.person?.occupation?.message} className="md:col-span-2">
                  <Controller
                    name="person.occupation"
                    control={control}
                    render={({ field }) => <Input {...field} placeholder="Ex: Responsable des stages" />}
                  />
                </FormField>
                <FormField label="Adresse" error={errors.person?.address?.message} className="md:col-span-2">
                  <Controller
                    name="person.address"
                    control={control}
                    render={({ field }) => <Input {...field} placeholder="Quartier Nord" />}
                  />
                </FormField>
              </div>
            </section>
          </form>
        </div>

        <DialogFooter className="p-4 border-t bg-slate-50 gap-3">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Annuler
          </Button>
          <Button
            type="submit"
            form="add-contact-form"
            variant="info"
            disabled={isSubmitting}
            className="gap-2"
          >
            {isSubmitting ? (
              "Enregistrement..."
            ) : (
              <>
                <Save className="h-4 w-4" />
                Enregistrer le contact
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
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
