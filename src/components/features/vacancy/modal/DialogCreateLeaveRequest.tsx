"use client";

import React, { useEffect, useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { DatePicker } from '@/components/DatePicker';
import {
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  User,
  Plane,
  Heart,
  FileText,
  Mail,
  Plus,
} from 'lucide-react';
import { ICreateStaffLeaveRequest } from '@/types/requestType';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

// Types
interface IStaffLeaveRequest {
  leave_code: string;
  type_code: "ANNUAL" | "SICK" | "UNPAID";
  start_date: string;
  end_date: string;
  reason: string;
  status_code: "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";
  created_at: string;
  updated_at: string;
  reviewed_at?: string;
  reviewed_by?: string;
  comment?: string;
}

const statusConfig: Record<string, { label: string; color: string; icon: React.ComponentType<{ className?: string }> }> = {
  PENDING: {
    label: 'En attente',
    color: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-700',
    icon: Clock
  },
  APPROVED: {
    label: 'Approuvé',
    color: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700',
    icon: CheckCircle2
  },
  REJECTED: {
    label: 'Rejeté',
    color: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700',
    icon: XCircle
  },
  CANCELLED: {
    label: 'Annulé',
    color: 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-600',
    icon: XCircle
  },
};

const leaveTypeConfig: Record<string, { label: string; color: string; icon: React.ComponentType<{ className?: string }> }> = {
  ANNUAL: {
    label: 'Congé annuel',
    color: 'bg-blue-100 text-blue-800',
    icon: Plane
  },
  SICK: {
    label: 'Congé maladie',
    color: 'bg-red-100 text-red-800',
    icon: Heart
  },
  UNPAID: {
    label: 'Congé sans solde',
    color: 'bg-gray-100 text-gray-800',
    icon: FileText
  },
};

// Calculate days between two dates
const calculateDays = (startDate: string, endDate: string): number => {
  if (!startDate || !endDate) return 0;
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  return diffDays;
};

// Helper function to format date as YYYY-MM-DD
const formatLocalDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

interface DialogCreateLeaveRequestProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  leave: IStaffLeaveRequest | null;
  onSubmit?: (data: ICreateStaffLeaveRequest) => Promise<void>;
}

