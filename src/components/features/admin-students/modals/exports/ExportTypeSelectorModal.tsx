'use client';

import React, { useState } from 'react';
import { IGetStudentDetail } from '@/types/userType';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FileText, CreditCard, Eye, ChevronRight } from 'lucide-react';
import DialogScholarshipCertificateViewerModal from './DialogScholarshipCertificateViewerModal';
import DialogStudentFinancialViewerModal from './DialogStudentFinancialViewerModal';

interface ExportTypeSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: IGetStudentDetail;
}

type ExportType = 'certificate' | 'finance';

export default function ExportTypeSelectorModal({ isOpen, onClose, student }: ExportTypeSelectorModalProps) {
  const [tempSelection, setTempSelection] = useState<ExportType | "">("");
  const [activeViewer, setActiveViewer] = useState<ExportType | null>(null);

  const handleClose = () => {
    setTempSelection("");
    setActiveViewer(null);
    onClose();
  };

  const handleConfirmView = () => {
    if (tempSelection) {
      setActiveViewer(tempSelection as ExportType);
    }
  };

  return (
    <>
      {/* Selection Modal with Select Item */}
      <Dialog open={isOpen && !activeViewer} onOpenChange={handleClose}>
        <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
          <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
            <DialogTitle className="text-left text-2xl font-bold text-slate-900">Exporter le document</DialogTitle>
             <DialogDescription className="text-left text-sm text-slate-500 mt-1">
              Veuillez sélectionner le type de document que vous souhaitez visualiser pour {student.first_name}.
            </DialogDescription>
          </DialogHeader>

           <div className="p-6 space-y-6 max-h-[calc(95vh-180px)] overflow-y-auto">
            <Select onValueChange={(value) => setTempSelection(value as ExportType)}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Choisir un type de document" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="certificate">
                  <div className="flex items-center gap-2">
                    <span>Certificat de Scolarité</span>
                  </div>
                </SelectItem>
                <SelectItem value="finance">
                  <div className="flex items-center gap-2">
                    <span>Aperçu des Finances</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

           <DialogFooter className="p-4 md:p-6 border-t border-slate-200 bg-slate-50">
            <div className="flex items-center space-x-3 justify-between">
            <Button    
              type="button"
              variant="outline"
              onClick={handleClose}>Annuler</Button>
            <Button 
              disabled={!tempSelection} 
              onClick={handleConfirmView}
              variant={"info"}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
            >
               Générer le PDF <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Actual PDF Viewers */}
      <DialogScholarshipCertificateViewerModal
        isOpen={activeViewer === 'certificate'}
        onClose={() => setActiveViewer(null)}
        student={student}
      />
      
      <DialogStudentFinancialViewerModal
        isOpen={activeViewer === 'finance'}
        onClose={() => setActiveViewer(null)}
        student={student}
      />
    </>
  );
}