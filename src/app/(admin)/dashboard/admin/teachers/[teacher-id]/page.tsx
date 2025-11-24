/* eslint-disable react/no-unescaped-entities */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { 
  ArrowLeft, Mail, Phone, MapPin, Calendar, FileText, Download, 
  Upload, Edit, Save, X, Briefcase, Clock, CheckCircle2,
  User, Building, Award, CreditCard, Plus, Eye, Trash2, BarChart3
} from 'lucide-react';
import { Avatar } from '@/components/custom-ui/Avatar';
import PageHeader from '@/layout/PageHeader';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { ResponsiveTable, TableColumn } from '@/components/tables/ResponsiveTable';

// Mock Data
const mockTeacher = {
  id: '1',
  firstName: 'Jean',
  lastName: 'Kouam',
  email: 'jean.kouam@school.cm',
  phone: '+237 677 234 567',
  address: 'Douala, Cameroun',
  birthDate: '1980-05-15',
  nationality: 'Camerounaise',
  matricule: 'ENS20241234',
  grade: 'Professeur',
  status: 'permanent',
  department: 'Département Infirmier',
  hireDate: '2020-09-01',
  
  contracts: [
    { id: '1', type: 'CDI', start: '2020-09-01', end: null, status: 'active', salary: 1200000 },
    { id: '2', type: 'CDD', start: '2018-09-01', end: '2020-08-31', status: 'completed', salary: 800000 },
  ],
  
  leaves: [
    { id: '1', type: 'Congé annuel', start: '2025-07-01', end: '2025-07-15', days: 14, status: 'approved' },
    { id: '2', type: 'Congé maladie', start: '2025-03-10', end: '2025-03-12', days: 2, status: 'approved' },
    { id: '3', type: 'Congé annuel', start: '2024-12-20', end: '2025-01-05', days: 16, status: 'approved' },
  ],
  
  documents: [
    { id: '1', name: 'CV.pdf', category: 'CV', uploadDate: '2020-08-15', size: '2.5 MB' },
    { id: '2', name: 'Diplome_Doctorat.pdf', category: 'Diplômes', uploadDate: '2020-08-15', size: '1.2 MB' },
    { id: '3', name: 'Contrat_CDI.pdf', category: 'Contrats', uploadDate: '2020-09-01', size: '850 KB' },
  ],
  
  hours: [
    { month: 'Janvier 2025', hours: 80, rate: 15000, total: 1200000 },
    { month: 'Février 2025', hours: 75, rate: 15000, total: 1125000 },
    { month: 'Mars 2025', hours: 85, rate: 15000, total: 1275000 },
  ],
  
  leaveStats: {
    annual: { total: 30, taken: 30, remaining: 0 },
    sick: { total: 10, taken: 2, remaining: 8 },
  }
};

const ContractDialog: React.FC<{ open: boolean; onOpenChange: (open: boolean) => void }> = ({ open, onOpenChange }) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="max-w-2xl">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <Briefcase className="w-5 h-5" />Nouveau contrat
        </DialogTitle>
      </DialogHeader>
      <div className="space-y-4 py-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Type de contrat *</Label>
            <Select>
              <SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="cdi">CDI</SelectItem>
                <SelectItem value="cdd">CDD</SelectItem>
                <SelectItem value="vacation">Vacation</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Salaire mensuel (XAF) *</Label>
            <Input type="number" placeholder="1200000" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Date de début *</Label>
            <Input type="date" />
          </div>
          <div className="space-y-2">
            <Label>Date de fin</Label>
            <Input type="date" />
          </div>
        </div>
        <div className="space-y-2">
          <Label>Document du contrat</Label>
          <Input type="file" />
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
        <Button><Plus className="w-4 h-4 mr-2" />Créer le contrat</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);

const DocumentDialog: React.FC<{ open: boolean; onOpenChange: (open: boolean) => void }> = ({ open, onOpenChange }) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <Upload className="w-5 h-5" />Ajouter un document
        </DialogTitle>
      </DialogHeader>
      <div className="space-y-4 py-4">
        <div className="space-y-2">
          <Label>Catégorie *</Label>
          <Select>
            <SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="cv">CV</SelectItem>
              <SelectItem value="diplomes">Diplômes</SelectItem>
              <SelectItem value="contrats">Contrats</SelectItem>
              <SelectItem value="certifications">Certifications</SelectItem>
              <SelectItem value="autres">Autres</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Fichier *</Label>
          <Input type="file" />
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
        <Button><Upload className="w-4 h-4 mr-2" />Téléverser</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
);