export function DialogCreateLeaveRequest({
  open,
  onOpenChange,
  leave,
  onSubmit,
}: DialogCreateLeaveRequestProps) {
  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ICreateStaffLeaveRequest & { year_code: string }>({
    defaultValues: {
      type_code: "ANNUAL",
      year_code: "ANNUAL",
      start_date: "",
      end_date: "",
      reason: "",
    },
  });

  const startDate = watch("start_date");
  const endDate = watch("end_date");
  const selectedType = watch("type_code");
  const days = useMemo(() => calculateDays(startDate, endDate), [startDate, endDate]);

  // Pré-remplir le formulaire quand le dialog s'ouvre ou quand leave change
  useEffect(() => {
    if (open && leave) {
      setValue("type_code", leave.type_code);
      setValue("year_code", leave.type_code);
      setValue("start_date", leave.start_date);
      setValue("end_date", leave.end_date);
      setValue("reason", leave.reason);
    }
  }, [open, leave, setValue]);

  // Reset du formulaire quand le dialog se ferme
  useEffect(() => {
    if (!open) {
      reset();
    }
  }, [open, reset]);

  const handleFormSubmit = async (data: ICreateStaffLeaveRequest & { year_code: string }) => {
    if (!onSubmit) return;

    try {
      await onSubmit({
        type_code: data.type_code,
        year_code: data.type_code,
        start_date: data.start_date,
        end_date: data.end_date,
        reason: data.reason,
      });
      reset();
      onOpenChange(false);
    } catch (error) {
      console.error("Error submitting leave request:", error);
    }
  };

  const handleCancel = () => {
    if (isSubmitting) return;
    reset();
    onOpenChange(false);
  };

  const statusInfo = leave ? (statusConfig[leave.status_code] || statusConfig.PENDING) : null;
  const StatusIcon = statusInfo?.icon;
  const typeInfo = leave ? (leaveTypeConfig[leave.type_code] || leaveTypeConfig.ANNUAL) : null;
  const TypeIcon = typeInfo?.icon;

  return (
    <Dialog open={open} onOpenChange={handleCancel}>
      <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <div className="flex items-center gap-3">
            {leave ? (
              <Eye className="w-5 h-5 text-blue-600" />
            ) : (
              <Plus className="w-5 h-5 text-blue-600" />
            )}
            <div className="flex flex-col">
              <DialogTitle className="text-left text-2xl font-bold text-slate-900">
                {leave ? "Détails de la demande" : "Nouvelle demande de congé"}
              </DialogTitle>
              <DialogDescription className="text-left text-sm text-slate-500 mt-1">
                {leave 
                  ? "Consultez et modifiez les informations de votre demande de congé"
                  : "Remplissez les informations pour créer une nouvelle demande de congé"}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)}>
          <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto space-y-6">
            {/* Status Header - Only show if leave exists */}
            {leave && statusInfo && typeInfo && TypeIcon && StatusIcon && (
              <div className="flex items-center justify-between p-4 bg-gradient-to-r from-slate-50 to-blue-50 rounded-2xl border-2 border-blue-200 dark:from-slate-800 dark:to-blue-900/20 dark:border-blue-800">
                <div className="flex items-center gap-3">
                  <div className={`p-3 ${typeInfo.color} rounded-xl`}>
                    <TypeIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-semibold">{typeInfo.label}</p>
                    <p className="text-sm text-muted-foreground">{days} jour{days > 1 ? "s" : ""}</p>
                  </div>
                </div>
                <Badge className={`${statusInfo.color} border px-3 py-1.5 text-sm`}>
                  <StatusIcon className="w-4 h-4 mr-1.5" />
                  {statusInfo.label}
                </Badge>
              </div>
            )}

            {/* Type Selection */}
            <div className="space-y-3">
              <Label>
                Type de congé <span className="text-red-500">*</span>
              </Label>
              <div className="grid grid-cols-3 gap-3">
                {Object.entries(leaveTypeConfig).map(([key, config]) => {
                  const Icon = config.icon;
                  const isSelected = selectedType === key;
                  return (
                    <Button
                      key={key}
                      type="button"
                      variant={isSelected ? "default" : "outline"}
                      className={`h-auto py-4 flex-col gap-2 ${
                        isSelected
                          ? "bg-blue-600 hover:bg-blue-700"
                          : "hover:border-blue-400"
                      }`}
                      onClick={() => {
                        const typeValue = key as "ANNUAL" | "SICK" | "UNPAID";
                        setValue("type_code", typeValue);
                        setValue("year_code", typeValue);
                      }}
                      disabled={isSubmitting}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="text-xs font-semibold">{config.label}</span>
                    </Button>
                  );
                })}
              </div>
              <input
                type="hidden"
                {...register("type_code", { required: "Le type de congé est requis" })}
              />
              <input
                type="hidden"
                {...register("year_code", { required: true })}
              />
              {errors.type_code && (
                <p className="text-red-500 text-xs">{errors.type_code.message}</p>
              )}
            </div>

            <Separator />

            {/* Date Range */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start_date">
                  Date de début <span className="text-red-500">*</span>
                </Label>
                <Controller
                  name="start_date"
                  control={control}
                  rules={{ required: "La date de début est requise" }}
                  render={({ field }) => (
                    <DatePicker
                      label=""
                      selected={field.value ? new Date(field.value) : undefined}
                      onChange={(date) => {
                        if (date) {
                          const formatted = formatLocalDate(date);
                          field.onChange(formatted);
                        } else {
                          field.onChange("");
                        }
                      }}
                      disabled={isSubmitting}
                    />
                  )}
                />
                {errors.start_date && (
                  <p className="text-red-500 text-xs">{errors.start_date.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="end_date">
                  Date de fin <span className="text-red-500">*</span>
                </Label>
                <Controller
                  name="end_date"
                  control={control}
                  rules={{
                    required: "La date de fin est requise",
                    validate: (value) => {
                      if (startDate && value < startDate) {
                        return "La date de fin doit être après la date de début";
                      }
                      return true;
                    },
                  }}
                  render={({ field }) => (
                    <DatePicker
                      label=""
                      selected={field.value ? new Date(field.value) : undefined}
                      minDate={startDate ? new Date(startDate) : undefined}
                      onChange={(date) => {
                        if (date) {
                          const formatted = formatLocalDate(date);
                          field.onChange(formatted);
                        } else {
                          field.onChange("");
                        }
                      }}
                      disabled={isSubmitting}
                    />
                  )}
                />
                {errors.end_date && (
                  <p className="text-red-500 text-xs">{errors.end_date.message}</p>
                )}
              </div>
            </div>

            {days > 0 && (
              <div className="p-2 bg-blue-50 border border-blue-200 rounded-md dark:bg-blue-900/20 dark:border-blue-800">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-blue-900 dark:text-blue-200">
                    Durée totale
                  </span>
                  <span className="text-xl font-bold text-blue-600 dark:text-blue-400">
                    {days} jour{days > 1 ? "s" : ""}
                  </span>
                </div>
              </div>
            )}

            {/* Reason */}
            <div className="space-y-2">
              <Label htmlFor="reason">
                Motif de la demande <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="reason"
                rows={4}
                placeholder="Expliquez brièvement la raison de votre demande..."
                {...register("reason", {
                  required: "Le motif est requis",
                  minLength: {
                    value: 10,
                    message: "Le motif doit contenir au moins 10 caractères",
                  },
                })}
                className={`resize-none break-all ${errors.reason ? "border-red-500" : ""}`}
                disabled={isSubmitting}
              />
              {errors.reason && (
                <p className="text-red-500 text-xs">{errors.reason.message}</p>
              )}
            </div>

            <Separator />

            {/* Review Info - Read Only */}
            {leave && leave.reviewed_at && (
              <div
                className={`p-4 rounded-xl border-2 ${
                  leave.status_code === "APPROVED"
                    ? "bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800"
                    : leave.status_code === "REJECTED"
                    ? "bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800"
                    : "bg-gray-50 border-gray-200 dark:bg-gray-800 dark:border-gray-700"
                }`}
              >
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                    <User className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm">{leave.reviewed_by || "Administrateur"}</p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(leave.reviewed_at), "d MMMM yyyy à HH:mm", { locale: fr })}
                    </p>
                  </div>
                </div>
                {leave.comment && (
                  <p className="text-sm leading-relaxed">{leave.comment}</p>
                )}
              </div>
            )}

            {/* Timeline - Read Only */}
            {leave && (
              <div className="space-y-3">
                <Label className="text-xs text-muted-foreground uppercase tracking-wide">Historique</Label>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center shrink-0">
                      <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Demande soumise</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(leave.created_at), "d MMMM yyyy à HH:mm", { locale: fr })}
                      </p>
                    </div>
                  </div>
                  {leave.reviewed_at && StatusIcon && (
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                        leave.status_code === "APPROVED"
                          ? "bg-green-100 dark:bg-green-900/30"
                          : "bg-red-100 dark:bg-red-900/30"
                      }`}
                    >
                      <StatusIcon
                        className={`w-4 h-4 ${
                          leave.status_code === "APPROVED"
                            ? "text-green-600 dark:text-green-400"
                            : "text-red-600 dark:text-red-400"
                        }`}
                      />
                    </div>
                    <div>
                      <p className="text-sm font-medium">
                        {leave.status_code === "APPROVED"
                          ? "Demande approuvée"
                          : "Demande rejetée"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(leave.reviewed_at), "d MMMM yyyy à HH:mm", { locale: fr })}
                      </p>
                    </div>
                  </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
            <div className="flex items-center space-x-3 justify-end w-full">
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                disabled={isSubmitting}
                className="w-full sm:w-auto"
              >
                Annuler
              </Button>
              {onSubmit && (
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30 w-full sm:w-auto"
                >
                  <Mail className="w-4 h-4 mr-2" />
                  {isSubmitting ? "Envoi..." : "Soumettre la demande"}
                </Button>
              )}
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

