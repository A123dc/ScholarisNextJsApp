"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { IHireExistingStaff } from "@/types/userType";
import { DatePicker } from "@/components/DatePicker";
import { Eye, EyeOff, Save } from "lucide-react";

const PASSWORD_MIN_LENGTH = 8;

/** Même règle que la réinitialisation de mot de passe (format e-mail standard). */
const EMAIL_PATTERN = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

interface DialogCreateMinimalistUserProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (user: IHireExistingStaff) => Promise<boolean>;
}

export function DialogCreateMinimalistUser({
  open,
  onOpenChange,
  onSave,
}: DialogCreateMinimalistUserProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isStepValidating, setIsStepValidating] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    trigger,
    formState: { errors },
    reset,
    control,
  } = useForm<IHireExistingStaff>({
    // On garde les règles/valeurs même si un champ n'est pas rendu (changement d'étape),
    // pour éviter que la validation ne "saute" des champs obligatoires.
    shouldUnregister: false,
  });

  const onSubmit = async (data: IHireExistingStaff) => {
    setIsSubmitting(true);
    try {
      const success = await onSave(data);

      if (success) {
        reset();
        setCurrentStep(1);
        onOpenChange(false);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const onInvalid = (formErrors: typeof errors) => {
    // Si l'utilisateur est sur l'étape 2, mais qu'il manque des champs obligatoires
    // de l'étape 1, on le renvoie à l'étape 1 pour afficher les erreurs.
    if (currentStep === 2) {
      const hasStep1Errors =
        !!formErrors.first_name ||
        !!formErrors.last_name ||
        !!formErrors.gender ||
        !!formErrors.email ||
        !!formErrors.phone_number;

      if (hasStep1Errors) {
        setCurrentStep(1);
      }
    }
  };

  const handleNext = async () => {
    setIsStepValidating(true);
    try {
      const valid = await trigger(
        ["first_name", "last_name", "gender", "email", "phone_number"],
        { shouldFocus: true }
      );

      if (valid) {
        setCurrentStep(2);
      }
    } finally {
      setIsStepValidating(false);
    }
  };

  const handleCancel = () => {
    reset();
    setCurrentStep(1);
    onOpenChange(false);
  };

  const renderStepContent = () => {
    if (currentStep === 1) {
      return (
        <div key="step-1" className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <div className="space-y-2">
            <Label>
              Prénom <span className="text-red-500">*</span>
            </Label>
            <Input
              {...register("first_name", { required: true })}
              autoComplete="off"
              placeholder="Jean"
              disabled={isSubmitting}
            />
            {errors.first_name && (
              <p className="text-xs text-red-500">Prénom requis</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>
              Nom <span className="text-red-500">*</span>
            </Label>
            <Input
              {...register("last_name", { required: true })}
              autoComplete="off"
              placeholder="Dupont"
              disabled={isSubmitting}
            />
            {errors.last_name && (
              <p className="text-xs text-red-500">Nom requis</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>
              Genre <span className="text-red-500">*</span>
            </Label>
            <Controller
              control={control}
              name="gender"
              rules={{ required: "Genre requis" }}
              render={({ field }) => (
                <Select
                  value={field.value || undefined}
                  onValueChange={(value) =>
                    field.onChange(value as IHireExistingStaff["gender"])
                  }
                  disabled={isSubmitting}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Sélectionner" />
                  </SelectTrigger>
                  <SelectContent className="w-full">
                    <SelectItem value="MALE">Masculin</SelectItem>
                    <SelectItem value="FEMALE">Féminin</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
            {errors.gender && (
              <p className="text-xs text-red-500">Genre requis</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>
              Email <span className="text-red-500">*</span>
            </Label>
            <Input
              type="email"
              {...register("email", {
                required: "Email requis",
                setValueAs: (v) =>
                  typeof v === "string" ? v.trim() : v,
                pattern: {
                  value: EMAIL_PATTERN,
                  message:
                    "Format d'email invalide (ex. prenom.nom@institution.fr)",
                },
              })}
              autoComplete="off"
              placeholder="user@efspa.edu"
              disabled={isSubmitting}
            />
            {errors.email && (
              <p className="text-xs text-red-500">
                {(errors.email.message as string) || "Email requis"}
              </p>
            )}
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label>
              Téléphone <span className="text-red-500">*</span>
            </Label>
            <Input
              {...register("phone_number", {
                required: "Le numéro de téléphone est requis",
                pattern: {
                  // Regex: Starts with +237, then exactly 9 digits (ignoring or allowing spaces)
                 value: /^\+237(\s?\d{3}){3}$/,
                 message: "Format invalide. Exemple: +237 677 988 469"
                }
              })}
              autoComplete="off"
              placeholder="+237 677 988 469"
              disabled={isSubmitting}
            />
            {errors.phone_number && (
              <p className="text-xs text-red-500">
                {errors.phone_number.message as string}
              </p>
            )}
          </div>
        </div>
      );
    }

    // Étape 2 : informations professionnelles et sécurité
    return (
      <div key="step-2" className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        <div className="space-y-2 sm:col-span-2">
          <Label>
            Titre du poste <span className="text-red-500">*</span>
          </Label>
          <Input
            {...register("job_title", { required: true })}
            autoComplete="new-password"
            placeholder="Administrateur système"
            disabled={isSubmitting}
          />
          {errors.job_title && (
            <p className="text-xs text-red-500">Titre requis</p>
          )}
        </div>

        <div className="space-y-2">
          <Label>
            Date d&apos;embauche <span className="text-red-500">*</span>
          </Label>
          <Controller
            control={control}
            name="hiring_date"
            rules={{ required: "Date d'embauche requise" }}
            render={({ field }) => (
              <DatePicker
                label=""
                disabled={isSubmitting}
                selected={field.value ? new Date(field.value) : undefined}
                onChange={(date) => {
                  if (date) {
                    const year = date.getFullYear();
                    const month = String(date.getMonth() + 1).padStart(2, "0");
                    const day = String(date.getDate()).padStart(2, "0");
                    field.onChange(`${year}-${month}-${day}`);
                  } else {
                    field.onChange(undefined);
                  }
                }}
              />
            )}
          />
          {errors.hiring_date && (
            <p className="text-xs text-red-500">
              {errors.hiring_date.message as string}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label>
            Salaire mensuel (FCFA) <span className="text-red-500">*</span>
          </Label>
          <Input
            type="number"
            {...register("salary", { required: true, valueAsNumber: true })}
            placeholder="150000"
            disabled={isSubmitting}
          />
          {errors.salary && (
            <p className="text-xs text-red-500">Salaire requis</p>
          )}
        </div>

        <div className="space-y-2 sm:col-span-2">
          <div className="space-y-1">
            <Label>
              Mot de passe <span className="text-red-500">*</span>
            </Label>
            <p className="text-xs text-muted-foreground">
              Au moins {PASSWORD_MIN_LENGTH} caractères sont requis.
            </p>
          </div>
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              {...register("password_plaintext", {
                required: "Le mot de passe est requis",
                minLength: {
                  value: PASSWORD_MIN_LENGTH,
                  message: `Le mot de passe doit contenir au moins ${PASSWORD_MIN_LENGTH} caractères`,
                },
              })}
              placeholder={`Minimum ${PASSWORD_MIN_LENGTH} caractères`}
              disabled={isSubmitting}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500 hover:text-slate-700"
              aria-label={
                showPassword
                  ? "Masquer le mot de passe"
                  : "Afficher le mot de passe"
              }
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password_plaintext && (
            <p className="text-xs text-red-500">
              {errors.password_plaintext.message as string}
            </p>
          )}
        </div>
      </div>
    );
  };

  return (
    <Dialog open={open} onOpenChange={handleCancel}>
      <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-left text-2xl font-bold text-slate-900">
            Créer un utilisateur (minimal)
          </DialogTitle>
          <DialogDescription className="text-left text-sm text-slate-500 mt-1">
            Renseignez uniquement les informations obligatoires pour créer l&apos;utilisateur.
          </DialogDescription>
        </DialogHeader>

        <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto">
          <form
            onSubmit={handleSubmit(onSubmit, onInvalid)}
            className="space-y-4"
            autoComplete="off"
          >
            {renderStepContent()}
          </form>
        </div>

        <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
          <div className="flex items-center space-x-3 justify-end">
            <div className="text-xs sm:text-sm text-slate-600">
              Étape {currentStep}/2
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                disabled={isSubmitting}
                className="hidden sm:inline-flex"
              >
                Annuler
              </Button>

              {currentStep > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSubmitting}
                  onClick={() => setCurrentStep((step) => Math.max(1, step - 1))}
                >
                  Précédent
                </Button>
              )}

              {currentStep < 2 ? (
                <Button
                  type="button"
                  variant="info"
                  disabled={isSubmitting || isStepValidating}
                  onClick={handleNext}
                >
                  Suivant
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={handleSubmit(onSubmit, onInvalid)}
                  disabled={isSubmitting}
                  variant="info"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {isSubmitting ? "Création..." : "Créer"}
                </Button>
              )}
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
            disabled={isSubmitting}
            className="w-full sm:hidden"
          >
            Annuler
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

