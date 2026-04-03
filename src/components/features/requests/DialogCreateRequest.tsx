"use client";

import { useEffect } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, Send, Loader2 } from "lucide-react";
import { ISubmitRequestType } from "@/types/requestType";
import { REQUEST_TYPES } from "@/constant";

interface DialogCreateRequestProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: ISubmitRequestType) => Promise<boolean>;
}

interface FormData {
  subject: string;
  type_code: string;
  initial_message: string;
}

const requestTypeOptions = Object.entries(REQUEST_TYPES).map(([key, value]) => ({
  label: value,
  value: key
}));

export function DialogCreateRequest({
  open,
  onOpenChange,
  onSubmit,
}: DialogCreateRequestProps) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    defaultValues: {
      subject: "",
      type_code: "",
      initial_message: "",
    },
  });

  useEffect(() => {
    if (!open) {
      reset();
    }
  }, [open, reset]);

  const onFormSubmit = async (data: FormData) => {
    const payload: ISubmitRequestType = {
      subject: data.subject,
      type_code: data.type_code,
      initial_message: data.initial_message,
      attachments: [],
    };

    const success = await onSubmit(payload);

    if (success) {
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="md:min-w-2xl max-h-[95vh] p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-left text-2xl font-bold text-slate-900">
            Créer une nouvelle requête
          </DialogTitle>
          <DialogDescription className="text-left text-sm text-slate-500 mt-1">
            Remplissez le formulaire ci-dessous pour soumettre votre demande
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onFormSubmit)}>
          <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto space-y-5">
          <div className="space-y-2">
            <Label htmlFor="subject" className="text-sm font-semibold">
              Titre de la requête <span className="text-red-500">*</span>
            </Label>
            <Controller
              name="subject"
              control={control}
              rules={{ required: "Le titre est requis" }}
              render={({ field }) => (
                <Input
                  id="subject"
                  placeholder="Ex: Demande de relevé de notes"
                  {...field}
                  className="h-11"
                  disabled={isSubmitting}
                />
              )}
            />
            {errors.subject && (
              <p className="text-sm text-red-500">{errors.subject.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="type_code" className="text-sm font-semibold">
              Catégorie <span className="text-red-500">*</span>
            </Label>
            <Controller
              name="type_code"
              control={control}
              rules={{ required: "La catégorie est requise" }}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange} disabled={isSubmitting}>
                  <SelectTrigger id="type_code" className="h-11">
                    <SelectValue placeholder="Sélectionnez une catégorie" />
                  </SelectTrigger>
                  <SelectContent>
                    {requestTypeOptions.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.type_code && (
              <p className="text-sm text-red-500">{errors.type_code.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="initial_message" className="text-sm font-semibold">
              Description détaillée <span className="text-red-500">*</span>
            </Label>
            <Controller
              name="initial_message"
              control={control}
              rules={{ required: "La description est requise" }}
              render={({ field }) => (
                <Textarea
                  id="initial_message"
                  placeholder="Décrivez votre demande en détail..."
                  {...field}
                  rows={6}
                  className="resize-none"
                  disabled={isSubmitting}
                />
              )}
            />
            {errors.initial_message && (
              <p className="text-sm text-red-500">
                {errors.initial_message.message}
              </p>
            )}
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Soyez le plus précis possible pour faciliter le traitement de
              votre demande
            </p>
          </div>

          <Alert className="border-blue-200 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-800">
            <AlertCircle className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-sm text-blue-800 dark:text-blue-200">
              Votre requête sera traitée dans les plus brefs délais. Vous
              recevrez une notification dès qu&apos;une réponse sera disponible.
            </AlertDescription>
          </Alert>
          </div>

          <DialogFooter className="border-t bg-slate-50 px-6 py-4 shrink-0 flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
              className="flex-1"
            >
              Annuler
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Envoi en cours...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Envoyer la requête
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