export default function TeacherDetailPage() {
  const [teacher, setTeacher] = useState(mockTeacher);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ ...teacher });
  const [showContractDialog, setShowContractDialog] = useState(false);
  const [showDocumentDialog, setShowDocumentDialog] = useState(false);

  const handleSave = () => {
    setTeacher(editData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditData({ ...teacher });
    setIsEditing(false);
  };

  const leaveColumns: TableColumn<any>[] = [
    { key: 'type', label: 'Type', priority: 'high' },
    { 
      key: 'start', 
      label: 'Période', 
      priority: 'high',
      render: (val, row) => `${new Date(val).toLocaleDateString('fr-FR')} - ${new Date(row.end).toLocaleDateString('fr-FR')}`
    },
    { key: 'days', label: 'Durée', priority: 'medium', render: (val) => `${val} jours` },
    { 
      key: 'status', 
      label: 'Statut', 
      priority: 'high',
      render: (val) => (
        <Badge className={val === 'approved' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
          {val === 'approved' ? 'Approuvé' : 'En attente'}
        </Badge>
      )
    },
  ];

  const documentColumns: TableColumn<any>[] = [
    { 
      key: 'name', 
      label: 'Document', 
      priority: 'high',
      render: (val, row) => (
        <div>
          <div className="font-medium">{val}</div>
          <div className="text-xs text-muted-foreground">{row.category}</div>
        </div>
      )
    },
    { 
      key: 'uploadDate', 
      label: 'Date', 
      priority: 'medium',
      render: (val) => new Date(val).toLocaleDateString('fr-FR')
    },
    { key: 'size', label: 'Taille', priority: 'low' },
    {
      key: 'id',
      label: 'Actions',
      priority: 'high',
      render: () => (
        <div className="flex gap-2">
          <Button variant="ghost" size="sm"><Eye className="w-4 h-4" /></Button>
          <Button variant="ghost" size="sm"><Download className="w-4 h-4" /></Button>
          <Button variant="ghost" size="sm"><Trash2 className="w-4 h-4 text-red-600" /></Button>
        </div>
      )
    }
  ];

  const hoursColumns: TableColumn<any>[] = [
    { key: 'month', label: 'Mois', priority: 'high' },
    { key: 'hours', label: 'Heures', priority: 'high', render: (val) => `${val}h` },
    { key: 'rate', label: 'Taux', priority: 'medium', render: (val) => `${val.toLocaleString()} XAF` },
    { key: 'total', label: 'Total', priority: 'high', render: (val) => `${val.toLocaleString()} XAF` },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <PageHeader title="Profil Enseignant" description={`${teacher.matricule} - ${teacher.grade}`}>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Retour</span>
          </Button>
          {!isEditing ? (
            <Button size="sm" onClick={() => setIsEditing(true)} className="gap-2">
              <Edit className="w-4 h-4" />Éditer
            </Button>
          ) : (
            <>
              <Button variant="outline" size="sm" onClick={handleCancel} className="gap-2">
                <X className="w-4 h-4" />Annuler
              </Button>
              <Button size="sm" onClick={handleSave} className="gap-2 bg-green-600">
                <Save className="w-4 h-4" />Sauvegarder
              </Button>
            </>
          )}
        </div>
      </PageHeader>

      <div className="p-2 sm:p-4 lg:p-6 max-w-7xl mx-auto space-y-6">
        {/* Header Card */}
        <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50">
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row items-start gap-6">
              <Avatar fallback={`${teacher.firstName} ${teacher.lastName}`} size="xl" variant="info" />
              <div className="flex-1">
                <h2 className="text-2xl font-bold">{teacher.firstName} {teacher.lastName}</h2>
                <p className="text-muted-foreground">{teacher.grade} - {teacher.department}</p>
                <div className="flex flex-wrap gap-2 mt-3">
                  <Badge className="bg-blue-100 text-blue-800">
                    {teacher.status === 'permanent' ? 'Permanent' : 'Vacataire'}
                  </Badge>
                  <Badge variant="secondary">{teacher.matricule}</Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Informations générales */}
        <Card>
          <CardHeader className="bg-gradient-to-r from-slate-50 to-gray-50">
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />Informations générales
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Infos personnelles */}
              <div className="space-y-4">
                <h4 className="font-semibold text-sm text-muted-foreground">Informations personnelles</h4>
                {isEditing ? (
                  <>
                    <div className="space-y-2">
                      <Label className="text-xs">Prénom</Label>
                      <Input value={editData.firstName} onChange={(e) => setEditData({...editData, firstName: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs">Nom</Label>
                      <Input value={editData.lastName} onChange={(e) => setEditData({...editData, lastName: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs">Date de naissance</Label>
                      <Input type="date" value={editData.birthDate} onChange={(e) => setEditData({...editData, birthDate: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs">Nationalité</Label>
                      <Input value={editData.nationality} onChange={(e) => setEditData({...editData, nationality: e.target.value})} />
                    </div>
                  </>
                ) : (
                  <>
                    <div><span className="text-xs text-muted-foreground">Nom complet</span><p className="font-medium">{teacher.firstName} {teacher.lastName}</p></div>
                    <div><span className="text-xs text-muted-foreground">Date de naissance</span><p className="font-medium">{new Date(teacher.birthDate).toLocaleDateString('fr-FR')}</p></div>
                    <div><span className="text-xs text-muted-foreground">Nationalité</span><p className="font-medium">{teacher.nationality}</p></div>
                  </>
                )}
              </div>

              {/* Coordonnées */}
              <div className="space-y-4">
                <h4 className="font-semibold text-sm text-muted-foreground">Coordonnées</h4>
                {isEditing ? (
                  <>
                    <div className="space-y-2">
                      <Label className="text-xs">Email</Label>
                      <Input type="email" value={editData.email} onChange={(e) => setEditData({...editData, email: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs">Téléphone</Label>
                      <Input value={editData.phone} onChange={(e) => setEditData({...editData, phone: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs">Adresse</Label>
                      <Input value={editData.address} onChange={(e) => setEditData({...editData, address: e.target.value})} />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-blue-600" /><span className="text-sm">{teacher.email}</span></div>
                    <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-green-600" /><span className="text-sm">{teacher.phone}</span></div>
                    <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-purple-600" /><span className="text-sm">{teacher.address}</span></div>
                  </>
                )}
              </div>

              {/* Infos administratives */}
              <div className="space-y-4">
                <h4 className="font-semibold text-sm text-muted-foreground">Informations administratives</h4>
                {isEditing ? (
                  <>
                    <div className="space-y-2">
                      <Label className="text-xs">Grade</Label>
                      <Select value={editData.grade} onValueChange={(val) => setEditData({...editData, grade: val})}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Professeur">Professeur</SelectItem>
                          <SelectItem value="Maître de conférences">Maître de conférences</SelectItem>
                          <SelectItem value="Assistant">Assistant</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs">Département</Label>
                      <Select value={editData.department} onValueChange={(val) => setEditData({...editData, department: val})}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Département Infirmier">Département Infirmier</SelectItem>
                          <SelectItem value="Département Médical">Département Médical</SelectItem>
                          <SelectItem value="Département Pharmacie">Département Pharmacie</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </>
                ) : (
                  <>
                    <div><span className="text-xs text-muted-foreground">Matricule</span><p className="font-medium">{teacher.matricule}</p></div>
                    <div><span className="text-xs text-muted-foreground">Grade</span><p className="font-medium">{teacher.grade}</p></div>
                    <div><span className="text-xs text-muted-foreground">Département</span><p className="font-medium">{teacher.department}</p></div>
                    <div><span className="text-xs text-muted-foreground">Date d'embauche</span><p className="font-medium">{new Date(teacher.hireDate).toLocaleDateString('fr-FR')}</p></div>
                  </>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Timeline des contrats */}
        <Card>
          <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="w-5 h-5" />Contrats
              </CardTitle>
              <Button size="sm" onClick={() => setShowContractDialog(true)} className="gap-2">
                <Plus className="w-4 h-4" />Nouveau contrat
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-4">
              {teacher.contracts.map((contract, idx) => (
                <div key={contract.id} className="flex items-start gap-4">
                  <div className="flex flex-col items-center">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      contract.status === 'active' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {contract.status === 'active' ? <CheckCircle2 className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
                    </div>
                    {idx < teacher.contracts.length - 1 && (
                      <div className="w-0.5 h-16 bg-gray-200 my-2" />
                    )}
                  </div>
                  <Card className="flex-1">
                    <CardContent className="pt-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                        <div>
                          <Badge className={contract.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                            {contract.type}
                          </Badge>
                          <span className="ml-2 text-sm font-semibold">
                            {contract.status === 'active' ? 'Contrat actuel' : 'Contrat terminé'}
                          </span>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {new Date(contract.start).toLocaleDateString('fr-FR')} 
                          {contract.end ? ` - ${new Date(contract.end).toLocaleDateString('fr-FR')}` : ' - Aujourd\'hui'}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <CreditCard className="w-4 h-4 text-blue-600" />
                        <span className="font-semibold">{contract.salary.toLocaleString()} XAF/mois</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Historique des congés */}
        <Card>
          <CardHeader className="bg-gradient-to-r from-orange-50 to-amber-50">
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />Historique des congés
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <Card className="border-2 border-blue-200">
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Congés annuels</span>
                    <Badge variant="secondary">{teacher.leaveStats.annual.taken}/{teacher.leaveStats.annual.total}</Badge>
                  </div>
                  <Progress value={(teacher.leaveStats.annual.taken / teacher.leaveStats.annual.total) * 100} className="h-2" />
                  <p className="text-xs text-muted-foreground mt-2">
                    {teacher.leaveStats.annual.remaining} jours restants
                  </p>
                </CardContent>
              </Card>
              <Card className="border-2 border-green-200">
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Congés maladie</span>
                    <Badge variant="secondary">{teacher.leaveStats.sick.taken}/{teacher.leaveStats.sick.total}</Badge>
                  </div>
                  <Progress value={(teacher.leaveStats.sick.taken / teacher.leaveStats.sick.total) * 100} className="h-2" />
                  <p className="text-xs text-muted-foreground mt-2">
                    {teacher.leaveStats.sick.remaining} jours restants
                  </p>
                </CardContent>
              </Card>
            </div>
            <ResponsiveTable columns={leaveColumns} data={teacher.leaves} searchKey={['type']} paginate={5} />
          </CardContent>
        </Card>

        {/* Documents */}
        <Card>
          <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />Documents
              </CardTitle>
              <Button size="sm" onClick={() => setShowDocumentDialog(true)} className="gap-2">
                <Upload className="w-4 h-4" />Ajouter
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <ResponsiveTable columns={documentColumns} data={teacher.documents} searchKey={['name', 'category']} paginate={5} />
          </CardContent>
        </Card>

        {/* Heures enseignées (si vacataire) */}
        {teacher.status === 'vacataire' && (
          <Card>
            <CardHeader className="bg-gradient-to-r from-cyan-50 to-blue-50">
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />Heures enseignées
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
                <Card className="border-2 border-blue-200">
                  <CardContent className="pt-4 text-center">
                    <p className="text-3xl font-bold text-blue-600">240h</p>
                    <p className="text-sm text-muted-foreground mt-1">Total cette année</p>
                  </CardContent>
                </Card>
                <Card className="border-2 border-green-200">
                  <CardContent className="pt-4 text-center">
                    <p className="text-3xl font-bold text-green-600">80h</p>
                    <p className="text-sm text-muted-foreground mt-1">Ce mois</p>
                  </CardContent>
                </Card>
                <Card className="border-2 border-purple-200">
                  <CardContent className="pt-4 text-center">
                    <p className="text-3xl font-bold text-purple-600">3.6M</p>
                    <p className="text-sm text-muted-foreground mt-1">Total facturé (XAF)</p>
                  </CardContent>
                </Card>
              </div>
              <ResponsiveTable columns={hoursColumns} data={teacher.hours} searchKey={['month']} paginate={5} />
            </CardContent>
          </Card>
        )}
      </div>

      {/* Dialogs */}
      <ContractDialog open={showContractDialog} onOpenChange={setShowContractDialog} />
      <DocumentDialog open={showDocumentDialog} onOpenChange={setShowDocumentDialog} />
    </div>
  );
}