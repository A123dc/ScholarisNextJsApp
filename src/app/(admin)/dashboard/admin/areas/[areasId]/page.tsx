/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft, Building2, Mail, MapPin, Edit, Plus, Link2, MoreHorizontal,
  Users, Info, Phone, Briefcase, UserCheck, CheckCircle2, XCircle,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import CompactContentLayout from '@/layout/CompactContentLayout';
import { Button } from '@/components/ui/button';
import { useInternshipAreaDetails } from "@/hooks/feature/feedback/areas/useInternshipAreasData";
import { showToast } from '@/components/ui/showToast';
import PageHeader from '@/layout/PageHeader';
import BoxedSkeleton from '@/components/Skeletons/BoxedSkeleton';
import Badge from "@/components/custom-ui/Badge";
import { Avatar } from "@/components/custom-ui/Avatar";
import { DialogChangeNewPrimaryPersonModal } from '@/components/features/areas/modals/DialogChangeNewPrimaryPersonModal';
import { linkExistingPrimaryPerson, updatePrimaryPerson, updateInternshipSites, addInternshipContact, addExistingInternshipContact } from '@/actions/internshipAction';
import { IAddContactPayload, IAddExistingContact, ILinkExistingPersonRequest, IUpdateInternshipAreas, IUpdatePrimaryPersonRequest } from "@/types/internshipAreaType";
import { DialogLinkExistingPersonModal } from '@/components/features/areas/modals/DialogLinkExistingPersonModal';
import { DialogUpdateInternshipAreasModal } from '@/components/features/areas/modals/DialogUpdateInternshipAreasModal';
import { DialogAddContactModal } from '@/components/features/areas/modals/DialogAddContactModal';
import { DialogAddExistingContactModal } from '@/components/features/areas/modals/DialogAddExistingContactModal';

