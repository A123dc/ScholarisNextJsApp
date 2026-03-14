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
import { Save } from "lucide-react";
import { IUpdatePrimaryPersonRequest, IPersonPatch } from "@/types/internshipAreaType";
import { cn } from "@/lib/utils";

interface DialogChangePrimaryPersonModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: IUpdatePrimaryPersonRequest) => Promise<boolean>;
  currentPerson?: IPersonPatch | null;
}

export function DialogChangeNewPrimaryPersonModal({
  isOpen,
  onClose,
  onSave,
  currentPerson,
}: DialogChangePrimaryPersonModalProps) {
  const {
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<IUpdatePrimaryPersonRequest>({
    defaultValues: {
      person: {
        first_name: "",
        last_name: "",
        email: "",
        phone_number: "",
        occupation: "",
        address: "",
      },
    },
    mode: "onChange",
  });

  useEffect(() => {
    if (isOpen) {
      if (currentPerson) {
        reset({ person: currentPerson });
      } else {
        reset({
          person: {
            first_name: "",
            last_name: "",
            email: "",
            phone_number: "",
            occupation: "",
            address: "",
          },
        });
      }
    }
  }, [isOpen, reset, currentPerson]);

  const onSubmit = async (data: IUpdatePrimaryPersonRequest) => {
    const isSuccess = await onSave(data);
    if (isSuccess) {
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 overflow-hidden flex flex-col">
        <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10 gap-0">
          <DialogTitle className="text-2xl font-bold text-slate-900">
            Changer le Contact Principal (Superviseur)
          </DialogTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Modifier les coordonnées de la personne ressource principale.
          </p>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-6">
          <form id="change-person-form" onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <section className="space-y-4">
              <h3 className="font-bold tracking-widest text-gray-800 uppercase">
                Identité et fonction
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField label="Prénom" required error={errors.person?.first_name?.message}>
                  <Controller
                    name="person.first_name"
                    control={control}
                    rules={{ required: "Le prénom est requis" }}
                    render={({ field }) => <Input {...field} placeholder="Ex: Pierre" />}
                  />
                </FormField>
                <FormField label="Nom" required error={errors.person?.last_name?.message}>
                  <Controller
                    name="person.last_name"
                    control={control}
                    rules={{ required: "Le nom est requis" }}
                    render={({ field }) => <Input {...field} placeholder="Ex: Ngassa" />}
                  />
                </FormField>
                <FormField label="Poste occupé" required error={errors.person?.occupation?.message} className="md:col-span-2">
                  <Controller
                    name="person.occupation"
                    control={control}
                    rules={{ required: "Le poste est requis" }}
                    render={({ field }) => <Input {...field} placeholder="Ex: Chef de service" />}
                  />
                </FormField>
              </div>
            </section>

            <section className="space-y-4">
              <h3 className="font-bold tracking-widest text-gray-800 uppercase">
                Coordonnées de contact
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField label="Email professionnel" required error={errors.person?.email?.message}>
                  <Controller
                    name="person.email"
                    control={control}
                    rules={{
                      required: "L'email est requis",
                      pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Format d'email invalide" },
                    }}
                    render={({ field }) => (
                      <Input type="email" {...field} placeholder="pierre.ngassa@example.com" />
                    )}
                  />
                </FormField>
                <FormField label="Téléphone" error={errors.person?.phone_number?.message}>
                  <Controller
                    name="person.phone_number"
                    control={control}
                    render={({ field }) => <Input {...field} placeholder="+237..." />}
                  />
                </FormField>
                <FormField label="Adresse locale" error={errors.person?.address?.message} className="md:col-span-2">
                  <Controller
                    name="person.address"
                    control={control}
                    render={({ field }) => <Input {...field} placeholder="Quartier Sud" />}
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
            form="change-person-form"
            variant="info"
            disabled={isSubmitting}
            className="gap-2"
          >
            {isSubmitting ? (
              "Mise à jour..."
            ) : (
              <>
                <Save className="h-4 w-4" />
                Mettre à jour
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
