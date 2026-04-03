"use client"
/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, User, Phone, FileText, Users, Calendar, CheckCircle, XCircle, UserPlus, AlertTriangle, Download } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';

import { formatDateToText, getStatusColor } from '@/lib/utils';
import { useParams } from 'next/navigation';
import { useRouter } from "@bprogress/next/app";
import { showToast } from '@/components/ui/showToast';
import { convertStudentApplication, downloadDocument, getStudentApplication, reviewStudentApplication } from '@/actions/studentAction';
import LoadingSpinner from '@/components/LoadingSpinner';
import { IGetApplicationDetail } from '@/types/userType';
import PageHeader from '@/layout/PageHeader';
import BoxedSkeleton from '@/components/Skeletons/BoxedSkeleton';
import CompactContentLayout from '@/layout/CompactContentLayout';
import { APPLICATION_STATUS } from '@/constant';

const ApplicationDetailPage: React.FC = () => {
  const params = useParams();
  const router = useRouter();
  const applicationCode = params.id as string;
  
  const [applicationData, setApplicationData] = useState<IGetApplicationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [processing, setProcessing] = useState(false);
  const [converting, setConverting] = useState(false);

  const loadApplicationDetails = useCallback(async () => {
    try {
      const result = await getStudentApplication(applicationCode);
      console.log('-->applicationData.result', result)
      if (result.code === 'success') {
        setApplicationData(result.data.body);
      } else {
        showToast({
          variant: "error-solid",
          message: 'Erreur',
          description: `Erreur lors du chargement des détails`,
          position: 'top-center',
        });
      }
    } catch (error) {
      showToast({
        variant: "error-solid",
        message: 'Erreur',
        description: `Une erreur s'est produite`,
        position: 'top-center',
      });
    } finally {
      setLoading(false);
    }
  }, [applicationCode]);

  useEffect(() => {
    loadApplicationDetails();
  }, [applicationCode, loadApplicationDetails]);

  const handleBack = () => {
    router.push('/dashboard/admin/students');
  };

  const handleApprove = async () => {
    setProcessing(true);
    try {
      const result = await reviewStudentApplication(applicationCode, 'APPROVED');
      console.log('-->handleApprove.result', result)
      if(result.code === 'success') {
        showToast({
          variant: "success-solid",
          message: 'Succès',
          description: 'Candidature approuvée avec succès',
          position: 'top-center',
        });
      }
      await loadApplicationDetails();
    } catch (error) {
      showToast({
        variant: "error-solid",
        message: 'Erreur',
        description: 'Erreur lors de l\'approbation',
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async () => {
    try {
      setProcessing(true);
      const result = await reviewStudentApplication(applicationCode, 'REJECTED', rejectionReason);
      if(result.code === 'success'){
        showToast({
          variant: "success-solid",
          message: 'Succès',
          description: 'Candidature rejetée',
        });
      }
        
      setRejectDialogOpen(false);
      await loadApplicationDetails();
    } catch (error) {
      showToast({
        variant: "error-solid",
        message: 'Erreur',
        description: 'Erreur lors du rejet',
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleConvert = async () => {
    setConverting(true);
    try {
      const result = await convertStudentApplication(applicationCode);
      console.log('-->handleConverted.result', result);

      if (result.code === 'success') {
        const convertedBody = result.data?.body as {
          user_code: string;
        };

        showToast({
          variant: "success-solid",
          message: 'Succès',
          description: 'Candidature convertie en étudiant avec succès',
        });

        if (convertedBody?.user_code) {
          router.push(`/dashboard/admin/students/annual-enrollment/${convertedBody.user_code}`);
          return;
        }

        await loadApplicationDetails();
      } else {
        showToast({
          variant: "error-solid",
          message: 'Erreur',
          description: 'Erreur lors de la conversion',
        });
      }
    } catch (error) {
      showToast({
        variant: "error-solid",
        message: 'Erreur',
        description: 'Erreur lors de la conversion',
      });
    } finally {
      setConverting(false);
    }
  };





  const getRelationshipLabel = (code: string) => {
    const labels: { [key: string]: string } = {
      'FATHER': 'Père',
      'MOTHER': 'Mère',
      'SPOUSE': 'Conjoint(e)',
      'SIBLING': 'Frère/Sœur',
      'CHILD': 'Enfant'
    };
    return labels[code] || code;
  };

  const canApprove = () => (applicationData?.application_status_code == 'SUBMITTED');
  const canReject = () => (applicationData?.application_status_code == 'SUBMITTED');
  const canConvert = () => applicationData?.application_status_code === 'APPROVED';

  const handleDownloadDocument = async (documentUrl: string | undefined, documentName: string) => {
    console.log('-->documentUrl', documentUrl)
    try {
      if(documentUrl) {
        const result = await downloadDocument(documentUrl);

        if (result.code === 'success' && result.data) {
          const byteCharacters = atob(result.data.content);
          const byteNumbers = new Array(byteCharacters.length);
          for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
          }
          const byteArray = new Uint8Array(byteNumbers);
          const blob = new Blob([byteArray], { type: result.data.contentType });

          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = documentName || 'document';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url);

          showToast({
            variant: "success-solid",
            message: 'Succès',
            description: 'Document téléchargé avec succès',
            position: 'top-center',
          });
        } else {
          showToast({
            variant: "error-solid",
            message: 'Erreur',
            description: 'Erreur lors du téléchargement du document',
            position: 'top-center',
          });
        }
      }
    } catch (error) {
      showToast({
        variant: "error-solid",
        message: 'Erreur',
        description: 'Erreur lors du téléchargement du document',
        position: 'top-center',
      });
    }
  };

  // Affichage du loader pendant le chargement
  if (loading) {
    return (
      <BoxedSkeleton />
    );
  }

  // Affichage d'erreur si les données ne sont pas disponibles
  if (!applicationData) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className=" mx-auto">
          <div className="flex items-center space-x-4 mb-6">
            <Button variant="outline" size="sm" onClick={handleBack}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Button>
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">
                Détail de la Candidature
              </h1>
            </div>
          </div>
          
          <Card className="border-0 shadow-sm">
            <CardContent className="p-8 text-center">
              <div className="flex flex-col items-center space-y-4">
                <AlertTriangle className="h-12 w-12 text-gray-400" />
                <div>
                  <p className="text-lg font-medium text-gray-900">Aucune donnée trouvée</p>
                  <p className="text-gray-500">Les informations de cette candidature sont indisponibles.</p>
                </div>
                <Button variant="outline" onClick={() => loadApplicationDetails()}>
                  Réessayer
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }


  return (
    <div className="min-h-screen">
      {/* Header section */}
      <PageHeader
        backLabel='Candidatures'
        title={`Détail de la Candidature`}
        description={`${applicationData.application_code} • Soumise le ${formatDateToText(applicationData.submitted_at)}`}
        backUrl='/dashboard/admin/students'
        status={
          <Badge className={getStatusColor(applicationData.application_status_code)}>
            {APPLICATION_STATUS.find((s) => s.value === applicationData.application_status_code)?.label ?? applicationData.application_status_code}
          </Badge>
        }
      >

        <div className="flex items-center justify-end space-x-3">
          {canApprove() && (
            <Button 
              onClick={handleApprove}
              disabled={processing}
              variant={'success'}
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Approuver
            </Button>
          )}
          
          {canReject() && (
            <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="danger">
                  <XCircle className="h-4 w-4 mr-2" />
                  Rejeter
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Rejeter la candidature</DialogTitle>
                  <DialogDescription>
                    Veuillez indiquer la raison du rejet. Cette action est irréversible.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <Textarea
                    placeholder="Raison du rejet..."
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    className="min-h-[100px]"
                  />
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setRejectDialogOpen(false)}>
                    Annuler
                  </Button>
                  <Button 
                    onClick={handleReject}
                    disabled={processing || !rejectionReason.trim()}
                    className="bg-red-600 hover:bg-red-700 text-white"
                  >
                    Confirmer le rejet
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}

          {canConvert() && (
            <Button 
              onClick={handleConvert}
              disabled={converting}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <UserPlus className="h-4 w-4 mr-2" />
              {converting ? 'Conversion...' : 'Convertir en Étudiant'}
            </Button>
          )}
        </div>
      </PageHeader>

      <div className="mx-auto space-y-6 p-6">

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Informations personnelles */}
          <CompactContentLayout
            title="Informations personnelles"
            icon={<User className="h-5 w-5 text-blue-600" />}
            cardClassName="border-0 shadow-sm overflow-hidden"
            contentClassName="space-y-4"
          >
            <div className="grid grid-cols-2 gap-4">
              <div>
                <dt className="text-sm font-medium text-gray-500">Prénom</dt>
                <dd className="mt-1 text-sm text-gray-900 font-medium">{applicationData.first_name}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Nom de famille</dt>
                <dd className="mt-1 text-sm text-gray-900 font-medium">{applicationData.last_name}</dd>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <dt className="text-sm font-medium text-gray-500">Date de naissance</dt>
                <dd className="mt-1 text-sm text-gray-900">{formatDateToText(applicationData.date_of_birth)}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Lieu de naissance</dt>
                <dd className="mt-1 text-sm text-gray-900">{applicationData.place_of_birth}</dd>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <dt className="text-sm font-medium text-gray-500">Genre</dt>
                <dd className="mt1 text-sm text-gray-900">{applicationData.gender === 'MALE' ? 'Masculin' : 'Féminin'}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Village/Localité</dt>
                <dd className="mt-1 text-sm text-gray-900">{applicationData.village || 'Non renseigné'}</dd>
              </div>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Niveau d&apos;éducation</dt>
              <dd className="mt-1 text-sm text-gray-900">{applicationData.education_level_code}</dd>
            </div>
          </CompactContentLayout>

          {/* Informations de contact */}
          <CompactContentLayout
            title="Coordonnées"
            icon={<Phone className="h-5 w-5 text-emerald-600" />}
            cardClassName="border-0 shadow-sm overflow-hidden"
            contentClassName="space-y-4"
          >
            <div>
              <dt className="text-sm font-medium text-gray-500">Adresse e-mail</dt>
              <dd className="mt-1 text-sm text-gray-900 font-medium">{applicationData.email}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Numéro de téléphone</dt>
              <dd className="mt-1 text-sm text-gray-900">{applicationData.phone_number || 'Non renseigné'}</dd>
            </div>
            <Separator />
            <div className="space-y-3">
              <h4 className="font-medium text-gray-900">Pièce d&apos;identité</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-sm font-medium text-gray-500">N° CNI</dt>
                  <dd className="mt-1 text-sm text-gray-900">{applicationData.cni_number || 'Non renseigné'}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Date d&apos;émission</dt>
                  <dd className="mt-1 text-sm text-gray-900">{formatDateToText(applicationData.cni_issue_date)}</dd>
                </div>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Lieu d&apos;émission</dt>
                <dd className="mt-1 text-sm text-gray-900">{applicationData.cni_issue_location || 'Non renseigné'}</dd>
              </div>
            </div>
          </CompactContentLayout>

          {/* Programme d'études */}
          <CompactContentLayout
            title="Programme d'études"
            icon={<FileText className="h-5 w-5 text-orange-600" />}
            cardClassName="border-0 shadow-sm overflow-hidden"
            contentClassName="space-y-4"
          >
            <div>
              <dt className="text-sm font-medium text-gray-500">Programme</dt>
              <dd className="mt-1 text-sm text-gray-900 font-medium">{applicationData.cirriculum.program_name}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Curriculum</dt>
              <dd className="mt-1 text-sm text-gray-900">{applicationData.cirriculum.curriculum_name}</dd>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <dt className="text-sm font-medium text-gray-500">Code programme</dt>
                <dd className="mt-1 text-sm text-gray-900 font-mono">{applicationData.cirriculum.program_code}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Niveau d&apos;études</dt>
                <dd className="mt-1 text-sm text-gray-900">{applicationData.cirriculum.study_level}</dd>
              </div>
            </div>
          </CompactContentLayout>

          {/* Traitement */}
          <CompactContentLayout
            title="Informations de traitement"
            icon={<Calendar className="h-5 w-5 text-rose-600" />}
            cardClassName="border-0 shadow-sm overflow-hidden"
            contentClassName="space-y-4"
          >
            <div className="grid grid-cols-2 gap-4">
              <div>
                <dt className="text-sm font-medium text-gray-500">Date de soumission</dt>
                <dd className="mt-1 text-sm text-gray-900">{formatDateToText(applicationData.submitted_at)}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Date de traitement</dt>
                <dd className="mt-1 text-sm text-gray-900">{formatDateToText(applicationData.processed_at)}</dd>
              </div>
            </div>
            {applicationData.rejection_reason && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <dt className="text-sm font-medium text-red-800">Raison du rejet</dt>
                <dd className="mt-1 text-sm text-red-700">{applicationData.rejection_reason}</dd>
              </div>
            )}
          </CompactContentLayout>
        </div>

        {/* Proches */}
        {applicationData.relatives && applicationData.relatives.length > 0 && (
          <CompactContentLayout
            title="Personnes de référence"
            icon={<Users className="h-5 w-5 text-violet-600" />}
            cardClassName="border-0 shadow-sm overflow-hidden"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {applicationData.relatives.map((relative, index) => (
                <div key={index} className="bg-gradient-to-br from-violet-50 to-purple-50 border border-violet-200 rounded-lg p-4 space-y-3 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary" className="text-xs bg-violet-100 text-violet-700">
                      {getRelationshipLabel(relative.relationship_type_code)}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <p className="font-medium text-gray-900">
                      {relative.last_name} {relative.first_name}
                    </p>
                    {relative.phone_number && (
                      <p className="text-sm text-gray-600 flex items-center">
                        <Phone className="h-3 w-3 mr-1" />
                        {relative.phone_number}
                      </p>
                    )}
                    {relative.occupation && (
                      <p className="text-sm text-gray-600">{relative.occupation}</p>
                    )}
                    {relative.address && (
                      <p className="text-sm text-gray-600">{relative.address}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CompactContentLayout>
        )}

        {/* Documents */}
        <CompactContentLayout
          title="Documents joints"
          icon={<FileText className="h-5 w-5 text-sky-600" />}
          cardClassName="border-0 shadow-sm overflow-hidden"
        >
          {applicationData.documents.length === 0 ? (
            <div className="text-center py-6">
              <FileText className="h-8 w-8 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-500">Aucun document attaché</p>
            </div>
          ) : (
            <div className="space-y-3">
              {applicationData.documents.map((doc, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gradient-to-r from-sky-50 to-blue-50 border border-sky-200 rounded-lg hover:shadow-md transition-all hover:border-sky-300">
                  <div className="flex items-center">
                    <FileText className="h-4 w-4 text-sky-600 mr-3" />
                    <span className="text-sm font-medium text-gray-900">
                      {doc.title || `Document ${index + 1}`}
                    </span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownloadDocument(doc.content_url, doc.title || `document-${index + 1}`)}
                    className="hover:bg-sky-100 hover:text-sky-700 hover:border-sky-400"
                  >
                    <Download className="h-4 w-4 mr-1" />
                    Télécharger
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CompactContentLayout>
      </div>
    </div>
  );
};

export default ApplicationDetailPage;