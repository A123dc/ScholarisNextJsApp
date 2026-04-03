"use client";

import { AlertCircle, Loader2, Trash2 } from "lucide-react";

import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface DialogConfirmDeleteStudentPaymentProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  deleting: boolean;
  onConfirm: () => Promise<void> | void;
}

export default function DialogConfirmDeleteStudentPayment({
  open,
  onOpenChange,
  deleting,
  onConfirm,
}: DialogConfirmDeleteStudentPaymentProps) {
  const handleOpenChange = (next: boolean) => {
    if (!deleting) onOpenChange(next);
  };

  const handleConfirm = async () => {
    await onConfirm();
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
          <DialogTitle className="text-left text-2xl font-bold text-slate-900 flex items-center gap-2">
            <AlertCircle className="w-6 h-6 text-red-600" />
            Confirmer la suppression
          </DialogTitle>
        </DialogHeader>

        <div className="p-6">
          <Alert className="border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-800">
            <AlertDescription className="text-red-800 dark:text-red-200">
              <p className="font-semibold mb-2">Action irréversible</p>
              Voulez-vous vraiment supprimer ce paiement ? Cette action ne peut pas être annulée.
            </AlertDescription>
          </Alert>
        </div>

        <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
          <div className="flex items-center space-x-3 justify-end w-full">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={deleting}>
              Annuler
            </Button>
            <Button
              onClick={handleConfirm}
              disabled={deleting}
              className="bg-red-600 hover:bg-red-700 text-white disabled:opacity-70 disabled:pointer-events-none"
            >
              {deleting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Suppression...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Supprimer définitivement
                </>
              )}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

