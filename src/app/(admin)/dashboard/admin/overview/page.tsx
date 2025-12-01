/* eslint-disable @typescript-eslint/no-unused-vars */
'use client'

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  BookOpen, 
  Users, 
  Calendar,
  Mail,
  FileDown,
  ChevronRight,
  Target,
  Clock,
  CheckCircle2
} from 'lucide-react';
import { Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell, Line, ComposedChart} from 'recharts';

const DashboardPerformance = () => {
  // const [selectedUE, setSelectedUE] = useState(null);
  const [showAtRiskStudents, setShowAtRiskStudents] = useState(false);
  const [selectedUE, setSelectedUE] = useState<{
  rang: number;
  code: string;
  intitule: string;
  enseignant: string;
  tauxEchec: number;
  etudiants: number;
} | null>(null);


  // Données mockées
  const kpiData = {
    tauxReussite: { value: 78.5, trend: 2.3, previous: 76.2 },
    moyenneGenerale: { value: 12.8, distribution: [5, 12, 28, 35, 15, 5] },
    tauxAbandon: { value: 8.2, seuil: 10, parNiveau: { L1: 12, L2: 7, L3: 5 } },
    ueDifficulte: { count: 7 }
  };

  const filiereData = [
    { name: 'Informatique', taux: 85, objectif: 80, etudiants: 156 },
    { name: 'Gestion', taux: 76, objectif: 80, etudiants: 203 },
    { name: 'Commerce', taux: 72, objectif: 80, etudiants: 178 },
    { name: 'Marketing', taux: 68, objectif: 80, etudiants: 145 },
    { name: 'Comptabilité', taux: 81, objectif: 80, etudiants: 189 }
  ];

  const topUEDifficiles = [
    { rang: 1, code: 'MAT301', intitule: 'Mathématiques Financières', enseignant: 'Dr. Kamga', tauxEchec: 52, etudiants: 89 },
    { rang: 2, code: 'INF402', intitule: 'Algorithmes Avancés', enseignant: 'Pr. Ngoua', tauxEchec: 48, etudiants: 67 },
    { rang: 3, code: 'ECO201', intitule: 'Microéconomie', enseignant: 'Dr. Mbida', tauxEchec: 45, etudiants: 123 },
    { rang: 4, code: 'FIN303', intitule: 'Finance d\'Entreprise', enseignant: 'Dr. Essomba', tauxEchec: 43, etudiants: 95 },
    { rang: 5, code: 'STA205', intitule: 'Statistiques II', enseignant: 'Pr. Fotso', tauxEchec: 41, etudiants: 108 }
  ];

  const assiduiteParNiveau = [
    { niveau: 'L1', taux: 15.2, seuil: 10, etudiants: 45 },
    { niveau: 'L2', taux: 11.8, seuil: 10, etudiants: 32 },
    { niveau: 'L3', taux: 8.5, seuil: 10, etudiants: 18 },
    { niveau: 'M1', taux: 6.2, seuil: 10, etudiants: 12 },
    { niveau: 'M2', taux: 4.1, seuil: 10, etudiants: 7 }
  ];

  const enseignantsRetard = [
    { nom: 'Dr. Atangana', ue: 'GES401', dateLimite: '15/11/2025', joursRetard: 10 },
    { nom: 'Pr. Biya', ue: 'COM302', dateLimite: '18/11/2025', joursRetard: 7 },
    { nom: 'Dr. Njoya', ue: 'MKT205', dateLimite: '20/11/2025', joursRetard: 5 }
  ];

  const requetesEtudiantes = [
    { id: 1, etudiant: 'Dupont Jean', type: 'Relevé de notes', date: '22/11/2025', heures: 72 },
    { id: 2, etudiant: 'Martin Sophie', type: 'Attestation', date: '21/11/2025', heures: 96 },
    { id: 3, etudiant: 'Kouam Paul', type: 'Transfert dossier', date: '20/11/2025', heures: 120 }
  ];

  const tachesPedagogiques = [
    { id: 1, label: 'Valider emplois du temps Semestre 2', done: false, urgent: true },
    { id: 2, label: 'Approuver reports évaluations (5 demandes)', done: false, urgent: false },
    { id: 3, label: 'Clôturer semestre Automne 2024', done: false, urgent: true },
    { id: 4, label: 'Planifier sessions rattrapage', done: true, urgent: false }
  ];

  const evenementsCalendrier = [
    { date: '28/11', type: 'examen', titre: 'Examens finaux L1-L2' },
    { date: '05/12', type: 'soutenance', titre: 'Soutenances M2' },
    { date: '12/12', type: 'deliberation', titre: 'Conseil pédagogique' },
    { date: '18/12', type: 'examen', titre: 'Rattrapages' }
  ];

  const getStatusColor = (value: number, seuil: number, inverse = false) => {
    if (inverse) {
      return value <= seuil * 0.7 ? 'text-green-600' : value <= seuil ? 'text-orange-600' : 'text-red-600';
    }
    return value >= seuil * 1.1 ? 'text-green-600' : value >= seuil * 0.9 ? 'text-orange-600' : 'text-red-600';
  };

  const getStatusBadge = (value: number, seuil: number, inverse = false) => {
    if (inverse) {
      return value <= seuil * 0.7 ? 'bg-green-100 text-green-800' : value <= seuil ? 'bg-orange-100 text-orange-800' : 'bg-red-100 text-red-800';
    }
    return value >= seuil * 1.1 ? 'bg-green-100 text-green-800' : value >= seuil * 0.9 ? 'bg-orange-100 text-orange-800' : 'bg-red-100 text-red-800';
  };

  return (
    <div className="w-full min-h-screen bg-gray-50 p-6">
      <div className="max-w-[1600px] mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Tableau de Bord Académique</h1>
            <p className="text-gray-500 mt-1">Performance et Assiduité - Année 2024-2025</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="gap-2">
              <FileDown className="h-4 w-4" />
              Rapport Performance
            </Button>
            <Button variant="outline" className="gap-2">
              <FileDown className="h-4 w-4" />
              Liste À Risque
            </Button>
          </div>
        </div>

        {/* Section 1: Performance Académique */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Taux de Réussite */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-500">Taux de Réussite Global</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-baseline justify-between">
                  <div className="text-3xl font-bold">{kpiData.tauxReussite.value}%</div>
                  <Badge className={getStatusBadge(kpiData.tauxReussite.value, 75)}>
                    {kpiData.tauxReussite.trend > 0 ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
                    {Math.abs(kpiData.tauxReussite.trend)}%
                  </Badge>
                </div>
                <p className="text-xs text-gray-500">vs {kpiData.tauxReussite.previous}% année précédente</p>
              </div>
            </CardContent>
          </Card>

          {/* Card 2: Moyenne Générale */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-500">Moyenne Générale</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="text-3xl font-bold">{kpiData.moyenneGenerale.value}/20</div>
                <div className="flex gap-1 h-12 items-end">
                  {kpiData.moyenneGenerale.distribution.map((val, idx) => (
                    <div 
                      key={idx} 
                      className="flex-1 bg-blue-500 rounded-t"
                      style={{ height: `${(val / 35) * 100}%` }}
                      title={`${val}% étudiants`}
                    />
                  ))}
                </div>
                <p className="text-xs text-gray-500">Distribution par tranche de notes</p>
              </div>
            </CardContent>
          </Card>

          {/* Card 3: Taux d'Abandon */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-500">Taux d&apos;Abandon</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-baseline justify-between">
                  <div className="text-3xl font-bold">{kpiData.tauxAbandon.value}%</div>
                  <Badge className={getStatusBadge(kpiData.tauxAbandon.value, kpiData.tauxAbandon.seuil, true)}>
                    {kpiData.tauxAbandon.value > kpiData.tauxAbandon.seuil ? <AlertTriangle className="h-3 w-3 mr-1" /> : <CheckCircle2 className="h-3 w-3 mr-1" />}
                    Seuil {kpiData.tauxAbandon.seuil}%
                  </Badge>
                </div>
                <div className="text-xs space-y-1">
                  <div className="flex justify-between"><span>L1: {kpiData.tauxAbandon.parNiveau.L1}%</span></div>
                  <div className="flex justify-between"><span>L2: {kpiData.tauxAbandon.parNiveau.L2}%</span></div>
                  <div className="flex justify-between"><span>L3: {kpiData.tauxAbandon.parNiveau.L3}%</span></div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Card 4: UE en Difficulté */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-500">UE en Difficulté</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="text-3xl font-bold text-red-600">{kpiData.ueDifficulte.count}</div>
                  <AlertTriangle className="h-8 w-8 text-red-600" />
                </div>
                <p className="text-xs text-gray-500">Taux d&apos;échec {'>'} 40%</p>
                <Button variant="link" className="p-0 h-auto text-blue-600">
                  Voir détails <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Section 2: Analyse par Filière */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Graphique Filières */}
          <Card>
            <CardHeader>
              <CardTitle>Taux de Réussite par Filière</CardTitle>
              <CardDescription>Objectif institutionnel: 80%</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <ComposedChart data={filiereData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" domain={[0, 100]} />
                  <YAxis dataKey="name" type="category" width={100} />
                  <Tooltip />
                  <Bar dataKey="taux" radius={[0, 8, 8, 0]}>
                    {filiereData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.taux >= entry.objectif ? '#22c55e' : entry.taux >= entry.objectif * 0.9 ? '#f97316' : '#ef4444'} />
                    ))}
                  </Bar>
                  <Line type="monotone" dataKey="objectif" stroke="#3b82f6" strokeWidth={2} strokeDasharray="5 5" dot={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Tableau Top 5 UE */}
          <Card>
            <CardHeader>
              <CardTitle>Top 5 UE avec Faible Taux de Réussite</CardTitle>
              <CardDescription>Unités nécessitant une intervention</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">#</TableHead>
                    <TableHead>UE</TableHead>
                    <TableHead>Enseignant</TableHead>
                    <TableHead className="text-right">Échec</TableHead>
                    <TableHead className="w-20">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {topUEDifficiles.map((ue) => (
                    <TableRow key={ue.rang}>
                      <TableCell className="font-medium">{ue.rang}</TableCell>
                      <TableCell>
                        <div className="font-medium">{ue.code}</div>
                        <div className="text-xs text-gray-500">{ue.intitule}</div>
                      </TableCell>
                      <TableCell className="text-sm">{ue.enseignant}</TableCell>
                      <TableCell className="text-right">
                        <Badge variant={ue.tauxEchec > 40 ? 'destructive' : 'secondary'}>
                          {ue.tauxEchec}%
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="ghost" size="sm" onClick={() => setSelectedUE(ue)}>
                              <ChevronRight className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>{ue.code} - {ue.intitule}</DialogTitle>
                              <DialogDescription>Actions d&apos;intervention</DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                              <div className="space-y-2">
                                <p><strong>Enseignant:</strong> {ue.enseignant}</p>
                                <p><strong>Taux d&apos;échec:</strong> <span className="text-red-600 font-bold">{ue.tauxEchec}%</span></p>
                                <p><strong>Étudiants concernés:</strong> {ue.etudiants}</p>
                              </div>
                              <div className="space-y-2">
                                <Button className="w-full justify-start" variant="outline">
                                  <BookOpen className="h-4 w-4 mr-2" />
                                  Organiser séance de soutien
                                </Button>
                                <Button className="w-full justify-start" variant="outline">
                                  <Mail className="h-4 w-4 mr-2" />
                                  Contacter enseignant pour analyse
                                </Button>
                                <Button className="w-full justify-start" variant="outline">
                                  <Target className="h-4 w-4 mr-2" />
                                  Consulter évaluations passées
                                </Button>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* Section 3: Assiduité */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* KPIs Assiduité */}
          <div className="lg:col-span-2 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Taux d&apos;Absentéisme Global</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="text-4xl font-bold text-red-600">12.3%</div>
                    <Badge variant="destructive" className="text-lg px-3 py-1">
                      <AlertTriangle className="h-4 w-4 mr-1" />
                      Au-dessus seuil
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Objectif: 10%</span>
                      <span className="font-medium">Écart: +2.3%</span>
                    </div>
                    <Progress value={123} max={100} className="h-3" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Étudiants à Risque</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="text-4xl font-bold text-red-600">114</div>
                    <Users className="h-8 w-8 text-red-600" />
                  </div>
                  <p className="text-sm text-gray-500">Ont dépassé le seuil d&apos;absences autorisées</p>
                  <Dialog open={showAtRiskStudents} onOpenChange={setShowAtRiskStudents}>
                    <DialogTrigger asChild>
                      <Button className="w-full" variant="destructive">
                        <AlertTriangle className="h-4 w-4 mr-2" />
                        Voir la liste complète
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-3xl">
                      <DialogHeader>
                        <DialogTitle>Étudiants à Risque - Absentéisme Critique</DialogTitle>
                        <DialogDescription>114 étudiants nécessitant une intervention</DialogDescription>
                      </DialogHeader>
                      <div className="max-h-96 overflow-y-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Étudiant</TableHead>
                              <TableHead>Niveau</TableHead>
                              <TableHead>Absences</TableHead>
                              <TableHead>Taux</TableHead>
                              <TableHead>Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {[...Array(10)].map((_, i) => (
                              <TableRow key={i}>
                                <TableCell className="font-medium">Étudiant {i + 1}</TableCell>
                                <TableCell>L{Math.floor(Math.random() * 3) + 1}</TableCell>
                                <TableCell>{Math.floor(Math.random() * 20) + 15}</TableCell>
                                <TableCell>
                                  <Badge variant="destructive">{(Math.random() * 15 + 15).toFixed(1)}%</Badge>
                                </TableCell>
                                <TableCell>
                                  <div className="flex gap-1">
                                    <Button size="sm" variant="outline">Convoquer</Button>
                                    <Button size="sm" variant="ghost">Justifier</Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Graphique Absentéisme */}
          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle>Absentéisme par Niveau/Promotion</CardTitle>
              <CardDescription>Ligne rouge: seuil acceptable (10%)</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={320}>
                <ComposedChart data={assiduiteParNiveau}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="niveau" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="taux" fill="#ef4444" name="Taux d'absentéisme (%)" radius={[8, 8, 0, 0]}>
                    {assiduiteParNiveau.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.taux > entry.seuil ? '#ef4444' : '#22c55e'} />
                    ))}
                  </Bar>
                  <Line type="monotone" dataKey="seuil" stroke="#dc2626" strokeWidth={2} strokeDasharray="5 5" name="Seuil acceptable" />
                </ComposedChart>
              </ResponsiveContainer>
              <div className="mt-4 grid grid-cols-5 gap-2 text-center text-sm">
                {assiduiteParNiveau.map((niveau) => (
                  <div key={niveau.niveau} className="p-2 bg-gray-50 rounded">
                    <div className="font-bold">{niveau.etudiants}</div>
                    <div className="text-xs text-gray-500">étudiants</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Section 4: Suivi Administratif */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Saisie des Notes */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Saisie des Notes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-2xl font-bold">67%</span>
                  <span className="text-sm text-gray-500">142/212 évaluations</span>
                </div>
                <Progress value={67} className="h-2" />
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Enseignants en retard</span>
                  <Badge variant="destructive">{enseignantsRetard.length}</Badge>
                </div>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {enseignantsRetard.map((ens, idx) => (
                    <div key={idx} className="text-xs p-2 bg-red-50 rounded border border-red-200">
                      <div className="font-medium">{ens.nom}</div>
                      <div className="text-gray-600">{ens.ue} - Retard: {ens.joursRetard}j</div>
                      <Button size="sm" variant="link" className="h-auto p-0 text-xs">
                        <Mail className="h-3 w-3 mr-1" />
                        Envoyer rappel
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Requêtes Étudiantes */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Requêtes Étudiantes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Badge variant="destructive" className="text-lg px-3 py-1">
                  {requetesEtudiantes.length}
                </Badge>
                <span className="text-sm">Non traitées {'>'}48h</span>
              </div>
              
              <div className="space-y-2 max-h-52 overflow-y-auto">
                {requetesEtudiantes.map((req) => (
                  <div key={req.id} className="p-3 bg-orange-50 rounded border border-orange-200">
                    <div className="font-medium text-sm">{req.etudiant}</div>
                    <div className="text-xs text-gray-600">{req.type}</div>
                    <div className="flex justify-between items-center mt-2">
                      <Badge variant="outline" className="text-xs">{req.heures}h</Badge>
                      <Button size="sm" variant="link" className="h-auto p-0 text-xs">
                        Traiter <ChevronRight className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Tâches Pédagogiques */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5" />
                Tâches Pédagogiques
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {tachesPedagogiques.map((tache) => (
                  <div 
                    key={tache.id}
                    className={`flex items-start gap-3 p-3 rounded border cursor-pointer transition-colors ${
                      tache.done 
                        ? 'bg-green-50 border-green-200' 
                        : tache.urgent 
                        ? 'bg-red-50 border-red-200' 
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <input 
                      type="checkbox" 
                      checked={tache.done}
                      className="mt-1"
                      readOnly
                    />
                    <div className="flex-1">
                      <div className={`text-sm ${tache.done ? 'line-through text-gray-500' : 'font-medium'}`}>
                        {tache.label}
                      </div>
                      {tache.urgent && !tache.done && (
                        <Badge variant="destructive" className="mt-1 text-xs">Urgent</Badge>
                      )}
                    </div>
                    {!tache.done && (
                      <ChevronRight className="h-4 w-4 text-gray-400" />
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Section 5: Calendrier */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Planning & Calendrier Académique
            </CardTitle>
            <CardDescription>Événements à venir</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {evenementsCalendrier.map((evt, idx) => (
                <div 
                  key={idx}
                  className={`p-4 rounded-lg border-2 cursor-pointer transition-all hover:shadow-md ${
                    evt.type === 'examen' 
                      ? 'border-blue-300 bg-blue-50' 
                      : evt.type === 'soutenance'
                      ? 'border-purple-300 bg-purple-50'
                      : 'border-green-300 bg-green-50'
                  }`}
                >
                  <div className="text-2xl font-bold mb-1">{evt.date}</div>
                  <Badge variant="outline" className="mb-2">
                    {evt.type.charAt(0).toUpperCase() + evt.type.slice(1)}
                  </Badge>
                  <div className="text-sm font-medium">{evt.titre}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
};

export default DashboardPerformance;