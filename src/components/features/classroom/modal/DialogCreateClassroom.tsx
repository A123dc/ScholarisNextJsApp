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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ICreateClassroom } from "@/types/classroomType";
import { Save } from "lucide-react";
import { RESSOURCE_TYPES_LIST } from "@/constant";


interface DialogCreateClassroomProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: ICreateClassroom) => Promise<boolean>;
}

export function DialogCreateClassroom({
  open,
  onOpenChange,
  onSave,
}: DialogCreateClassroomProps) {
  const {
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ICreateClassroom>({
    defaultValues: {
      resource_name: "",
      capacity: 0,
      location: "",
      type_code: "",
      is_available: 1,
    },
  });

  // Reset form when modal opens
  useEffect(() => {
    if (open) {
      reset({
        resource_name: "",
        capacity: 0,
        location: "",
        type_code: "",
        is_available: 1,
      });
    }
  }, [open, reset]);

  const onSubmit = async (data: ICreateClassroom) => {
    const result = await onSave(data);
    if (result) {
      reset();
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => onOpenChange(false)}>
      <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-2xl font-bold text-slate-900">
            Créer une nouvelle salle
          </DialogTitle>
          <DialogDescription className="text-sm text-slate-500 mt-1">
            Remplissez les informations de la salle de classe
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6 max-h-[calc(95vh-180px)] overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Resource Name */}
            <div className="space-y-1">
              <Label htmlFor="resource_name">Nom de la salle <span className="text-red-600">*</span></Label>
              <Controller
                name="resource_name"
                control={control}
                rules={{ required: "Nom de la salle requis" }}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="resource_name"
                    disabled={isSubmitting}
                    className={errors.resource_name ? "border-red-500" : ""}
                  />
                )}
              />
              {errors.resource_name && <p className="text-red-600 text-sm">{errors.resource_name.message}</p>}
            </div>

            {/* Capacity */}
            <div className="space-y-1">
              <Label htmlFor="capacity">Capacité <span className="text-red-600">*</span></Label>
              <Controller
                name="capacity"
                control={control}
                rules={{
                  required: "Capacité requise",
                  min: { value: 1, message: "Capacité doit être > 0" },
                }}
                render={({ field }) => (
                  <Input
                    {...field}
                    type="number"
                    id="capacity"
                    disabled={isSubmitting}
                    className={errors.capacity ? "border-red-500" : ""}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    value={field.value || ""}
                  />
                )}
              />
              {errors.capacity && <p className="text-red-600 text-sm">{errors.capacity.message}</p>}
            </div>

            {/* Location */}
            <div className="space-y-1">
              <Label htmlFor="location">Localisation</Label>
              <Controller
                name="location"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="location"
                    placeholder="Batiment A, deuxième etage"
                    disabled={isSubmitting}
                    className={errors.location ? "border-red-500" : ""}
                  />
                )}
              />
              {errors.location && <p className="text-red-600 text-sm">{errors.location.message}</p>}
            </div>

            {/* Availability */}
            <div className="space-y-1">
              <Label htmlFor="is_available">Disponibilité</Label>
              <Controller
                name="is_available"
                control={control}
                render={({ field }) => (
                  <Select
                    value={String(field.value)}
                    onValueChange={(val) => field.onChange(Number(val))}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger className={`w-full ${errors.is_available ? "border-red-500" : ""}`}>
                      <SelectValue placeholder="Sélectionner" />
                    </SelectTrigger>
                    <SelectContent className="w-full">
                      <SelectItem value="1">Disponible</SelectItem>
                      <SelectItem value="0">Non disponible</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.is_available && <p className="text-red-600 text-sm">{errors.is_available.message}</p>}
            </div>

            {/* Type */}
            <div className="space-y-1 col-span-2">
              <Label htmlFor="type_code">Type de ressource <span className="text-red-600">*</span></Label>
              <Controller
                name="type_code"
                control={control}
                rules={{ required: "Type de ressource requis" }}
                render={({ field }) => (
                  <Select
                    value={field.value ?? undefined}
                    onValueChange={field.onChange}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger className={`w-full ${errors.type_code ? "border-red-500" : ""}`}>
                      <SelectValue placeholder="Sélectionner le type" />
                    </SelectTrigger>
                    <SelectContent className="w-full">
                      {RESSOURCE_TYPES_LIST.map((resource) => (
                        <SelectItem key={resource.type_code} value={resource.type_code}>
                          {resource.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.type_code && <p className="text-red-600 text-sm">{errors.type_code.message}</p>}
            </div>
          </div>

          {/* Footer */}
            <DialogFooter className="border-t border-slate-200 bottom-0 bg-slate-50 -mx-6 -mb-6 p-6">
            <div className="flex items-center space-x-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => { reset(); onOpenChange(false); }}
                disabled={isSubmitting}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                variant={"info"}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
              >
                <Save className="w-4 h-4 mr-2" />
                {isSubmitting ? "Création..." : "Créer la ressource"}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

