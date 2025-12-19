"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import Badge from '@/components/custom-ui/Badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Plus, Eye, MoreHorizontal, Edit, Trash2, Archive, Send, Users, Briefcase, XCircle, CheckCircle2, Loader2, RefreshCw } from 'lucide-react';
import { ResponsiveTable, TableColumn } from '@/components/tables/ResponsiveTable';
import { ConfirmActionDialog } from '@/components/ConfirmActionDialog';
import DialogCreateJob from './modal/DialogCreateJob';
import ContentLayout from '@/layout/ContentLayout';
import { showToast } from '@/components/ui/showToast';
import { useRouter } from 'next/navigation'; 
// Importez votre action de mise à jour si elle n'est pas déjà dans createJobOffer
import { createJobOffer, deleteJobOffers, updateJobOffer, CloseJobOffer } from '@/actions/recruitmentAction'; 
import { IJobOfferCreate, IGetJobOffer, IUpdateJobOfferBody, ICloseOfferConfirmation } from '@/types/recrutementTypes'; 
import { useJobOffersList } from '@/hooks/recrutement/useRrutementData';
import DialogUpdateJob from './modal/DialogUpdateJob';

export type JobStatus = 'draft' | 'published' | 'expired' | string;

const OffersJobTab: React.FC = () => {
    const router = useRouter(); // Initialize router
    const { 
        jobs,         
        loading, 
        error, 
        refresh 
    } = useJobOffersList(); 

    // Les données de la table viennent maintenant du hook, typées comme Item[]
    const jobData: IGetJobOffer[] = jobs;

    useEffect(() => {
        if (!loading && !error && jobData.length > 0) {
            console.log("--- DEBUGGING TABLE DATA ---");
            console.log("JobData Count:", jobData.length);
            console.log("First Job Item:", jobData[0]); 
            console.log("First Job Title:", jobData[0]?.job_title);
            console.log("First Job Deadline:", jobData[0]?.deadline);
            console.log("----------------------------");
        }
    }, [loading, error, jobData]);
    
    // NOUVEL ÉTAT pour la modale de mise à jour
    const [isUpdateFormOpen, setIsUpdateFormOpen] = useState(false);
    // Ancien état pour la modale de création
    const [isFormOpen, setIsFormOpen] = useState(false); 
    
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [processingAction, setProcessingAction] = useState(false);
    
    // Le type peut être IJobOfferCreate ou IUpdateJobOfferBody (qui est un sous-ensemble)
    const [selectedJob, setSelectedJob] = useState<IJobOfferCreate | IUpdateJobOfferBody | null>(null);
    const [actionType, setActionType] = useState<'publish' | 'archive' | 'delete' | null>(null);

    // This handler is for redirection only
   const handleOpenJobDetail = (job: IGetJobOffer) => { 
        if (!job.offer_code) {
            showToast({ 
                variant: "error-solid", 
                message: "Code d'offre manquant pour la redirection." 
            });
            return;
        }
        router.push(`/dashboard/admin/recrutement/${job.offer_code}`);
    };

    const handleCreateNewJob = () => {
        setSelectedJob(null);
        // Utilise l'état de la modale de CRÉATION
        setIsFormOpen(true); 
    };

    // CORRECTION MAJEURE: Mise à jour pour utiliser isUpdateFormOpen
const handleEditJob = (job: IGetJobOffer) => { 
    // Assurez-vous que job.offer_code existe avant de continuer
    if (!job.offer_code) {
        showToast({ variant: "error-solid", message: "Impossible d'éditer: Code d'offre manquant.", position: 'top-center' });
        return;
    }

    // const requiredDocsArray = job.required_document_codes
    //     ? job.required_document_codes.split(',').map(s => s.trim()).filter(s => s.length > 0)
    //     : [];
        
    let requiredDocsArray: string[] = [];

if (Array.isArray(job.required_document_codes)) {
    requiredDocsArray = job.required_document_codes;
} else if (typeof job.required_document_codes === 'string') {
    try {
        const parsed = JSON.parse(job.required_document_codes);
        requiredDocsArray = Array.isArray(parsed)
            ? parsed
            : job.required_document_codes.split(',').map(s => s.trim());
    } catch {
        requiredDocsArray = job.required_document_codes
            .split(',')
            .map(s => s.trim())
            .filter(Boolean);
    }
}

    //  CORRECTION: Créer explicitement l'objet avec le type IUpdateJobOfferBody
    // et s'assurer que offer_code est inclus.
    // On prend les propriétés dont on est sûr qu'elles sont nécessaires pour la mise à jour.
    const jobForEdit: IUpdateJobOfferBody = {
        offer_code: job.offer_code, // <-- C'EST LA PROPRIÉTÉ MANQUANTE QUI CAUSAIT L'ERREUR
        contract_type_code: job.contract_type_code,
        deadline: job.deadline,
        job_description: job.job_description,
        job_title: job.job_title,
        offer_status: job.offer_status,
        remuneration: job.remuneration,
        requirements: job.requirements,
        required_document_codes: requiredDocsArray,
        // Ajoutez d'autres champs de IUpdateJobOfferBody si Item les contient et qu'ils sont nécessaires
    };
    setSelectedJob(jobForEdit); 
    setIsUpdateFormOpen(true); 
};

    // LOGIQUE DE SAUVEGARDE DE CRÉATION (reste inchangée)
    const handleSaveJob = async (data: IJobOfferCreate) => {
        const jobAction = 'Création'; 
        const payload: IJobOfferCreate = {
            ...data,
            offer_code: data.offer_code || '', 
            offer_status: data.offer_status || 'INACTIVE',
        };
        
        const finalPayloadToSend = (Object.keys(payload).reduce((acc, key) => {
            if (key === 'offer_code' && payload[key as keyof IJobOfferCreate] === '') {
                return acc;
            }
            acc[key as keyof IJobOfferCreate] = payload[key as keyof IJobOfferCreate];
            return acc;
        }, {} as Partial<IJobOfferCreate>) as IJobOfferCreate);

        console.log(`--- API CALL: ${jobAction} Job Offer ---`);
        console.log("Payload SENT to Backend:", finalPayloadToSend);
        console.log("-----------------------------------------");
        
        const result = await createJobOffer(finalPayloadToSend); 
        console.log(`--- API RESPONSE: ${jobAction} Job Offer ---`);
        console.log("Result RECEIVED from Backend:", result);
        console.log("-------------------------------------------");
        try{ 
                if (result.code === 'success' && result.data) {
                    refresh(); 
                    setIsFormOpen(false); // Ferme la modale de création
                    showToast({
                        variant: "success-solid",
                        message: `Création de l'offre réussie`,
                        description: `L'offre pour "${data.job_title}" a été créée avec succès.`,
                        position: 'top-center',
                    });
                    return true;
                }else {
                    
                    showToast({
                        variant: "error-solid",
                        message: `Impossible de réaliser la création`,
                        description: result.code,
                        position: 'top-center',
                    });
                    

                    return false;
                } 
        } catch (error) {
                showToast({
                    variant: 'error-solid',
                    message: 'error',
                    description: "Une erreur inattendue s'est produite"
                });
                console.error(error);
            }finally {
                setProcessingAction(false);
            }
          
    };

    // NOUVELLE LOGIQUE DE SAUVEGARDE DE MISE À JOUR
    // NOTE: Le paramètre `data` est de type IUpdateJobOfferBody ici
    const handleUpdateJob = async (data: IUpdateJobOfferBody) => {
        const jobAction = 'Modification'; 
        
        // C'est votre payload direct pour la mise à jour
        const finalPayloadToSend = data;

        console.log(`--- API CALL: ${jobAction} Job Offer ---`);
        console.log("Payload SENT to Backend:", finalPayloadToSend);
        console.log("-----------------------------------------");
        
        // REMPLACEZ `createJobOffer` par votre fonction `updateJobOffer` si elle est différente
        // Si `createJobOffer` gère à la fois la création et la mise à jour (via la présence de offer_code), 
        // vous pouvez la réutiliser. J'assume que vous avez `updateJobOffer`.
        const result = await updateJobOffer(finalPayloadToSend); 
        
        console.log(`--- API RESPONSE: ${jobAction} Job Offer ---`);
        console.log("Result RECEIVED from Backend:", result);
        console.log("-------------------------------------------");

        if (result.code === 'success') {
            refresh(); 
            setIsUpdateFormOpen(false); // Ferme la modale de mise à jour
            showToast({
                variant: "success-solid",
                message: `Modification de l'offre réussie`,
                description: `L'offre pour "${data.job_title}" a été modifiée avec succès.`,
                position: 'top-center',
            });
            return true;
        } 
        else {
            let rawError = result.error;
            let errorMsg: string;

            if (typeof rawError === 'string') {
                errorMsg = rawError;
            } else if (rawError && typeof rawError === 'object' && 'message' in rawError) {
                errorMsg = (rawError as { message: string }).message;
            } else {
                errorMsg = `Une erreur est survenue lors de la modification de l'offre.`;
            }
            
            showToast({
                variant: "error-solid",
                message: `Impossible de réaliser la modification`,
                description: errorMsg,
                position: 'top-center',
            });

            return false;
        }
    };


    // La fonction confirmAction (publish/archive/delete) reste inchangée...
    const handleAction = (job: IGetJobOffer, action: 'publish' | 'archive' | 'delete') => {
        setSelectedJob(job as unknown as IJobOfferCreate); 
        setActionType(action);
        setIsConfirmOpen(true);
    };

    const confirmAction = async () => {
        if (!selectedJob || !actionType) return;
        let actionSuccessful = false; 
        
        setProcessingAction(true);
        
        try {
            switch (actionType) {
                case 'publish':
                    // LOGIQUE DE PUBLICATION
                    await new Promise(resolve => setTimeout(resolve, 500)); 
                    actionSuccessful = true;
                    showToast({
                        variant: "success-solid",
                        message: `Offre publiée`,
                        description: `L'offre "${(selectedJob as IJobOfferCreate).job_title}" a été publiée avec succès.`,
                        position: 'top-center',
                    });
                    break;

              case 'archive':
                //  Cast the selected job to access its properties
                const jobToArchive = selectedJob as unknown as IGetJobOffer;
                if (!jobToArchive.offer_code) {
                    showToast({
                        variant: "error-solid",
                        message: "Erreur",
                        description: "Code d'offre manquant pour l'archivage.",
                        position: 'top-center',
                    });
                    break;
                }
                //  Prepare the payload based on your ICloseOfferConfirmation interface
                // Note: We include 'offer_code' so the action can use it for the URL
                const archivePayload: ICloseOfferConfirmation = {
                    offer_code: jobToArchive.offer_code, 
                    job_title: jobToArchive.job_title,
                    deadline: jobToArchive.deadline,
                    offer_status: 'CLOSED', // Sending the new status
                    requirements: jobToArchive.requirements || '',
                };

                // Call the API action
                const archiveResult = await CloseJobOffer(archivePayload);

                if (archiveResult.code === 'success') {
                    actionSuccessful = true;
                    showToast({
                        variant: "warning-solid",
                        message: `Offre archivée`,
                        description: `L'offre "${jobToArchive.job_title}" a été archivée avec succès.`,
                        position: 'top-center',
                    });
                } else {
                    actionSuccessful = false;
                    showToast({
                        variant: "error-solid",
                        message: `Échec de l'archivage`,
                        description: archiveResult.error || "Une erreur est survenue.",
                        position: 'top-center',
                    });
                }
                
                break;

                case 'delete':
                    if (!(selectedJob as IJobOfferCreate).offer_code) {
                        throw new Error("Code d'offre manquant pour la suppression.");
                    }
                    
                    const result = await deleteJobOffers((selectedJob as IJobOfferCreate).offer_code);
                    
                    if (result.code === 'success') {
                        actionSuccessful = true;
                        showToast({
                            variant: "success-solid",
                            message: `Suppression réussie`,
                            description: `L'offre "${(selectedJob as IJobOfferCreate).job_title}" a été supprimée définitivement.`,
                            position: 'top-center',
                        });
                    } else {
                        actionSuccessful = false;
                        const errorMsg = typeof result.error === 'string' 
                            ? result.error 
                            : 'Erreur inconnue lors de la suppression.';
                        
                        showToast({
                            message: `Échec de la suppression`,
                            description: errorMsg,
                            variant: 'error-solid',
                            position: 'top-center',
                        });
                    }
                    break;
            }
        } catch (e) {
            console.error("Erreur critique lors de l'action confirmée:", e);
            actionSuccessful = false;
            showToast({
                message: `Erreur critique lors de l'opération`,
                description: "Impossible de contacter le serveur. Veuillez vérifier votre connexion.",
                variant: 'error-solid',
                position: 'top-center',
            });
        } finally {
            setProcessingAction(false);
        }
        if (actionSuccessful) {
            setIsConfirmOpen(false); 
            refresh();
        } else {
            setIsConfirmOpen(false); 
        }
        setSelectedJob(null);
        setActionType(null);
    };

    const columns: TableColumn<IGetJobOffer>[] = useMemo(() => [
        {
            key: 'job_title', 
            label: 'Titre de l\'offre',
            render: (_, job) => (
                <div className="font-semibold text-slate-800 flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-blue-500" />
                    <span className="cursor-pointer hover:text-blue-600 transition-colors" onClick={() => handleOpenJobDetail(job)}>{job.job_title}</span>
                </div>
            ),
            priority: "medium"
        },
        {
            key: 'contract_type_code', 
            label: 'Type de Contrat',
            render: (_, job) => <span className="text-sm text-muted-foreground">{job.contract_type_code}</span>,
            priority:"medium"
        },
        {
            key: 'offer_status',
            label: 'Statut',
             priority:"low",
            render: (_, job) => (
                 <Badge size="sm" value={job.offer_status} label={job.offer_status} />
                )  
        },
        {
        key: 'applications_total', 
        label: 'Candidats',
        render: (_, job) => (
            <div className="flex items-center gap-1.5 text-blue-600 font-medium">
                <Users className="w-4 h-4" />
                {job.applications_total || 0} 
            </div>
        ),
        priority:"medium"
    },
        {
            key: 'deadline',
            label: 'Date limite',
            render: (_, job) => {
                const deadlineDate = new Date(job.deadline);
                const isValidDate = !isNaN(deadlineDate.getTime());
                // const isExpired = isValidDate && deadlineDate < new Date();
                return (
                    // <div className={`text-sm ${isExpired ? 'text-red-500 font-semibold' : 'text-slate-600'}`}>
                    //     {isValidDate ? deadlineDate.toLocaleDateString('fr-FR') : 'N/A'}
                    //     {isExpired && <span className="ml-1 text-xs"> (Expirée)</span>}
                    // </div>
                     <div>
                        {isValidDate ? deadlineDate.toLocaleDateString('fr-FR') : 'N/A'}
                    </div>
                );
            },
            priority:"medium"
        },
        {
            key: 'actions',
            label: 'Actions',
            render: (_, job) => (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Ouvrir le menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleOpenJobDetail(job)} className="flex items-center gap-2">
                            <Eye className="w-4 h-4" /> Voir les détails
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleEditJob(job)} className="flex items-center gap-2">
                            <Edit className="w-4 h-4" /> Modifier
                        </DropdownMenuItem>
                        {/* <DropdownMenuSeparator /> */}
                        {/* {job.offer_status !== 'published' && (
                            <DropdownMenuItem onClick={() => handleAction(job, 'publish')} className="flex items-center gap-2 text-green-600">
                                <Send className="w-4 h-4" /> Publier l'offre
                            </DropdownMenuItem>
                        )} */}
                       {(job.offer_status?.toLowerCase() === 'published' || job.offer_status?.toLowerCase() === 'active') && (
                            <DropdownMenuItem 
                                onClick={() => handleAction(job, 'archive')} 
                                className="flex items-center gap-2 text-yellow-600"
                            >
                                <Archive className="w-4 h-4" /> Archiver / Expirer
                            </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                            onClick={() => handleAction(job, 'delete')} 
                            className="flex items-center gap-2 text-red-600">
                            <Trash2 className="w-4 h-4" /> Supprimer
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            ),
            priority:"high"
        },
    ], []);
    
    if (loading && jobData.length === 0) {
        return (
            <div className="flex justify-center items-center h-40">
                <Loader2 className="w-6 h-6 animate-spin text-blue-500 mr-2" />
                Chargement des offres d'emploi...
            </div>
        );
    }
    
    if (error) {
        return (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                <p className="font-semibold">Erreur de chargement:</p>
                <p>{error}</p>
                <Button onClick={refresh} variant="outline" className="mt-2 text-red-700 border-red-700 hover:bg-red-100 gap-1">
                    <RefreshCw className="w-4 h-4" />
                    Réessayer
                </Button>
            </div>
        );
    }

    return (
        <>
            <div className="flex justify-end mb-4 gap-2">
                <Button onClick={refresh} variant="outline" className="gap-2">
                    <RefreshCw className="w-4 h-4" />
                    Actualiser
                </Button>
                <Button onClick={handleCreateNewJob} className="bg-blue-600 hover:bg-blue-700 gap-2">
                    <Plus className="w-4 h-4" />
                    Créer une offre d'emploi
                </Button>
            </div>


            <ContentLayout 
                title="Offres d'emploi"
                description='Gérez vos postes ouverts et suivez leur performance'
            >
                {jobData.length === 0 && !loading ? (
                    <div className="p-8 text-center border-2 border-dashed border-gray-300 rounded-lg">
                        <p className="text-gray-500">Aucune offre d'emploi trouvée. Créez votre première offre !</p>
                    </div>
                ) : (
                    <ResponsiveTable
                        data={jobData}
                        columns={columns}
                        searchKey={["job_title", "contract_type_code"]} 
                    />
                )}
            </ContentLayout>
            
            <DialogCreateJob
                open={isFormOpen}
                onOpenChange={setIsFormOpen}
                job={selectedJob as IJobOfferCreate | null} 
                onSave={handleSaveJob}
            />
            
            {/* 2. Dialog pour la MISE À JOUR (utilise le NOUVEL état isUpdateFormOpen et handleUpdateJob) */}
            {selectedJob && isUpdateFormOpen && 'offer_code' in selectedJob && (
                <DialogUpdateJob
                    open={isUpdateFormOpen}
                    onOpenChange={setIsUpdateFormOpen}
                    jobToUpdate={selectedJob as IUpdateJobOfferBody} 
                    onSave={handleUpdateJob}
                />
            )}
            
            <ConfirmActionDialog
                open={isConfirmOpen}
                onOpenChange={setIsConfirmOpen}
                onConfirm={confirmAction}
                title="Confirmer l'action"
                description={`Êtes-vous sûr de vouloir ${actionType === 'delete' ? 'supprimer' : actionType === 'publish' ? 'publier' : 'archiver'} l'offre "${(selectedJob as IJobOfferCreate)?.job_title}" ? Cette opération est irréversible.`}
                confirmLabel={actionType === 'delete' ? "Supprimer définitivement" : actionType === 'publish' ? "Publier l'offre" : "Archiver l'offre"}
                cancelLabel="Annuler"
                variant={actionType === 'delete' ? "danger" : actionType === 'publish' ? "success" : "warning"}
                loading={processingAction}
                loadingText={actionType === 'delete' ? "Suppression..." : actionType === 'publish' ? "Publication..." : "Archivage..."}
            />

        </>
    );
};

export default OffersJobTab;











