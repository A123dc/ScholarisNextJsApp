/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ResponsiveTable, TableColumn } from '@/components/tables/ResponsiveTable';
import { AtRiskStudent } from '@/types/dashboardType';

interface AtRiskStudentsModalProps {
  students: AtRiskStudent[];
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const AtRiskStudentsModal = ({ students, isOpen, onOpenChange }: AtRiskStudentsModalProps) => {
  
  // Définition des colonnes à l'intérieur pour l'encapsulation
  const columns: TableColumn<AtRiskStudent>[] = [
    {
      key: "etudiant",
      label: "Étudiant",
      priority: 'medium',
      render: (value) => <span className="font-medium">{value}</span>,
    },
    {
      key: "niveau",
      label: "Niveau",
      priority: 'medium',
      render: (value) => <span className="text-sm text-muted-foreground">{value}</span>,
    },
    {
      key: "absences",
      label: "Absences",
      priority: 'medium',
      render: (value) => <span className="text-sm font-semibold">{value}</span>,
    },
    {
      key: "taux",
      label: "Taux",
      priority: 'medium',
      render: (value: any) => {
        const tauxValue = typeof value === 'number' ? value : parseFloat(value as string);
        return (
          <Badge variant="destructive" className="font-mono">
            {isNaN(tauxValue) ? 'N/A' : `${tauxValue.toFixed(1)}%`}
          </Badge>
        );
      },
    },
    {
      key: "actions",
      label: "Actions",
      priority: 'high',
      render: (_, row) => (
        <div className="flex gap-1">
          <Button size="sm" variant="outline" onClick={() => console.log('Convoquer', row.id)}>
            Convoquer
          </Button>
          <Button size="sm" variant="ghost">Justifier</Button>
        </div>
      ),
    },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button className="w-full shadow-lg" variant="destructive">
          <AlertTriangle className="h-4 w-4 mr-2" />
          Voir la liste complète ({students.length})
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col p-0 overflow-hidden">
        <DialogHeader className="p-6 border-b">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-red-100 rounded-full">
              <AlertTriangle className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <DialogTitle className="text-xl">Étudiants à Risque - Absentéisme Critique</DialogTitle>
              <DialogDescription>
                {students.length} étudiants ont dépassé le seuil d&apos;absences autorisées.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto p-6">
          <ResponsiveTable<AtRiskStudent>
            columns={columns}
            data={students}
            searchKey={["etudiant", "niveau"]}
            paginate={8}
            keyField="id"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AtRiskStudentsModal;