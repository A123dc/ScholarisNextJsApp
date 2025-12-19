
"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { DatePicker } from '@/components/DatePicker';
import { Loader2 } from 'lucide-react'; 
import { IUpdateJobOfferBody }from '@/types/recrutementTypes';

// Assurez-vous d'avoir les imports pour vos constantes
import { CONTRACT_OPTIONS, STATUS_OPTIONS, RequiredDocumentCode } from '@/constant';

// --- Utilitaires de Constantes ---
const DOCUMENT_OPTIONS = Object.entries(RequiredDocumentCode).map(([key, value]) => ({
    label: key.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase()),
    code: value,
}));

// --- Définition des Props ---
interface DialogUpdateJobProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    // L'objet 'job' est OBLIGATOIRE pour la mise à jour, donc nous ne permettons pas 'null'.
    jobToUpdate: IUpdateJobOfferBody; 
    onSave: (data: IUpdateJobOfferBody) => void;
}

// Champs requis pour la validation (ceux qui ne sont pas inclus dans le payload de base)
type RequiredFields = 'job_title' | 'contract_type_code' | 'deadline' | 'job_description';

const DialogUpdateJob: React.FC<DialogUpdateJobProps> = ({ open, onOpenChange, jobToUpdate, onSave }) => {

    // Fonction utilitaire pour accéder aux champs additionnels s'ils existent (par défaut)
    const getDynamicValue = (key: string, defaultValue: unknown): unknown => {
        const dynamicJob = jobToUpdate as { [key: string]: unknown };
        return dynamicJob?.[key] ?? defaultValue;
    };

    // --- State du Formulaire ---
    // Initialisation avec les données EXISTANTES du jobToUpdate
    const [formData, setFormData] = useState<IUpdateJobOfferBody & {
        [key: string]: unknown,
    }>(() => {
        const initialRequirementsText = jobToUpdate.requirements || '';

        const existingDocumentCodes = Array.isArray(jobToUpdate.required_document_codes) 
            ? jobToUpdate.required_document_codes 
            : [];
        
        // Initialiser tous les champs avec les données existantes
        return {
            offer_code: jobToUpdate.offer_code,
            offer_status: jobToUpdate.offer_status || 'INACTIVE',
            job_title: jobToUpdate.job_title || '',
            contract_type_code: jobToUpdate.contract_type_code || CONTRACT_OPTIONS[0].code,
            deadline: jobToUpdate.deadline || '',
            job_description: jobToUpdate.job_description || '',
            remuneration: jobToUpdate.remuneration ?? 0,
            requirements: initialRequirementsText, 
           required_document_codes: existingDocumentCodes,

            // Champs additionnels (si non inclus dans l'interface IUpdateJobOfferBody, mais gérés par l'interface dynamique)
            location: getDynamicValue('location', 'Yaoundé, Cameroun'),
            experience: getDynamicValue('experience', '1-3 ans'),
            department: getDynamicValue('department', 'Département Infirmier'),
        };
    });

    const [formErrors, setFormErrors] = useState<Partial<Record<RequiredFields, string>>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    // --- Gestion des Changements de Champ ---
    const updateField = (field: string, value: string | Date | undefined) => {
        setFormErrors(prev => ({ ...prev, [field as RequiredFields]: undefined })); 

        if (value instanceof Date) {
            setFormData(prev => ({ ...prev, [field]: value.toISOString().split('T')[0] }));
        } else if (typeof value === 'string') {
            if (field === 'remuneration') {
                // S'assurer que la rémunération est bien un nombre, même si elle vient d'une entrée de type 'text'
                const numericValue = parseInt(value) || 0; 
                setFormData(prev => ({ ...prev, [field]: numericValue }));
            } else {
                setFormData(prev => ({ ...prev, [field]: value }));
            }
        }
    };
    
    // --- Gestion des Documents Requis ---
    const handleDocumentCodeChange = (code: RequiredDocumentCode, isChecked: boolean) => {
        const currentCodes = formData.required_document_codes as string[];
        
        if (isChecked) {
            if (!currentCodes.includes(code)) {
                setFormData(prev => ({ 
                    ...prev, 
                    required_document_codes: [...currentCodes, code] 
                }));
            }
        } else {
            setFormData(prev => ({ 
                ...prev, 
                required_document_codes: currentCodes.filter(c => c !== code) 
            }));
        }
    };


    // --- Soumission du Formulaire ---
    const handleSubmit = async () => {

        const newErrors: Partial<Record<RequiredFields, string>> = {};

        if (!formData.job_title) newErrors.job_title = "Le titre du poste est requis.";
        if (!formData.contract_type_code) newErrors.contract_type_code = "Le type de contrat est requis.";
        if (!formData.deadline) newErrors.deadline = "La date limite est requise.";
        if (!formData.job_description) newErrors.job_description = "La description du poste est requise.";

        setFormErrors(newErrors);

        if (Object.keys(newErrors).length > 0) {
            console.log("Validation Failed", newErrors);
            return; 
        }

        setIsSubmitting(true);

        try {
            // Séparer les champs additionnels qui ne font pas partie du payload de l'API
            const {
                location,
                experience,
                department,
                ...dataToSubmit // Ceci contient tous les champs de IUpdateJobOfferBody + offer_code
            } = formData;

            const cleanedRequiredDocumentCodes = dataToSubmit.required_document_codes.map(code => {
                return (code as string)
                .replace(/\[|\]|"/g, '') 
                .trim(); 
                }).filter(code => code.length > 0); 
                            // Assurer le bon type pour le payload final
           const finalPayload: IUpdateJobOfferBody = {
                offer_code: dataToSubmit.offer_code, // Clé essentielle pour l'update 
                required_document_codes: cleanedRequiredDocumentCodes, 
                requirements: dataToSubmit.requirements as string, 
                    offer_status: dataToSubmit.offer_status as string,
                remuneration: typeof dataToSubmit.remuneration === 'number' 
                    ? dataToSubmit.remuneration 
                    : parseInt(dataToSubmit.remuneration as string) || 0,
                contract_type_code: dataToSubmit.contract_type_code as string,
                job_description: dataToSubmit.job_description as string,
                    job_title: dataToSubmit.job_title as string,
                deadline: dataToSubmit.deadline as string,
                };
            onSave(finalPayload); 
            
            onOpenChange(false); 

        } catch (error) {
            console.error("Erreur lors de la soumission:", error);
        } finally {
            setIsSubmitting(false);
        }
    };
    
    const isEditing = true; // Toujours vrai dans ce modal d'update
    const dialogTitle = 'Modifier l\'offre d\'emploi';
    const dialogDescription = `Mettez à jour les informations de l'offre N°${jobToUpdate.offer_code}`;

    const currentRequiredCodes = formData.required_document_codes as string[];

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">

                <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
                    <DialogTitle className="text-2xl font-bold text-slate-900">
                        {dialogTitle}
                    </DialogTitle>
                    <DialogDescription className="text-sm text-slate-500 mt-1">
                        {dialogDescription}
                    </DialogDescription>
                </DialogHeader>

                <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto">
                    <form className="space-y-8" onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>

                        <div className="space-y-6">
                            
                            {/* Titre du poste */}
                            <div className="space-y-2 w-full">
                                <Label htmlFor="job_title" className="text-sm font-semibold">Titre du poste <span className="text-red-600">*</span></Label>
                                <Input
                                    id="job_title"
                                    value={formData.job_title}
                                    onChange={(e) => updateField('job_title', e.target.value)}
                                    placeholder="ex: Enseignant Senior en Sciences Infirmières"
                                    disabled={isSubmitting}
                                    className={formErrors.job_title ? 'border-red-500' : ''} 
                                />
                                {formErrors.job_title && (
                                    <p className="mt-1 text-sm text-red-600">{formErrors.job_title}</p> 
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-6">
                                
                                {/* Statut de l'offre */}
                                <div className="space-y-2">
                                    <Label htmlFor="offer_status" className="text-sm font-semibold">Statut de l'offre</Label>
                                    <Select 
                                        value={formData.offer_status as string} 
                                        onValueChange={(value) => updateField('offer_status', value)}
                                        disabled={isSubmitting}
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Sélectionner" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {STATUS_OPTIONS.map(opt => (
                                                <SelectItem key={opt.code} value={opt.code}>{opt.label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Département (Champ additionnel) */}
                                <div className="space-y-2">
                                    <Label htmlFor="department" className="text-sm font-semibold">Département</Label>
                                    <Select 
                                        value={formData.department as string} 
                                        onValueChange={(value) => updateField('department', value)}
                                        disabled={isSubmitting}
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Sélectionner" />
                                        </SelectTrigger>
                                        <SelectContent className="w-full">
                                            <SelectItem value="Département Infirmier">Département Infirmier</SelectItem>
                                            <SelectItem value="Département Médical">Département Médical</SelectItem>
                                            <SelectItem value="Département Pharmacie">Département Pharmacie</SelectItem>
                                            <SelectItem value="Département Dentaire">Département Dentaire</SelectItem>
                                            <SelectItem value="Département Sciences de Laboratoire">Sciences de Labo</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                
                                {/* Type de contrat */}
                                <div className="space-y-2">
                                    <Label htmlFor="contract_type_code" className="text-sm font-semibold">Type de contrat <span className="text-red-600">*</span></Label>
                                    <Select 
                                        value={formData.contract_type_code} 
                                        onValueChange={(value) => updateField('contract_type_code', value)}
                                        disabled={isSubmitting}
                                    >
                                        <SelectTrigger 
                                            className={`w-full ${formErrors.contract_type_code ? 'border-red-500' : ''}`} 
                                        >
                                            <SelectValue placeholder="Sélectionner" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {CONTRACT_OPTIONS.map(opt => (
                                                <SelectItem key={opt.code} value={opt.code}>{opt.label}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {formErrors.contract_type_code && (
                                        <p className="mt-1 text-sm text-red-600">{formErrors.contract_type_code}</p>
                                    )}
                                </div>

                                {/* Localisation (Champ additionnel) */}
                                <div className="space-y-2 w-full">
                                    <Label htmlFor="location" className="text-sm font-semibold">Localisation</Label>
                                    <Input
                                        id="location"
                                        value={formData.location as string}
                                        onChange={(e) => updateField('location', e.target.value)}
                                        placeholder="ex: Yaoundé, Cameroun"
                                        disabled={isSubmitting}
                                    />
                                </div>
                            </div>
                            
                            {/* Description du poste */}
                            <div className="space-y-2 w-full">
                                <Label htmlFor="job_description" className="text-sm font-semibold">Description du poste <span className="text-red-600">*</span></Label>
                                <Textarea
                                    id="job_description"
                                    value={formData.job_description}
                                    onChange={(e) => updateField('job_description', e.target.value)}
                                    rows={5}
                                    placeholder="Décrivez le poste, le contexte, les missions principales..."
                                    className={`resize-none ${formErrors.job_description ? 'border-red-500' : ''}`}
                                    disabled={isSubmitting} 
                                />
                                {formErrors.job_description && (
                                    <p className="mt-1 text-sm text-red-600">{formErrors.job_description}</p>
                                )}
                            </div>
                        </div>
                        
                        {/* Section Complémentaire */}
                        <div className="space-y-6">
                            
                            <div className="grid grid-cols-1 gap-6">
                                
                                {/* Expérience requise (Champ additionnel) */}
                                <div className="space-y-2">
                                    <Label htmlFor="experience" className="text-sm font-semibold">Expérience requise</Label>
                                    <Select 
                                        value={formData.experience as string} 
                                        onValueChange={(value) => updateField('experience', value)}
                                        disabled={isSubmitting}
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Sélectionner" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Moins de 1 an">Moins de 1 an</SelectItem>
                                            <SelectItem value="1-3 ans">1-3 ans</SelectItem>
                                            <SelectItem value="3-5 ans">3-5 ans</SelectItem>
                                            <SelectItem value="5+ ans">5+ ans</SelectItem>
                                            <SelectItem value="7+ ans">7+ ans</SelectItem>
                                            <SelectItem value="10+ ans">10+ ans</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Date limite de candidature */}
                                <div className="space-y-2">
                                    <Label htmlFor="deadline" className="text-sm font-semibold">Date limite de candidature <span className="text-red-600">*</span></Label>
                                    <DatePicker
                                        selected={formData.deadline ? new Date(formData.deadline) : undefined}
                                        onChange={(date) => updateField('deadline', date)}
                                        label="Sélectionner une date"
                                        disabled={isSubmitting} 

                                    />
                                    {formErrors.deadline && (
                                        <p className="mt-1 text-sm text-red-600">{formErrors.deadline}</p> 
                                    )}
                                </div>
                            </div>
                            
                            {/* Rémunération */}
                            <div className="space-y-2">
                                <Label htmlFor="remuneration" className="text-sm font-semibold">Rémunération</Label>
                                <div className="flex items-center space-x-2">
                                    <Input
                                        id="remuneration"
                                        type="number"
                                        placeholder="Montant Max"
                                        // Affiche la valeur numérique
                                        value={formData.remuneration} 
                                        onChange={(e) => updateField('remuneration', e.target.value)}
                                        disabled={isSubmitting} 
                                    />
                                    <span className="text-muted-foreground font-semibold">FCFA</span>
                                </div>
                            </div>

                            {/* Documents Requis */}
                            <div className="space-y-4">
                                <Label className="text-sm font-semibold block">Documents Requis</Label>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-2 gap-x-4 max-h-48 overflow-y-auto border border-slate-200 p-3 rounded-md bg-white">
                                    {DOCUMENT_OPTIONS.map((option) => (
                                        <div key={option.code} className="flex items-center space-x-2">
                                            <input
                                                type="checkbox"
                                                id={`doc-${option.code}`}
                                                checked={currentRequiredCodes.includes(option.code)}
                                                onChange={(e) => handleDocumentCodeChange(option.code as RequiredDocumentCode, e.target.checked)}
                                                className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                                                disabled={isSubmitting}
                                            />
                                            <Label 
                                                htmlFor={`doc-${option.code}`} 
                                                className="text-sm font-medium leading-none text-slate-700 hover:cursor-pointer"
                                            >
                                                {option.label}
                                            </Label>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Exigences Textuelles Complémentaires */}
                            <div className="space-y-2">
                                <Label htmlFor="requirements" className="text-sm font-semibold">Exigences Textuelles Complémentaires</Label>
                                <Textarea
                                    id="requirements"
                                    value={formData.requirements as string}
                                    onChange={(e) => updateField('requirements', e.target.value)}
                                    rows={3}
                                    placeholder="Ex: Maîtrise de l'anglais, Capacité à travailler en équipe, Niveau Bac+5 exigé..."
                                    className="resize-none"
                                    disabled={isSubmitting}
                                />
                            </div>
                        </div>
                    </form>
                </div>

                {/* Footer avec boutons d'action */}
                <DialogFooter className="p-4 md:p-8 border-t border-slate-200 sticky bottom-0 bg-slate-50 flex justify-end -mx-6">
                    <div className="flex items-center space-x-3">
                        <Button 
                            variant="outline" 
                            onClick={() => onOpenChange(false)}
                            disabled={isSubmitting} 
                        >
                            Annuler
                        </Button>
                        <Button
                            type="button" 
                            onClick={handleSubmit}
                            disabled={isSubmitting}
                            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
                        >
                            {isSubmitting ? (
                                <span className="flex items-center">
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Sauvegarde...
                                </span>
                            ) : (
                                'Sauvegarder les modifications'
                            )}
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default DialogUpdateJob;





// "use client";

// import React, { useState } from 'react';
// import { Button } from '@/components/ui/button';
// import { Input } from '@/components/ui/input';
// import { Label } from '@/components/ui/label';
// import { Textarea } from '@/components/ui/textarea';
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
// import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
// import { DatePicker } from '@/components/DatePicker';
// import { Loader2 } from 'lucide-react'; 
// import { IUpdateJobOfferBody }from '@/types/recrutementTypes';

// // Assurez-vous d'avoir les imports pour vos constantes
// import { CONTRACT_OPTIONS, STATUS_OPTIONS, RequiredDocumentCode } from '@/constant';

// // --- Utilitaires de Constantes ---
// const DOCUMENT_OPTIONS = Object.entries(RequiredDocumentCode).map(([key, value]) => ({
//     label: key.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase()),
//     code: value,
// }));

// // --- Définition des Props ---
// interface DialogUpdateJobProps {
//     open: boolean;
//     onOpenChange: (open: boolean) => void;
//     // L'objet 'job' est OBLIGATOIRE pour la mise à jour, donc nous ne permettons pas 'null'.
//     jobToUpdate: IUpdateJobOfferBody; 
//     onSave: (data: IUpdateJobOfferBody) => void;
// }

// // Champs requis pour la validation (ceux qui ne sont pas inclus dans le payload de base)
// type RequiredFields = 'job_title' | 'contract_type_code' | 'deadline' | 'job_description';

// const DialogUpdateJob: React.FC<DialogUpdateJobProps> = ({ open, onOpenChange, jobToUpdate, onSave }) => {

//     // Fonction utilitaire pour accéder aux champs additionnels s'ils existent (par défaut)
//     const getDynamicValue = (key: string, defaultValue: unknown): unknown => {
//         const dynamicJob = jobToUpdate as { [key: string]: unknown };
//         return dynamicJob?.[key] ?? defaultValue;
//     };

//     // --- State du Formulaire ---
//     // Initialisation avec les données EXISTANTES du jobToUpdate
//     const [formData, setFormData] = useState<IUpdateJobOfferBody & {
//         [key: string]: unknown,
//     }>(() => {
//         const initialRequirementsText = jobToUpdate.requirements || '';

//             let existingDocumentCodes: string[] = [];
//             const rawCodes = jobToUpdate.required_document_codes;
//         if (Array.isArray(rawCodes)) {
//         // Cas normal: C'est un tableau
//         existingDocumentCodes = rawCodes;
//     } else if (typeof rawCodes === 'string' && rawCodes.length > 0) {
//         // Cas problématique: C'est une chaîne, on tente le parsing
//         try {
//             const parsed = JSON.parse(rawCodes); 
//             if (Array.isArray(parsed)) {
//                 existingDocumentCodes = parsed;
//             }
//         } catch (e) {
//             console.error("Erreur de parsing de required_document_codes:", e);
//             existingDocumentCodes = [];
//         }
//     }
//         // Initialiser tous les champs avec les données existantes
//         return {
//             offer_code: jobToUpdate.offer_code,
//             offer_status: jobToUpdate.offer_status || 'INACTIVE',
//             job_title: jobToUpdate.job_title || '',
//             contract_type_code: jobToUpdate.contract_type_code || CONTRACT_OPTIONS[0].code,
//             deadline: jobToUpdate.deadline || '',
//             job_description: jobToUpdate.job_description || '',
//             remuneration: jobToUpdate.remuneration ?? 0,
//             requirements: initialRequirementsText, 
//            required_document_codes: existingDocumentCodes,

//             // Champs additionnels (si non inclus dans l'interface IUpdateJobOfferBody, mais gérés par l'interface dynamique)
//             location: getDynamicValue('location', 'Yaoundé, Cameroun'),
//             experience: getDynamicValue('experience', '1-3 ans'),
//             department: getDynamicValue('department', 'Département Infirmier'),
//         };
//     });

//     const [formErrors, setFormErrors] = useState<Partial<Record<RequiredFields, string>>>({});
//     const [isSubmitting, setIsSubmitting] = useState(false);

//     // --- Gestion des Changements de Champ ---
//     const updateField = (field: string, value: string | Date | undefined) => {
//         setFormErrors(prev => ({ ...prev, [field as RequiredFields]: undefined })); 

//         if (value instanceof Date) {
//             setFormData(prev => ({ ...prev, [field]: value.toISOString().split('T')[0] }));
//         } else if (typeof value === 'string') {
//             if (field === 'remuneration') {
//                 // S'assurer que la rémunération est bien un nombre, même si elle vient d'une entrée de type 'text'
//                 const numericValue = parseInt(value) || 0; 
//                 setFormData(prev => ({ ...prev, [field]: numericValue }));
//             } else {
//                 setFormData(prev => ({ ...prev, [field]: value }));
//             }
//         }
//     };
    
//     // --- Gestion des Documents Requis ---
//     const handleDocumentCodeChange = (code: RequiredDocumentCode, isChecked: boolean) => {
//         const currentCodes = formData.required_document_codes as string[];
        
//         if (isChecked) {
//             if (!currentCodes.includes(code)) {
//                 setFormData(prev => ({ 
//                     ...prev, 
//                     required_document_codes: [...currentCodes, code] 
//                 }));
//             }
//         } else {
//             setFormData(prev => ({ 
//                 ...prev, 
//                 required_document_codes: currentCodes.filter(c => c !== code) 
//             }));
//         }
//     };


//     // --- Soumission du Formulaire ---
//     const handleSubmit = async () => {

//         const newErrors: Partial<Record<RequiredFields, string>> = {};

//         if (!formData.job_title) newErrors.job_title = "Le titre du poste est requis.";
//         if (!formData.contract_type_code) newErrors.contract_type_code = "Le type de contrat est requis.";
//         if (!formData.deadline) newErrors.deadline = "La date limite est requise.";
//         if (!formData.job_description) newErrors.job_description = "La description du poste est requise.";

//         setFormErrors(newErrors);

//         if (Object.keys(newErrors).length > 0) {
//             console.log("Validation Failed", newErrors);
//             return; 
//         }

//         setIsSubmitting(true);

//         try {
//             // Séparer les champs additionnels qui ne font pas partie du payload de l'API
//             const {
//                 location,
//                 experience,
//                 department,
//                 ...dataToSubmit // Ceci contient tous les champs de IUpdateJobOfferBody + offer_code
//             } = formData;
// const codesArray = dataToSubmit.required_document_codes as string[];
//             const cleanedRequiredDocumentCodes = codesArray.map(code => {
//     return code
//     .replace(/\[|\]|"/g, '') 
//     .trim(); 
// }).filter(code => code.length > 0);
//                             // Assurer le bon type pour le payload final
//            const finalPayload: IUpdateJobOfferBody = {
//                 offer_code: dataToSubmit.offer_code, // Clé essentielle pour l'update 
//                 required_document_codes: cleanedRequiredDocumentCodes, 
//                 requirements: dataToSubmit.requirements as string, 
//                     offer_status: dataToSubmit.offer_status as string,
//                 remuneration: typeof dataToSubmit.remuneration === 'number' 
//                     ? dataToSubmit.remuneration 
//                     : parseInt(dataToSubmit.remuneration as string) || 0,
//                 contract_type_code: dataToSubmit.contract_type_code as string,
//                 job_description: dataToSubmit.job_description as string,
//                     job_title: dataToSubmit.job_title as string,
//                 deadline: dataToSubmit.deadline as string,
//                 };
//             onSave(finalPayload); 
            
//             onOpenChange(false); 

//         } catch (error) {
//             console.error("Erreur lors de la soumission:", error);
//         } finally {
//             setIsSubmitting(false);
//         }
//     };
    
//     const isEditing = true; // Toujours vrai dans ce modal d'update
//     const dialogTitle = 'Modifier l\'offre d\'emploi';
//     const dialogDescription = `Mettez à jour les informations de l'offre N°${jobToUpdate.offer_code}`;

//     const currentRequiredCodes = formData.required_document_codes as string[];

//     return (
//         <Dialog open={open} onOpenChange={onOpenChange}>
//             <DialogContent className="md:min-w-3xl max-h-[95vh] p-0 gap-0 overflow-hidden">

//                 <DialogHeader className="p-4 border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
//                     <DialogTitle className="text-2xl font-bold text-slate-900">
//                         {dialogTitle}
//                     </DialogTitle>
//                     <DialogDescription className="text-sm text-slate-500 mt-1">
//                         {dialogDescription}
//                     </DialogDescription>
//                 </DialogHeader>

//                 <div className="p-6 max-h-[calc(95vh-180px)] overflow-y-auto">
//                     <form className="space-y-8" onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>

//                         <div className="space-y-6">
                            
//                             {/* Titre du poste */}
//                             <div className="space-y-2 w-full">
//                                 <Label htmlFor="job_title" className="text-sm font-semibold">Titre du poste <span className="text-red-600">*</span></Label>
//                                 <Input
//                                     id="job_title"
//                                     value={formData.job_title}
//                                     onChange={(e) => updateField('job_title', e.target.value)}
//                                     placeholder="ex: Enseignant Senior en Sciences Infirmières"
//                                     disabled={isSubmitting}
//                                     className={formErrors.job_title ? 'border-red-500' : ''} 
//                                 />
//                                 {formErrors.job_title && (
//                                     <p className="mt-1 text-sm text-red-600">{formErrors.job_title}</p> 
//                                 )}
//                             </div>

//                             <div className="grid grid-cols-1 gap-6">
                                
//                                 {/* Statut de l'offre */}
//                                 <div className="space-y-2">
//                                     <Label htmlFor="offer_status" className="text-sm font-semibold">Statut de l'offre</Label>
//                                     <Select 
//                                         value={formData.offer_status as string} 
//                                         onValueChange={(value) => updateField('offer_status', value)}
//                                         disabled={isSubmitting}
//                                     >
//                                         <SelectTrigger className="w-full">
//                                             <SelectValue placeholder="Sélectionner" />
//                                         </SelectTrigger>
//                                         <SelectContent>
//                                             {STATUS_OPTIONS.map(opt => (
//                                                 <SelectItem key={opt.code} value={opt.code}>{opt.label}</SelectItem>
//                                             ))}
//                                         </SelectContent>
//                                     </Select>
//                                 </div>

//                                 {/* Département (Champ additionnel) */}
//                                 <div className="space-y-2">
//                                     <Label htmlFor="department" className="text-sm font-semibold">Département</Label>
//                                     <Select 
//                                         value={formData.department as string} 
//                                         onValueChange={(value) => updateField('department', value)}
//                                         disabled={isSubmitting}
//                                     >
//                                         <SelectTrigger className="w-full">
//                                             <SelectValue placeholder="Sélectionner" />
//                                         </SelectTrigger>
//                                         <SelectContent className="w-full">
//                                             <SelectItem value="Département Infirmier">Département Infirmier</SelectItem>
//                                             <SelectItem value="Département Médical">Département Médical</SelectItem>
//                                             <SelectItem value="Département Pharmacie">Département Pharmacie</SelectItem>
//                                             <SelectItem value="Département Dentaire">Département Dentaire</SelectItem>
//                                             <SelectItem value="Département Sciences de Laboratoire">Sciences de Labo</SelectItem>
//                                         </SelectContent>
//                                     </Select>
//                                 </div>
                                
//                                 {/* Type de contrat */}
//                                 <div className="space-y-2">
//                                     <Label htmlFor="contract_type_code" className="text-sm font-semibold">Type de contrat <span className="text-red-600">*</span></Label>
//                                     <Select 
//                                         value={formData.contract_type_code} 
//                                         onValueChange={(value) => updateField('contract_type_code', value)}
//                                         disabled={isSubmitting}
//                                     >
//                                         <SelectTrigger 
//                                             className={`w-full ${formErrors.contract_type_code ? 'border-red-500' : ''}`} 
//                                         >
//                                             <SelectValue placeholder="Sélectionner" />
//                                         </SelectTrigger>
//                                         <SelectContent>
//                                             {CONTRACT_OPTIONS.map(opt => (
//                                                 <SelectItem key={opt.code} value={opt.code}>{opt.label}</SelectItem>
//                                             ))}
//                                         </SelectContent>
//                                     </Select>
//                                     {formErrors.contract_type_code && (
//                                         <p className="mt-1 text-sm text-red-600">{formErrors.contract_type_code}</p>
//                                     )}
//                                 </div>

//                                 {/* Localisation (Champ additionnel) */}
//                                 <div className="space-y-2 w-full">
//                                     <Label htmlFor="location" className="text-sm font-semibold">Localisation</Label>
//                                     <Input
//                                         id="location"
//                                         value={formData.location as string}
//                                         onChange={(e) => updateField('location', e.target.value)}
//                                         placeholder="ex: Yaoundé, Cameroun"
//                                         disabled={isSubmitting}
//                                     />
//                                 </div>
//                             </div>
                            
//                             {/* Description du poste */}
//                             <div className="space-y-2 w-full">
//                                 <Label htmlFor="job_description" className="text-sm font-semibold">Description du poste <span className="text-red-600">*</span></Label>
//                                 <Textarea
//                                     id="job_description"
//                                     value={formData.job_description}
//                                     onChange={(e) => updateField('job_description', e.target.value)}
//                                     rows={5}
//                                     placeholder="Décrivez le poste, le contexte, les missions principales..."
//                                     className={`resize-none ${formErrors.job_description ? 'border-red-500' : ''}`}
//                                     disabled={isSubmitting} 
//                                 />
//                                 {formErrors.job_description && (
//                                     <p className="mt-1 text-sm text-red-600">{formErrors.job_description}</p>
//                                 )}
//                             </div>
//                         </div>
                        
//                         {/* Section Complémentaire */}
//                         <div className="space-y-6">
                            
//                             <div className="grid grid-cols-1 gap-6">
                                
//                                 {/* Expérience requise (Champ additionnel) */}
//                                 <div className="space-y-2">
//                                     <Label htmlFor="experience" className="text-sm font-semibold">Expérience requise</Label>
//                                     <Select 
//                                         value={formData.experience as string} 
//                                         onValueChange={(value) => updateField('experience', value)}
//                                         disabled={isSubmitting}
//                                     >
//                                         <SelectTrigger className="w-full">
//                                             <SelectValue placeholder="Sélectionner" />
//                                         </SelectTrigger>
//                                         <SelectContent>
//                                             <SelectItem value="Moins de 1 an">Moins de 1 an</SelectItem>
//                                             <SelectItem value="1-3 ans">1-3 ans</SelectItem>
//                                             <SelectItem value="3-5 ans">3-5 ans</SelectItem>
//                                             <SelectItem value="5+ ans">5+ ans</SelectItem>
//                                             <SelectItem value="7+ ans">7+ ans</SelectItem>
//                                             <SelectItem value="10+ ans">10+ ans</SelectItem>
//                                         </SelectContent>
//                                     </Select>
//                                 </div>

//                                 {/* Date limite de candidature */}
//                                 <div className="space-y-2">
//                                     <Label htmlFor="deadline" className="text-sm font-semibold">Date limite de candidature <span className="text-red-600">*</span></Label>
//                                     <DatePicker
//                                         selected={formData.deadline ? new Date(formData.deadline) : undefined}
//                                         onChange={(date) => updateField('deadline', date)}
//                                         label="Sélectionner une date"
//                                         disabled={isSubmitting} 

//                                     />
//                                     {formErrors.deadline && (
//                                         <p className="mt-1 text-sm text-red-600">{formErrors.deadline}</p> 
//                                     )}
//                                 </div>
//                             </div>
                            
//                             {/* Rémunération */}
//                             <div className="space-y-2">
//                                 <Label htmlFor="remuneration" className="text-sm font-semibold">Rémunération</Label>
//                                 <div className="flex items-center space-x-2">
//                                     <Input
//                                         id="remuneration"
//                                         type="number"
//                                         placeholder="Montant Max"
//                                         // Affiche la valeur numérique
//                                         value={formData.remuneration} 
//                                         onChange={(e) => updateField('remuneration', e.target.value)}
//                                         disabled={isSubmitting} 
//                                     />
//                                     <span className="text-muted-foreground font-semibold">FCFA</span>
//                                 </div>
//                             </div>

//                             {/* Documents Requis */}
//                             <div className="space-y-4">
//                                 <Label className="text-sm font-semibold block">Documents Requis</Label>
//                                 <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-2 gap-x-4 max-h-48 overflow-y-auto border border-slate-200 p-3 rounded-md bg-white">
//                                     {DOCUMENT_OPTIONS.map((option) => (
//                                         <div key={option.code} className="flex items-center space-x-2">
//                                             <input
//                                                 type="checkbox"
//                                                 id={`doc-${option.code}`}
//                                                 checked={currentRequiredCodes.includes(option.code)}
//                                                 onChange={(e) => handleDocumentCodeChange(option.code as RequiredDocumentCode, e.target.checked)}
//                                                 className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
//                                                 disabled={isSubmitting}
//                                             />
//                                             <Label 
//                                                 htmlFor={`doc-${option.code}`} 
//                                                 className="text-sm font-medium leading-none text-slate-700 hover:cursor-pointer"
//                                             >
//                                                 {option.label}
//                                             </Label>
//                                         </div>
//                                     ))}
//                                 </div>
//                             </div>

//                             {/* Exigences Textuelles Complémentaires */}
//                             <div className="space-y-2">
//                                 <Label htmlFor="requirements" className="text-sm font-semibold">Exigences Textuelles Complémentaires</Label>
//                                 <Textarea
//                                     id="requirements"
//                                     value={formData.requirements as string}
//                                     onChange={(e) => updateField('requirements', e.target.value)}
//                                     rows={3}
//                                     placeholder="Ex: Maîtrise de l'anglais, Capacité à travailler en équipe, Niveau Bac+5 exigé..."
//                                     className="resize-none"
//                                     disabled={isSubmitting}
//                                 />
//                             </div>
//                         </div>
//                     </form>
//                 </div>

//                 {/* Footer avec boutons d'action */}
//                 <DialogFooter className="p-4 md:p-8 border-t border-slate-200 sticky bottom-0 bg-slate-50 flex justify-end -mx-6">
//                     <div className="flex items-center space-x-3">
//                         <Button 
//                             variant="outline" 
//                             onClick={() => onOpenChange(false)}
//                             disabled={isSubmitting} 
//                         >
//                             Annuler
//                         </Button>
//                         <Button
//                             type="button" 
//                             onClick={handleSubmit}
//                             disabled={isSubmitting}
//                             className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/30"
//                         >
//                             {isSubmitting ? (
//                                 <span className="flex items-center">
//                                     <Loader2 className="mr-2 h-4 w-4 animate-spin" />
//                                     Sauvegarde...
//                                 </span>
//                             ) : (
//                                 'Sauvegarder les modifications'
//                             )}
//                         </Button>
//                     </div>
//                 </DialogFooter>
//             </DialogContent>
//         </Dialog>
//     );
// };

// export default DialogUpdateJob;





