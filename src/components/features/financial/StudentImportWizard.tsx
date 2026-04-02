/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import * as XLSX from 'xlsx';
import {
  Upload, FileSpreadsheet, ChevronRight, ChevronLeft,
  Trash2, Search, AlertTriangle, CheckCircle2, Info,
  CircleAlert, RotateCcw, X, DollarSign,
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import StatCard from '@/components/cards/StatCard';
import InfoCard from '@/layout/InfoCard';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { showToast } from '@/components/ui/showToast';
import {
  parseBulkRecordAllocateBody,
  useFinancialBulkImport,
} from '@/hooks/feature/financial/useFinancialBulkImport';
import type { IBulkPaymentRecordedItem, IRecordDeposit } from '@/types/financialTypes';
// ─── Types ───────────────────────────────────────────────────────────────────

export interface StudentForMatching {
  user_code: string;
  first_name: string;
  last_name: string;
  student_number: string;
}

export interface PaymentImportRecord {
  student_user_code: string;
  student_number: string;
  first_name: string;
  last_name: string;
  amount: number;
}

type WizardStep = 'UPLOAD' | 'REVIEW' | 'IMPORTING' | 'RECAP';
type StepIndicatorPhase = 'UPLOAD' | 'REVIEW';
type RowStatus = 'matched' | 'not_in_system' | 'not_in_file';
type FilterTab = 'all' | 'matched' | 'not_in_system' | 'not_in_file';

interface ReviewRow {
  id: string;
  nameFromFile: string;
  amountStr: string;
  student: StudentForMatching | null;
  status: RowStatus;
  removed: boolean;
}

interface StudentImportWizardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  studentList: StudentForMatching[];
  /** Obligatoire pour enregistrer les versements (année académique courante / sélectionnée). */
  academicYearCode: string | undefined;
  onImportComplete?: () => void | Promise<void>;
  title?: string;
  description?: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function parseAmount(value: any): number {
  if (value === undefined || value === null || value === '') return 0;
  // raw: true → XLSX retourne directement un number pour les cellules numériques
  if (typeof value === 'number') return value < 0 ? 0 : value;
  // Fallback string : supprime espaces et virgules (séparateurs de milliers)
  const str = String(value).replace(/[\s,]/g, '');
  const n = parseFloat(str);
  return isNaN(n) || n < 0 ? 0 : n;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 0 }).format(value) + ' FCFA';
}