const InternshipAreaDetailPage = () => {
  const params = useParams();
  const router = useRouter();
  const locationCode = params.areasId as string;

  const { data, isLoading, error, refresh } = useInternshipAreaDetails(locationCode);
  const [isPersonModalOpen, setIsPersonModalOpen] = useState(false);
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isAddContactModalOpen, setIsAddContactModalOpen] = useState(false);
  const [isAddExistingContactModalOpen, setIsAddExistingContactModalOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleBack = () => {
    router.push('/dashboard/admin/areas');
  };

 const handleSavePrimaryPerson = async (formData: IUpdatePrimaryPersonRequest) => {
    setProcessing(true);
    try {
      const result = await updatePrimaryPerson(locationCode, formData);
      
      if (result.code === "success") {
        showToast({ 
          variant: "success-solid", 
          message: "Succès", 
          description: "Le superviseur a été mis à jour avec succès." 
        });
        await refresh(); // Refresh data from SWR/React Query
        return true;
      } else {
        showToast({ 
          variant: "error-solid", 
          message: "Erreur", 
          description: result.error || "Une erreur est survenue." 
        });
        return false;
      }
    } catch (err: unknown) {
      console.error('handleSavePrimaryPerson.error', err);
      showToast({ 
        variant: "error-solid", 
        message: "Erreur", 
        description: "Connexion au serveur impossible." 
      });
      return false;
    } finally {
      setProcessing(false);
    }
  };

  const handleLinkPerson = async (formData: ILinkExistingPersonRequest) => {
    setProcessing(true);
    try {
      const result = await linkExistingPrimaryPerson(locationCode, formData);
      
      if (result.code === "success") {
        showToast({ 
          variant: "success-solid", 
          message: "Mis à jour", 
          description: "Le nouveau Contact Principal (superviseur) a été lié avec succès." 
        });
        await refresh(); // Reload data to show the new person details
        return true;
      } else {
        showToast({ 
          variant: "error-solid", 
          message: "Erreur", 
          description: result.error || "Impossible de lier ce code." 
        });
        return false;
      }
    } catch (err: unknown) {
      showToast({ 
        variant: "error", 
        message: "Erreur", 
        description: "Une erreur réseau est survenue." 
      });
      return false;
    } finally {
      setProcessing(false);
    }
  };

  const handleUpdateInternshipArea = async (updateData: IUpdateInternshipAreas, id: string) => {
    setIsUpdating(true);
    try {
      const result = await updateInternshipSites(updateData, id);
      if (result.code === "success") {
        showToast({ variant: "success-solid", message: "Mis à jour", description: "Le terrain a été modifié.", position: "top-center" });
        await refresh();
        setIsUpdating(false);
        return true;
      } else {
        showToast({
          variant: "error-solid",
          message: "Erreur",
          description: result.error || "Impossible de mettre à jour le terrain.",
          position: "top-center",
        });
        setIsUpdating(false);
        return false;
      }
    } catch {
      showToast({
        variant: "error-solid",
        message: "Erreur",
        description: "Une erreur est survenue lors de la mise à jour.",
        position: "top-center",
      });
      setIsUpdating(false);
      return false;
    }
  };

  const handleUpdateSubmit = async (updatedData: IUpdateInternshipAreas) => {
    const targetId = updatedData.location_code;
    if (!targetId) return;
    const success = await handleUpdateInternshipArea(updatedData, targetId);
    if (success) setIsUpdateModalOpen(false);
  };

  const handleAddContactSave = async (code: string, payload: IAddContactPayload) => {
    const result = await addInternshipContact(code, payload);
    if (result.code === "success") {
      showToast({ variant: "success-solid", message: "Succès", description: "Contact ajouté.", position: "top-center" });
      await refresh();
      return true;
    } else {
      showToast({ variant: "error-solid", message: "Échec", description: "Échec de la création du contact.", position: "top-center" });
      return false;
    }
  };

  const handleAddExistingContactSave = async (code: string, payload: IAddExistingContact) => {
    const result = await addExistingInternshipContact(code, payload);
    if (result.code === "success") {
      showToast({ variant: "success-solid", message: "Succès", description: "Contact lié avec succès.", position: "top-center" });
      await refresh();
      return true;
    } else {
      showToast({ variant: "error-solid", message: "Erreur", description: "Impossible de lier ce contact.", position: "top-center" });
      return false;
    }
  };

  if (isLoading) {
    return <BoxedSkeleton />;
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-gray-50/50 p-6 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900">Données introuvables</h2>
          <p className="text-gray-600 mt-2">{error || "Le terrain de stage n'existe pas."}</p>
          <Button onClick={handleBack} className="mt-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour à la liste
          </Button>
        </div>
      </div>
    );
  }

 const { location, primary_person, contacts } = data;
  const statusValue = location.is_active === 1 ? 'ACTIVE' : 'INACTIVE';

  return (
    <div>
      <div>
        {/* Header section */}
        <PageHeader
          title={location.location_name}
          backLabel='Retour'
          backUrl='/dashboard/admin/areas'
          status={
            <Badge 
              value={statusValue} 
              label={statusValue === 'ACTIVE' ? 'Actif' : 'Inactif'} 
              size="sm"
              icon={location.is_active === 1 ? CheckCircle2 : XCircle}
            />
          }
          description="Détails complets du terrain de stage et ses contacts"
        >
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" disabled={isUpdating}>
                <MoreHorizontal className="h-4 w-4 mr-2" /> Actions
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuItem onClick={() => setIsUpdateModalOpen(true)}>
                <Edit className="mr-2 h-4 w-4" /> Modifier le terrain
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setIsAddContactModalOpen(true)}>
                <Plus className="mr-2 h-4 w-4" /> Ajouter un contact
              </DropdownMenuItem>
              {/* <DropdownMenuItem onClick={() => setIsAddExistingContactModalOpen(true)}>
                <Link2 className="mr-2 h-4 w-4" /> Lier un contact existant
              </DropdownMenuItem> */}
            </DropdownMenuContent>
          </DropdownMenu>
        </PageHeader>

        <div className='p-4'>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            
            {/* Informations Générales */}
            <CompactContentLayout
              title="Informations Générales"
              icon={<Building2 className="h-5 w-5" />}
            >
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <dt className="font-medium text-gray-500">Nom du site</dt>
                      <dd className="mt-1 text-gray-900 font-medium">{location.location_name}</dd>
                    </div>
                    <div>
                      <dt className="font-medium text-gray-500">Capacité d&apos;accueil</dt>
                      <dd>
                          <Badge variant="info" label={location.default_capacity} description="places" size="sm" />
                      </dd>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <dt className="font-medium text-gray-500">Disponibilité</dt>
                      <dd className="mt-1 text-gray-900">{location.availability || 'Non défini'}</dd>
                    </div>
                    <div>
                      <dt className="font-medium text-gray-500 flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" /> Adresse
                      </dt>
                      <dd className="mt-1 text-gray-900">{location.address}</dd>
                    </div>
                  </div>
                  <div>
                    <dt className="font-medium text-gray-500 flex items-center gap-1">
                      <Info className="h-3.5 w-3.5" /> Notes
                    </dt>
                    <dd className="mt-1 text-gray-600 italic bg-gray-50 p-3 rounded">
                      {location.notes || 'Aucune note disponible.'}
                    </dd>
                  </div>
                </div>
            </CompactContentLayout>

            {/* Superviseur Principal */}
            <CompactContentLayout
              title="Contact (Superviseur) Principal"
              icon={<UserCheck className="h-5 w-5" />}
            >
                <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <Avatar
                    fallback={`${primary_person.first_name} ${primary_person.last_name}`}
                    size="lg"
                    variant="info"
                  />
                  <div>
                    <p className="text-base font-bold text-gray-900">{primary_person.first_name} {primary_person.last_name}</p>
                    <p className="text-gray-600 text-sm flex items-center gap-1">
                       <Briefcase className="h-5 w-5" /> {primary_person.occupation}
                    </p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center text-gray-700">
                    <Mail className="h-4 w-4 mr-3 text-gray-400" />
                    {primary_person.email}
                  </div>
                  <div className="flex items-center text-gray-700">
                    <Phone className="h-4 w-4 mr-3 text-gray-400" />
                    {primary_person.phone_number}
                  </div>
                  <div className="flex items-center text-gray-700">
                    <MapPin className="h-4 w-4 mr-3 text-gray-400" />
                    {primary_person.address}
                  </div>
                </div>
                </div>
            </CompactContentLayout>

            {/* Liste des Contacts secondaires */}
            <CompactContentLayout
              title="Contacts Associés"
              icon={<Users className="h-5 w-5" />}
              actions={<Badge variant="neutral" label={contacts.length} description="Contacts" size="sm" />}
              className="xl:col-span-2"
            >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {contacts.map((c) => (
                    <div key={c.entity_contact_code} className="p-4 border rounded-lg bg-white flex items-start justify-between">
                      <div className="space-y-1">
                        <div>
                          <span className="font-semibold text-gray-900">
                            {c.person.first_name} {c.person.last_name}
                          </span>
                        </div>
                        <div className="flex flex-col gap-1 mt-2">
                           <span className="flex items-center gap-2 text-gray-600">
                             <Mail className="h-3 w-3" /> {c.person.email}
                           </span>
                           <span className="flex items-center gap-2 text-gray-600">
                             <MapPin className="h-3 w-3" /> {c.person.address}
                           </span>
                           <span className="flex items-center gap-2 text-gray-600">
                             <Phone className="h-3 w-3" /> {c.person.phone_number}
                           </span>
                           
                        </div>
                      </div>
                      <Badge variant="info" value={c.relationship_type_code} label={c.relationship_type_code} size="sm" className="scale-75 origin-right" />
                    </div>
                  ))}
                </div>
            </CompactContentLayout>

          </div>
        </div>
      </div>

      <DialogUpdateInternshipAreasModal
        isOpen={isUpdateModalOpen}
        onClose={() => { if (!isUpdating) setIsUpdateModalOpen(false); }}
        site={{ location, primary_person }}
        onUpdate={handleUpdateSubmit}
        isUpdating={isUpdating}
      />

      <DialogAddContactModal
        isOpen={isAddContactModalOpen}
        onClose={() => setIsAddContactModalOpen(false)}
        locationCode={location.location_code}
        locationName={location.location_name}
        onSave={handleAddContactSave}
      />

      <DialogAddExistingContactModal
        isOpen={isAddExistingContactModalOpen}
        onClose={() => setIsAddExistingContactModalOpen(false)}
        locationCode={location.location_code}
        locationName={location.location_name}
        personCode={primary_person.person_code}
        onSave={handleAddExistingContactSave}
      />

      <DialogChangeNewPrimaryPersonModal 
        isOpen={isPersonModalOpen}
        onClose={() => setIsPersonModalOpen(false)}
        onSave={handleSavePrimaryPerson}
        currentPerson={primary_person}
      />

      <DialogLinkExistingPersonModal
        isOpen={isLinkModalOpen}
        onClose={() => setIsLinkModalOpen(false)}
        onSave={handleLinkPerson}
        currentPersonCode={primary_person.person_code}
      />
    </div>
  );
};

export default InternshipAreaDetailPage;