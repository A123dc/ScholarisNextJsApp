/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft, Building2, Mail, MapPin, Edit,
  Users, Info, Phone, Briefcase, UserCheck, CheckCircle2, XCircle,
  Link2
} from 'lucide-react';
import {
  Card, CardContent, CardHeader, CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useInternshipAreaDetails } from "@/hooks/feature/feedback/areas/useInternshipAreasData";
import { showToast } from '@/components/ui/showToast';
import PageHeader from '@/layout/PageHeader';
import BoxedSkeleton from '@/components/Skeletons/BoxedSkeleton';
import Badge from "@/components/custom-ui/Badge";
import { DialogChangeNewPrimaryPersonModal } from '@/components/features/areas/modals/DialogChangeNewPrimaryPersonModal';
import { linkExistingPrimaryPerson, updatePrimaryPerson } from '@/actions/internshipAction';
import { ILinkExistingPersonRequest, IUpdatePrimaryPersonRequest } from "@/types/internshipAreaType";
import { DialogLinkExistingPersonModal } from '@/components/features/areas/modals/DialogLinkExistingPersonModal';

const InternshipAreaDetailPage = () => {
  const params = useParams();
  const router = useRouter();
  const locationCode = params.areasId as string;

  const { data, isLoading, error, refresh } = useInternshipAreaDetails(locationCode);
  const [isPersonModalOpen, setIsPersonModalOpen] = useState(false);
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [processing, setProcessing] = useState(false);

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
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full">
            {/* UPDATED BUTTON TO OPEN MODAL */}
            <Button 
              onClick={() => setIsPersonModalOpen(true)} 
              variant="info" 
              className="flex-1 w-full" 
              disabled={processing}
            >
              <Edit className="h-4 w-4 mr-2" />
              Modifier Contact principal
            </Button>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full">
            {/* UPDATED BUTTON */}
            <Button 
              onClick={() => setIsLinkModalOpen(true)} 
              variant="outline" 
              className="flex-1 w-full border-indigo-200 text-indigo-700 hover:bg-indigo-50" 
              disabled={processing}
            >
              <Link2 className="h-4 w-4 mr-2" />
              Changer (Code existant)
            </Button>
          </div>
        </PageHeader>

        <div className='p-4'>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            
            {/* Informations Générales */}
            <Card className="border-0 shadow-sm gap-2">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg font-medium text-gray-900 flex items-center">
                  <Building2 className="h-5 w-5 mr-2 text-gray-600" />
                  Informations Générales
                </CardTitle>
                
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Nom du site</dt>
                    <dd className="mt-1 text-sm text-gray-900 font-medium">{location.location_name}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Capacité d&apos;accueil</dt>
                    <dd>
                        <Badge variant="info" label={location.default_capacity} description="places" size="sm" />
                    </dd>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Disponibilité</dt>
                    <dd className="mt-1 text-sm text-gray-900">{location.availability || 'Non défini'}</dd>
                  </div>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500 flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" /> Adresse
                  </dt>
                  <dd className="mt-1 text-sm text-gray-900">{location.address}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500 flex items-center gap-1">
                    <Info className="h-3.5 w-3.5" /> Notes
                  </dt>
                  <dd className="mt-1 text-sm text-gray-600 italic bg-gray-50 p-3 rounded">
                    {location.notes || 'Aucune note disponible.'}
                  </dd>
                </div>
              </CardContent>
            </Card>

            {/* Superviseur Principal */}
            <Card className="border-0 shadow-sm gap-2">
              <CardHeader>
                <CardTitle className="text-lg font-medium text-indigo-900 flex items-center">
                  <UserCheck className="h-5 w-5 mr-2 text-indigo-600" />
                 Contact (Superviseur) Principal
                </CardTitle>
                    
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-12 w-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-lg">
                    {primary_person.first_name[0]}{primary_person.last_name[0]}
                  </div>
                  <div>
                    <p className="text-base font-bold text-gray-900">{primary_person.first_name} {primary_person.last_name}</p>
                    <p className="text-sm text-indigo-600 flex items-center gap-1">
                       <Briefcase className="h-3 w-3" /> {primary_person.occupation}
                    </p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center text-sm text-gray-700">
                    <Mail className="h-4 w-4 mr-3 text-gray-400" />
                    {primary_person.email}
                  </div>
                  <div className="flex items-center text-sm text-gray-700">
                    <Phone className="h-4 w-4 mr-3 text-gray-400" />
                    {primary_person.phone_number}
                  </div>
                  <div className="flex items-center text-sm text-gray-700">
                    <MapPin className="h-4 w-4 mr-3 text-gray-400" />
                    {primary_person.address}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Liste des Contacts secondaires */}
            <Card className="border-0 shadow-sm xl:col-span-2 gap-2">
              <CardHeader className=" flex flex-row items-center justify-between">
                <CardTitle className="text-lg font-medium text-gray-900 flex items-center">
                  <Users className="h-5 w-5 mr-2 text-gray-600" />
                  Contacts Associés
                </CardTitle>
                <Badge variant="neutral" label={contacts.length} description="Contacts" size="sm" />
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {contacts.map((c) => (
                    <div key={c.entity_contact_code} className="p-4 border rounded-lg bg-white shadow-sm flex items-start justify-between">
                      <div className="space-y-1">
                        <p className="font-semibold text-sm text-gray-900">
                          {c.person.first_name} {c.person.last_name}
                        </p>
                        <p className="text-sm text-gray-500">{c.person.occupation}</p>
                        <div className="flex flex-col gap-1 mt-2">
                           <span className="text-sm flex items-center gap-2 text-gray-600">
                             <Mail className="h-3 w-3" /> {c.person.email}
                           </span>
                           <span className="text-sm flex items-center gap-2 text-gray-600">
                             <MapPin className="h-3 w-3" /> {c.person.address}
                           </span>
                           <span className="text-sm flex items-center gap-2 text-gray-600">
                             <Phone className="h-3 w-3" /> {c.person.phone_number}
                           </span>
                           
                        </div>
                      </div>
                      <Badge variant="info" value={c.relationship_type_code} label={c.relationship_type_code} size="sm" className="scale-75 origin-right" />
                        </div>
                  ))}
                </div>
              </CardContent>
            </Card>

          </div>
        </div>
      </div>

      <DialogChangeNewPrimaryPersonModal 
        isOpen={isPersonModalOpen}
        onClose={() => setIsPersonModalOpen(false)}
        onSave={handleSavePrimaryPerson}
        currentPerson={primary_person} // Pass existing data to pre-fill the form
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