/** Normalisation pour comparaison de noms (tirets / apostrophes → espaces, puis lettres uniquement). */
function normalizeForMatch(s: string | null | undefined): string {
  if (!s) return '';
  return String(s)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[''`´]/g, ' ')
    .replace(/[-–—]/g, ' ')
    .replace(/[^a-z\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenizeForMatch(s: string): string[] {
  return normalizeForMatch(s).split(/\s+/).filter(Boolean).sort();
}

function tokensEqual(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((t, i) => t === b[i]);
}

/** Inclusion multiset : chaque jeton de small est compté dans big. */
function isMultisetSubset(small: string[], big: string[]): boolean {
  const counts = new Map<string, number>();
  for (const t of big) counts.set(t, (counts.get(t) ?? 0) + 1);
  for (const t of small) {
    const c = counts.get(t) ?? 0;
    if (c === 0) return false;
    counts.set(t, c - 1);
  }
  return true;
}

/** Un étudiant par user_code (l’API peut renvoyer plusieurs lignes / inscriptions). */
function dedupeStudentsByUserCode(list: StudentForMatching[]): StudentForMatching[] {
  const seen = new Set<string>();
  const out: StudentForMatching[] = [];
  for (const s of list) {
    const code = s.user_code?.trim();
    if (!code || seen.has(code)) continue;
    seen.add(code);
    out.push(s);
  }
  return out;
}

function findMatchingStudent(nameFromFile: string, studentList: StudentForMatching[]): StudentForMatching | null {
  const raw = String(nameFromFile).trim();
  if (!raw) return null;

  // Correspondance par matricule (alphanumérique uniquement, insensible aux séparateurs)
  const matriculeKey = (v: string) => String(v).replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  const fileMatKey = matriculeKey(raw);
  // Exiger au moins un chiffre pour éviter de confondre avec un prénom court en majuscules
  if (fileMatKey.length >= 4 && /^[A-Z0-9]+$/.test(fileMatKey) && /[0-9]/.test(fileMatKey)) {
    const byNumber = studentList.find(
      st => st.student_number && matriculeKey(st.student_number) === fileMatKey
    );
    if (byNumber) return byNumber;
  }

  const fileStr = normalizeForMatch(raw);
  if (!fileStr) return null;
  const fileTokens = tokenizeForMatch(raw);

  for (const s of studentList) {
    const fn = normalizeForMatch(s.first_name);
    const ln = normalizeForMatch(s.last_name);
    const candidates = [`${fn} ${ln}`, `${ln} ${fn}`, fn, ln]
      .map(c => c.replace(/\s+/g, ' ').trim())
      .filter(Boolean);
    if (candidates.includes(fileStr)) return s;
  }

  for (const s of studentList) {
    const st = tokenizeForMatch(`${s.first_name} ${s.last_name}`);
    if (st.length && tokensEqual(fileTokens, st)) return s;
  }

  // Fichier sans second prénom dans le SI : ex. "Dupont Jean" vs "Jean Pierre Dupont"
  if (fileTokens.length >= 2) {
    let best: StudentForMatching | null = null;
    let bestExtra = Infinity;
    for (const s of studentList) {
      const st = tokenizeForMatch(`${s.first_name} ${s.last_name}`);
      if (st.length < fileTokens.length) continue;
      if (!isMultisetSubset(fileTokens, st)) continue;
      const extra = st.length - fileTokens.length;
      if (extra < bestExtra) {
        bestExtra = extra;
        best = s;
      }
    }
    if (best) return best;
  }

  return null;
}

// ─── Step indicator ───────────────────────────────────────────────────────────

function StepIndicator({ step }: { step: StepIndicatorPhase }) {
  const steps = [
    { id: 'UPLOAD' as const, label: 'Configuration' },
    { id: 'REVIEW' as const, label: 'Vérification' },
  ];
  const current = steps.findIndex(s => s.id === step);

  return (
    <div className="flex items-center gap-0 mb-6">
      {steps.map((s, i) => (
        <React.Fragment key={s.id}>
          <div className="flex items-center gap-2">
            <div className={[
              'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors',
              i < current ? 'bg-blue-600 text-white' :
              i === current ? 'bg-blue-600 text-white ring-4 ring-blue-100' :
              'bg-gray-100 text-gray-400',
            ].join(' ')}>
              {i < current ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
            </div>
            <span className={[
              'text-sm font-medium',
              i === current ? 'text-blue-700' : i < current ? 'text-gray-500' : 'text-gray-400',
            ].join(' ')}>
              {s.label}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div className={[
              'flex-1 h-px mx-3 transition-colors',
              i < current ? 'bg-blue-600' : 'bg-gray-200',
            ].join(' ')} />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

// ─── Status badge ─────────────────────────────────────────────────────────────

function StatusBadge({ status, removed }: { status: RowStatus; removed: boolean }) {
  if (removed) return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-400">
      <X className="h-3 w-3" /> Ignoré
    </span>
  );
  if (status === 'matched') return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
      <CheckCircle2 className="h-3 w-3" /> Correspondant
    </span>
  );
  if (status === 'not_in_system') return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-700">
      <CircleAlert className="h-3 w-3" /> Introuvable
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-600">
      <Info className="h-3 w-3" /> Sans versement
    </span>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function StudentImportWizard({
  open,
  onOpenChange,
  studentList,
  academicYearCode,
  onImportComplete,
  title = 'Import des versements',
  description = 'Importez un relevé CSV ou Excel pour enregistrer en masse les versements des frais de scolarité.',
}: StudentImportWizardProps) {
  const { importBulkPayments, importProgress, isImporting } = useFinancialBulkImport();
  const [step, setStep] = useState<WizardStep>('UPLOAD');
  const [file, setFile] = useState<File | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<any[][]>([]);
  const [nameCol, setNameCol] = useState<string>('');
  const [amountCol, setAmountCol] = useState<string>('');
  const [reviewRows, setReviewRows] = useState<ReviewRow[]>([]);
  const [filterTab, setFilterTab] = useState<FilterTab>('all');
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string>('');
  const [recapItems, setRecapItems] = useState<IBulkPaymentRecordedItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => { if (!open) resetAll(); }, [open]);

  const resetAll = () => {
    setStep('UPLOAD');
    setFile(null);
    setHeaders([]);
    setRawRows([]);
    setNameCol('');
    setAmountCol('');
    setReviewRows([]);
    setFilterTab('all');
    setSearch('');
    setError('');
    setRecapItems([]);
  };

  const handleDialogOpenChange = (next: boolean) => {
    if (!next && isImporting) return;
    onOpenChange(next);
  };

  const lockDialogInteractions = isImporting || step === 'IMPORTING';

  // ── File parsing ────────────────────────────────────────────────────────────

  const processWorkbook = (wb: XLSX.WorkBook) => {
    const ws = wb.Sheets[wb.SheetNames[0]];
    const jsonData = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: "" }) as any[][];

    if (jsonData.length < 2) {
      setError("Le fichier ne contient pas assez de données (au moins une ligne d'en-tête requise).");
      return;
    }

    const hdrs = jsonData[0].map((h: any) => String(h ?? '').trim());
    const rows = jsonData.slice(1).filter(r => r.some((c: any) => c !== '' && c !== undefined));

    setHeaders(hdrs);
    setRawRows(rows);
    setError('');

    const nameIdx = hdrs.findIndex(h => /nom|pr[eé]nom|[eé]tudiant|name|student/i.test(h));
    const amtIdx  = hdrs.findIndex(h => /versement|montant|amount|paiement|payment/i.test(h));
    if (nameIdx >= 0) setNameCol(hdrs[nameIdx]);
    if (amtIdx  >= 0) setAmountCol(hdrs[amtIdx]);
  };

  const handleFile = (f: File) => {
    setError('');
    setFile(f);
    const isCsv = f.name.toLowerCase().endsWith('.csv');
    const reader = new FileReader();
    if (isCsv) {
      reader.onload = ev => {
        try { processWorkbook(XLSX.read(ev.target?.result as string, { type: 'string' })); }
        catch { setError('Erreur de lecture du fichier CSV.'); }
      };
      reader.readAsText(f, 'UTF-8');
    } else {
      reader.onload = ev => {
        try { processWorkbook(XLSX.read(new Uint8Array(ev.target?.result as ArrayBuffer), { type: 'array' })); }
        catch { setError('Erreur de lecture du fichier Excel.'); }
      };
      reader.readAsArrayBuffer(f);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) handleFile(e.target.files[0]);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f && (f.name.match(/\.(xlsx|xls|csv)$/i))) handleFile(f);
  };

  // ── Build review rows ───────────────────────────────────────────────────────

  const buildReviewRows = () => {
    if (!nameCol || !amountCol) {
      setError('Veuillez sélectionner les colonnes Noms et Prénoms et Versement.');
      return;
    }
    const nameIdx = headers.indexOf(nameCol);
    const amtIdx  = headers.indexOf(amountCol);
    const students = dedupeStudentsByUserCode(studentList);

    const fileRows: ReviewRow[] = rawRows
      .map((row, i) => {
        const nameFromFile = String(row[nameIdx] ?? '').trim();
        if (!nameFromFile) return null;
        const student = findMatchingStudent(nameFromFile, students);
        const amount  = parseAmount(row[amtIdx]);
        return {
          id: `file-${i}`,
          nameFromFile,
          amountStr: amount > 0 ? String(amount) : '',
          student,
          status: (student ? 'matched' : 'not_in_system') as RowStatus,
          removed: false,
        };
      })
      .filter((r): r is ReviewRow => r !== null);

    // Étudiants du système absents du fichier
    const matchedUserCodes = new Set(
      fileRows.filter(r => r.student).map(r => r.student!.user_code)
    );
    const missingRows: ReviewRow[] = students
      .filter(s => !matchedUserCodes.has(s.user_code))
      .map(s => ({
        id: `sys-${s.user_code}`,
        nameFromFile: `${s.last_name} ${s.first_name}`,
        amountStr: '',
        student: s,
        status: 'not_in_file' as RowStatus,
        removed: false,
      }));

    setReviewRows([...fileRows, ...missingRows]);
    setFilterTab('all');
    setSearch('');
    setError('');
    setStep('REVIEW');
  };

  // ── Row mutations ───────────────────────────────────────────────────────────

  const updateAmount = (id: string, value: string) => {
    setReviewRows(prev => prev.map(r => r.id === id ? { ...r, amountStr: value } : r));
  };

  const toggleRemove = (id: string) => {
    setReviewRows(prev => prev.map(r => r.id === id ? { ...r, removed: !r.removed } : r));
  };

  const removeAllUnmatched = () => {
    setReviewRows(prev => prev.map(r =>
      r.status === 'not_in_system' ? { ...r, removed: true } : r
    ));
  };

  // ── Submit ──────────────────────────────────────────────────────────────────

  const handleSubmit = async () => {
    const records: PaymentImportRecord[] = reviewRows
      .filter(r => !r.removed && r.status === 'matched' && r.student && parseAmount(r.amountStr) > 0)
      .map(r => ({
        student_user_code: r.student!.user_code,
        student_number: r.student!.student_number,
        first_name: r.student!.first_name,
        last_name: r.student!.last_name,
        amount: parseAmount(r.amountStr),
      }));

    if (records.length === 0) {
      setError('Aucun versement valide à importer. Vérifiez que les montants sont renseignés et supérieurs à 0.');
      return;
    }
    if (!academicYearCode) {
      showToast({
        variant: 'warning-solid',
        message: 'Année académique',
        description: "Sélectionnez une année académique avant d'importer des versements.",
        position: 'top-center',
      });
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    const payload: IRecordDeposit[] = records.map((record) => ({
      student_user_code: record.student_user_code,
      amount: record.amount,
      payment_date: today,
      reference: '',
      payment_method: 'CASH',
    }));

    setError('');
    setStep('IMPORTING');
    try {
      const result = await importBulkPayments({ payload, academicYearCode });
      if (result.code !== 'success') {
        const msg = result.error || "Les versements n'ont pas pu être enregistrés";
        setError(msg);
        showToast({ variant: 'error-solid', message: 'Import', description: msg, position: 'top-center' });
        setStep('REVIEW');
        return;
      }
      const body = parseBulkRecordAllocateBody(result.data) ?? [];
      setRecapItems(body);
      setStep('RECAP');
      await onImportComplete?.();
      showToast({
        variant: 'success-solid',
        message: 'Import réussi',
        description:
          body.length > 0
            ? `${body.length} ligne(s) retournée(s) par le serveur.`
            : `${records.length} versement(s) enregistré(s).`,
        position: 'top-center',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erreur lors de l’enregistrement des versements';
      setError(msg);
      showToast({ variant: 'error-solid', message: 'Import', description: msg, position: 'top-center' });
      setStep('REVIEW');
    }
  };

  // ── Derived stats ───────────────────────────────────────────────────────────

  const stats = useMemo(() => {
    const matched = reviewRows.filter(r => r.status === 'matched' && !r.removed);
    const unknown = reviewRows.filter(r => r.status === 'not_in_system' && !r.removed);
    const missing = reviewRows.filter(r => r.status === 'not_in_file');
    const importable = matched.filter(r => parseAmount(r.amountStr) > 0);
    const totalAmount = importable.reduce((sum, r) => sum + parseAmount(r.amountStr), 0);
    return { matched: matched.length, unknown: unknown.length, missing: missing.length, importable: importable.length, totalAmount };
  }, [reviewRows]);

  const filteredRows = useMemo(() => {
    let rows = reviewRows;
    if (filterTab === 'matched') rows = rows.filter(r => r.status === 'matched');
    else if (filterTab === 'not_in_system') rows = rows.filter(r => r.status === 'not_in_system');
    else if (filterTab === 'not_in_file') rows = rows.filter(r => r.status === 'not_in_file');

    if (search.trim()) {
      const q = search.toLowerCase();
      rows = rows.filter(r =>
        r.nameFromFile.toLowerCase().includes(q) ||
        (r.student?.student_number ?? '').toLowerCase().includes(q)
      );
    }
    return rows;
  }, [reviewRows, filterTab, search]);

  const tabCounts = useMemo(() => ({
    all: reviewRows.length,
    matched: reviewRows.filter(r => r.status === 'matched').length,
    not_in_system: reviewRows.filter(r => r.status === 'not_in_system').length,
    not_in_file: reviewRows.filter(r => r.status === 'not_in_file').length,
  }), [reviewRows]);

  const studentByUserCode = useMemo(() => {
    const list = dedupeStudentsByUserCode(studentList);
    return new Map(list.map((s) => [s.user_code, s]));
  }, [studentList]);

  const resolveStudentForRecap = useCallback(
    (key: string) => studentByUserCode.get(key),
    [studentByUserCode]
  );

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <Dialog open={open} onOpenChange={handleDialogOpenChange}>
      <DialogContent
        showCloseButton={!lockDialogInteractions}
        onEscapeKeyDown={(e) => {
          if (lockDialogInteractions) e.preventDefault();
        }}
        onPointerDownOutside={(e) => {
          if (lockDialogInteractions) e.preventDefault();
        }}
        onInteractOutside={(e) => {
          if (lockDialogInteractions) e.preventDefault();
        }}
        className="flex flex-col md:min-w-4xl max-h-[95vh] p-0 gap-0 overflow-hidden"
      >
        <DialogHeader className="shrink-0 p-4 border-b border-slate-200 bg-slate-50 z-10">
          <DialogTitle className="text-lg font-semibold">
            {step === 'IMPORTING'
              ? 'Import en cours'
              : step === 'RECAP'
                ? 'Récapitulatif de l’import'
                : title}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {step === 'IMPORTING'
              ? 'Ne fermez pas cette fenêtre : l’enregistrement des versements est en cours sur le serveur.'
              : step === 'RECAP'
                ? 'Détail des paiements enregistrés et de l’allocation renvoyée par le système.'
                : description}
          </DialogDescription>
        </DialogHeader>

        {/* Scrollable body — min-h-0 pour que le pied de page reste visible dans max-h */}
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5 space-y-5">

          {(step === 'UPLOAD' || step === 'REVIEW') && (
            <StepIndicator step={step} />
          )}

          {/* ══ STEP 1 ══════════════════════════════════════════════════════ */}
          {step === 'UPLOAD' && (
            <div className="space-y-5">
              {!file ? (
                <div
                  onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={[
                    'border-2 border-dashed rounded-xl p-12 text-center transition-colors cursor-pointer',
                    isDragging ? 'border-blue-400 bg-blue-50' : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50',
                  ].join(' ')}
                >
                  <input
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={handleInputChange}
                    className="hidden"
                    id="payment-file-upload"
                  />
                  <label htmlFor="payment-file-upload" className="cursor-pointer">
                    <div className="mx-auto mb-4 w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center">
                      <Upload className="h-7 w-7 text-blue-600" />
                    </div>
                    <p className="font-semibold text-gray-800 mb-1">Déposez votre fichier ici</p>
                    <p className="text-sm text-gray-500 mb-3">ou cliquez pour parcourir</p>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-100 text-xs text-gray-500 font-medium">
                      .xlsx · .xls · .csv
                    </span>
                  </label>
                </div>
              ) : (
                <>
                  {/* File card */}
                  <div className="flex items-center gap-4 p-4 rounded-xl border bg-blue-50/50 border-blue-100">
                    <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center shrink-0">
                      <FileSpreadsheet className="h-5 w-5 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{file.name}</p>
                      <p className="text-sm text-gray-500">{rawRows.length} lignes de données détectées</p>
                    </div>
                    <Button variant="ghost" size="icon" onClick={resetAll} className="shrink-0 text-gray-400 hover:text-gray-600">
                      <X className="h-4 w-4" />
                    </Button>
                  </div>

                  {/* Column mapping */}
                  {headers.length > 0 && (
                    <div className="rounded-xl border p-5 space-y-4">
                      <div>
                        <p className="font-semibold text-gray-800 text-sm mb-0.5">Correspondance des colonnes</p>
                        <p className="text-xs text-gray-500">Associez les colonnes de votre fichier aux champs requis par le système.</p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
                            Colonne Noms et Prénoms
                            <span className="text-red-500">*</span>
                            {nameCol && <span className="text-xs text-green-600 font-normal">· Auto-détecté</span>}
                          </label>
                          <Select value={nameCol} onValueChange={setNameCol}>
                            <SelectTrigger className={nameCol ? 'border-green-300 bg-green-50/40' : ''}>
                              <SelectValue placeholder="Choisir une colonne…" />
                            </SelectTrigger>
                            <SelectContent>
                              {headers.map((h, i) => (
                                <SelectItem key={i} value={h || `__col_${i}`}>
                                  {h || `(colonne ${i + 1})`}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
                            Colonne Versement
                            <span className="text-red-500">*</span>
                            {amountCol && <span className="text-xs text-green-600 font-normal">· Auto-détecté</span>}
                          </label>
                          <Select value={amountCol} onValueChange={setAmountCol}>
                            <SelectTrigger className={amountCol ? 'border-green-300 bg-green-50/40' : ''}>
                              <SelectValue placeholder="Choisir une colonne…" />
                            </SelectTrigger>
                            <SelectContent>
                              {headers.map((h, i) => (
                                <SelectItem key={i} value={h || `__col_${i}`}>
                                  {h || `(colonne ${i + 1})`}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      {/* Preview */}
                      {nameCol && amountCol && (
                        <div className="pt-1">
                          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Aperçu — 5 premières lignes</p>
                          <div className="rounded-lg border overflow-hidden">
                            <table className="w-full text-sm">
                              <thead>
                                <tr className="bg-gray-50 border-b">
                                  <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Noms et Prénoms</th>
                                  <th className="px-4 py-2.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">Versement</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-gray-100">
                                {rawRows.slice(0, 5).map((row, i) => {
                                  const nIdx = headers.indexOf(nameCol);
                                  const aIdx = headers.indexOf(amountCol);
                                  return (
                                    <tr key={i} className="hover:bg-gray-50">
                                      <td className="px-4 py-2.5 text-xs text-gray-700">{String(row[nIdx] ?? '—')}</td>
                                      <td className="px-4 py-2.5 text-right text-gray-700 font-medium">{String(row[aIdx] ?? '—')}</td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* ══ STEP 2 ══════════════════════════════════════════════════════ */}
          {step === 'REVIEW' && (
            <div className="space-y-3">

              <div className="space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <StatCard
                    compact
                    variant="success"
                    title="Prêts à importer"
                    value={stats.importable}
                    icon={CheckCircle2}
                    className="p-2.5"
                  >
                    {stats.matched} correspondants au total
                  </StatCard>
                  <StatCard
                    compact
                    variant="warning"
                    title="Introuvables"
                    value={stats.unknown}
                    icon={AlertTriangle}
                    className="p-2.5"
                  >
                    Absents du système
                  </StatCard>
                  <StatCard
                    compact
                    variant="info"
                    title="Montant total (FCFA)"
                    value={new Intl.NumberFormat('fr-FR').format(stats.totalAmount)}
                    icon={DollarSign}
                    className="p-2.5"
                  >
                    À encaisser
                  </StatCard>
                </div>

                {stats.unknown > 0 && (
                  <InfoCard
                    compact
                    variant="warning"
                    icon={AlertTriangle}
                    className='p-2.5'
                    title="Noms non reconnus"
                    value={
                      <span className="text-sm leading-snug">
                        <span className="font-semibold text-slate-800">{stats.unknown} nom(s)</span>
                        {' '}du fichier ne correspondent à aucun étudiant du système et seront ignorés à l&apos;import.
                      </span>
                    }
                  >
                    <button
                      type="button"
                      onClick={removeAllUnmatched}
                      className="text-sm underline font-medium text-amber-900/80 hover:text-amber-950"
                    >
                      Supprimer tous les introuvables
                    </button>
                  </InfoCard>
                )}
              </div>

              {/* Filters + search */}
              <div className="flex flex-col sm:flex-row gap-3">
                <Tabs value={filterTab} onValueChange={v => setFilterTab(v as FilterTab)} className="flex-1">
                  <TabsList className="h-9 p-1 w-full sm:w-auto">
                    <TabsTrigger value="all" className="text-xs h-7 px-3">
                      Tous <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-gray-200 text-gray-600 text-xs font-bold">{tabCounts.all}</span>
                    </TabsTrigger>
                    <TabsTrigger value="matched" className="text-xs h-7 px-3">
                      Correspondants <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-green-100 text-green-700 text-xs font-bold">{tabCounts.matched}</span>
                    </TabsTrigger>
                    <TabsTrigger value="not_in_system" className="text-xs h-7 px-3">
                      Introuvables <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-orange-100 text-orange-600 text-xs font-bold">{tabCounts.not_in_system}</span>
                    </TabsTrigger>
                    <TabsTrigger value="not_in_file" className="text-xs h-7 px-3">
                      Sans versement <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-blue-50 text-blue-600 text-xs font-bold">{tabCounts.not_in_file}</span>
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
                <div className="relative sm:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                  <Input
                    placeholder="Rechercher par nom ou matricule…"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="pl-8 h-9 text-sm"
                  />
                </div>
              </div>

              {/* Table */}
              <div className="rounded-xl border overflow-hidden">
                {/* Fixed-height scrollable body */}
                <div className="overflow-y-auto" style={{ maxHeight: '360px' }}>
                  <table className="w-full text-sm">
                    <thead className="sticky top-0 z-10 bg-gray-50 border-b">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide w-32">Statut</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Noms et Prénoms (fichier)</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Étudiant correspondant</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide w-28">Matricule</th>
                        <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide w-44">Versement (FCFA)</th>
                        <th className="px-4 py-3 w-12"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredRows.length === 0 && (
                        <tr>
                          <td colSpan={6} className="px-4 py-12 text-center text-sm text-gray-400">
                            Aucun résultat{search ? ` pour "${search}"` : ''}
                          </td>
                        </tr>
                      )}
                      {filteredRows.map(row => (
                        <tr
                          key={row.id}
                          className={[
                            'transition-colors',
                            row.removed ? 'opacity-40 bg-gray-50' : 'hover:bg-gray-50/50',
                          ].join(' ')}
                        >
                          <td className="px-4 py-2.5">
                            <StatusBadge status={row.status} removed={row.removed} />
                          </td>
                          <td className="px-4 py-2.5 text-sm text-gray-800">
                            {row.nameFromFile}
                          </td>
                          <td className="px-4 py-2.5">
                            {row.student ? (
                              <span className="font-medium text-gray-900">
                                {row.student.last_name} {row.student.first_name}
                              </span>
                            ) : (
                              <span className="text-gray-400 italic text-xs">Non trouvé dans le système</span>
                            )}
                          </td>
                          <td className="px-4 py-2.5">
                            <span className="font-mono text-xs text-gray-600 bg-gray-100 px-2 py-0.5 rounded">
                              {row.student?.student_number ?? '—'}
                            </span>
                          </td>
                          <td className="px-4 py-2.5">
                            {row.status === 'matched' && !row.removed ? (
                              <Input
                                type="number"
                                value={row.amountStr}
                                onChange={e => updateAmount(row.id, e.target.value)}
                                className="h-8 text-right text-sm w-full"
                                placeholder="0"
                                min={0}
                              />
                            ) : (
                              <span className="block text-right text-gray-400 text-sm pr-1">—</span>
                            )}
                          </td>
                          <td className="px-2 py-2.5 text-center">
                            {row.status !== 'not_in_file' && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => toggleRemove(row.id)}
                                className={[
                                  'h-7 w-7',
                                  row.removed
                                    ? 'text-blue-400 hover:text-blue-600 hover:bg-blue-50'
                                    : 'text-gray-300 hover:text-red-500 hover:bg-red-50',
                                ].join(' ')}
                                title={row.removed ? 'Restaurer' : 'Ignorer'}
                              >
                                {row.removed
                                  ? <RotateCcw className="h-3.5 w-3.5" />
                                  : <Trash2 className="h-3.5 w-3.5" />
                                }
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Table footer summary */}
                <div className="px-4 py-2.5 border-t bg-gray-50 flex items-center justify-between text-xs text-gray-500">
                  <span>{filteredRows.length} ligne(s) affichée(s)</span>
                  <span className="font-medium text-gray-700">
                    Total à importer : <span className="text-blue-700 font-semibold">{formatCurrency(stats.totalAmount)}</span>
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Import en cours — vue pleine hauteur, progression en bas */}
          {step === 'IMPORTING' && (
            <div className="flex min-h-[320px] flex-col justify-between gap-8 py-4">
              <div className="flex flex-1 flex-col items-center justify-center text-center space-y-3">
                <div className="h-12 w-12 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin" />
                <p className="text-base font-medium text-gray-900">Traitement du lot de versements…</p>
                <p className="max-w-md text-sm text-muted-foreground">
                  Communication avec le service financier. La fermeture de cette fenêtre interromprait l’opération.
                </p>
              </div>
              <div className="space-y-3 rounded-xl border border-blue-100 bg-blue-50/90 px-5 py-4">
                <div className="flex items-center justify-between text-sm font-medium text-blue-950">
                  <span>Progression</span>
                  <span>{Math.min(100, Math.round(importProgress))} %</span>
                </div>
                <Progress
                  value={Math.min(100, Math.round(importProgress))}
                  className="h-3 bg-blue-200/60"
                />
                <p className="text-xs text-blue-900/75">
                  Barre indicative : elle se complète à la réception de la réponse du serveur.
                </p>
              </div>
            </div>
          )}

          {/* Récap API (body) */}
          {step === 'RECAP' && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 rounded-lg border border-green-100 bg-green-50/80 px-4 py-3">
                <CheckCircle2 className="h-8 w-8 shrink-0 text-green-600" />
                <div>
                  <p className="font-semibold text-gray-900">Import terminé</p>
                  <p className="text-sm text-gray-600">
                    {recapItems.length} enregistrement(s) dans la réponse serveur
                    {recapItems.length > 0 && (
                      <>
                        {' '}
                        — total mouvementé :{' '}
                        <span className="font-medium text-gray-800">
                          {formatCurrency(
                            recapItems.reduce(
                              (sum, row) => sum + row.creditToAllocate + row.allocated_amount,
                              0
                            )
                          )}
                        </span>
                      </>
                    )}
                  </p>
                </div>
              </div>

              {recapItems.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Le serveur n’a pas renvoyé de détail ligne par ligne ; les versements peuvent néanmoins avoir été pris en compte.
                </p>
              ) : (
                <div className="rounded-xl border overflow-hidden">
                  <div className="max-h-[360px] overflow-y-auto">
                    <table className="w-full text-sm">
                      <thead className="sticky top-0 z-10 border-b bg-gray-50">
                        <tr>
                          <th className="px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                            Étudiant
                          </th>
                          <th className="px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                            Matricule
                          </th>
                          <th className="px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                            Code paiement
                          </th>
                          <th className="px-3 py-2.5 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                            Crédit à affecter
                          </th>
                          <th className="px-3 py-2.5 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                            Alloué
                          </th>
                          <th className="px-3 py-2.5 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                            Total
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {recapItems.map((row) => {
                          const st = resolveStudentForRecap(row.key);
                          const total = row.creditToAllocate + row.allocated_amount;
                          return (
                            <tr key={`${row.key}-${row.paymentCode}`} className="hover:bg-gray-50/50">
                              <td className="px-3 py-2 text-gray-900">
                                {st ? `${st.last_name} ${st.first_name}` : row.key}
                              </td>
                              <td className="px-3 py-2 font-mono text-xs text-gray-600">
                                {st?.student_number ?? '—'}
                              </td>
                              <td className="px-3 py-2 font-mono text-xs text-gray-700">{row.paymentCode}</td>
                              <td className="px-3 py-2 text-right tabular-nums">
                                {formatCurrency(row.creditToAllocate)}
                              </td>
                              <td className="px-3 py-2 text-right tabular-nums">
                                {formatCurrency(row.allocated_amount)}
                              </td>
                              <td className="px-3 py-2 text-right font-medium tabular-nums text-blue-800">
                                {formatCurrency(total)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Error (hors phase IMPORTING pour ne pas masquer le spinner) */}
          {error && step !== 'IMPORTING' && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </div>

        {/* Footer — flex-row explicite pour éviter que justify-end du DialogFooter ne masque les actions */}
        <DialogFooter className="shrink-0 w-full flex-row flex-wrap items-center gap-2 border-t bg-background px-6 py-4 sm:justify-between">
          {step === 'RECAP' ? (
            <div className="flex w-full justify-end">
              <Button type="button" variant="info" onClick={() => onOpenChange(false)}>
                Fermer
              </Button>
            </div>
          ) : step === 'IMPORTING' ? (
            <p className="w-full text-center text-xs text-muted-foreground">
              Veuillez patienter…
            </p>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={lockDialogInteractions}
              >
                Annuler
              </Button>
              <div className="flex min-w-0 flex-1 flex-wrap items-center justify-end gap-2">
                {step === 'UPLOAD' && file && headers.length > 0 && (
                  <Button type="button" variant="info" onClick={buildReviewRows} disabled={!nameCol || !amountCol}>
                    Continuer
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                )}

                {step === 'REVIEW' && (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setStep('UPLOAD')}
                      disabled={lockDialogInteractions}
                    >
                      <ChevronLeft className="mr-1 h-4 w-4" />
                      Retour
                    </Button>
                    <Button
                      type="button"
                      variant="info"
                      onClick={handleSubmit}
                      disabled={isImporting || stats.importable === 0}
                      className="min-w-40"
                    >
                      {`Importer ${stats.importable} versement(s)`}
                    </Button>
                  </>
                )}
              </div>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
