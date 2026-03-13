'use client'

import React, { useState } from 'react';
import { 
  BookOpen, 
  ChevronRight, 
  Mail, 
  Save, 
  Target 
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { ResponsiveTable, TableColumn } from '@/components/tables/ResponsiveTable';
import ContentLayout from '@/layout/ContentLayout';
import { UEDifficile } from '@/types/dashboardType';

interface DifficultUEOverviewProps {
  data: UEDifficile[];
}

const DifficultUEOverview: React.FC<DifficultUEOverviewProps> = ({ data }) => {
  const [selectedUE, setSelectedUE] = useState<UEDifficile | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const ueColumns: TableColumn<UEDifficile>[] = [
    {
      key: "code",
      label: "UE",
      priority: 'medium',
      render: (_, row) => (
        <div>
          <div className="font-medium">{row.code}</div>
          <div className="text-xs text-slate-600">{row.intitule}</div>
        </div>
      )
    },
    {
      key: "enseignant",
      label: "Enseignant",
      priority: 'medium',
      render: (value) => <span className="text-sm">{value}</span>,
    },
    {
      key: "tauxEchec",
      label: "Taux Échec",
      priority: 'low',
      render: (value) => (
        <div className='text-left'>
          <Badge variant={value > 40 ? 'destructive' : 'secondary'}>
            {value}%
          </Badge>
        </div>
      )
    },
    {
      key: "etudiants",
      label: "Étudiants",
      priority: 'medium',
      render: (value) => <span className="text-sm">{value}</span>,
    },
    // {
    //   key: "action",
    //   label: "Action",
    //   priority: 'high',
    //   render: (_, ue) => (
    //     <Dialog 
    //       open={selectedUE?.code === ue.code && isDialogOpen} 
    //       onOpenChange={(open) => {
    //         setIsDialogOpen(open);
    //         if (!open) setSelectedUE(null);
    //       }}
    //     >
    //       <DialogTrigger asChild>
    //         <Button variant="ghost" size="sm" onClick={() => { setSelectedUE(ue); setIsDialogOpen(true); }}>
    //           <ChevronRight className="h-4 w-4" />
    //         </Button>
    //       </DialogTrigger>

    //       <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">
    //         <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
    //           <DialogTitle className="text-left text-2xl font-bold text-slate-900">{ue.code} - {ue.intitule}</DialogTitle>
    //           <DialogDescription className="text-left text-sm text-slate-500 mt-1">Actions d&apos;intervention</DialogDescription>
    //         </DialogHeader>

    //         <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto">
    //           <div className="space-y-4">
    //             <div className="space-y-2">
    //               <p><strong>Enseignant:</strong> {ue.enseignant}</p>
    //               <p><strong>Taux d&apos;échec:</strong> <span className="text-red-600 font-bold">{ue.tauxEchec}%</span></p>
    //               <p><strong>Étudiants concernés:</strong> {ue.etudiants}</p>
    //             </div>
    //             <div className="space-y-2">
    //               <Button className="w-full justify-start" variant="outline">
    //                 <BookOpen className="h-4 w-4 mr-2" />
    //                 Organiser séance de soutien
    //               </Button>
    //               <Button className="w-full justify-start" variant="outline">
    //                 <Mail className="h-4 w-4 mr-2" />
    //                 Contacter enseignant pour analyse
    //               </Button>
    //               <Button className="w-full justify-start" variant="outline">
    //                 <Target className="h-4 w-4 mr-2" />
    //                 Consulter évaluations passées
    //               </Button>
    //             </div>
    //           </div>
    //         </div>
    //         <DialogFooter className="p-4 border-t border-slate-200 bg-slate-50">
    //           <div className="flex items-center space-x-3 justify-end w-full">
    //             <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Annuler</Button>
    //             <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/30">
    //               <Save className="w-4 h-4 mr-2" />
    //               Appliquer Mesures
    //             </Button>
    //           </div>
    //         </DialogFooter>
    //       </DialogContent>
    //     </Dialog>
    //   )
    // },
  ];

  return (
    <ContentLayout
      title="Top 5 UE avec Faible Taux de Réussite"
      description="Unités nécessitant une intervention prioritaire"
    >
      <ResponsiveTable<UEDifficile>
        columns={ueColumns}
        data={data}
        searchKey={["code", "intitule", "enseignant"]}
        paginate={5}
        keyField="code"
      />
    </ContentLayout>
  );
};

export default DifficultUEOverview;