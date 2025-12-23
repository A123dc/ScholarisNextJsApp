import { useState, useEffect, useCallback } from 'react';
import { getPublicListJobOffers, getPublicGetJobOfferDetails, CreateJobApplication } from '@/actions/publicApplicationAction';
import { IGetJobOfferFilters, IApplicationFormDetail } from '@/types/publicApplicationType';
import { showToast } from '@/components/ui/showToast';
import { RequiredDocumentCode } from '@/constant';

export const usePublicJobDetail = (offer_code?: string) => {
    const [data, setData] = useState<any | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const fetchDetail = useCallback(async (code: string) => {
        setIsLoading(true);
        setError(null);

        try {
            const result = await getPublicGetJobOfferDetails({ offer_code: code });
            console.log("result", result.data);

            if (result.code === "success") {
                setData(result.data.body);
            } else {
                setError(result.error || "Impossible de charger les détails.");
            }
        } catch (err) {
            setError("Erreur réseau.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (offer_code) {
            fetchDetail(offer_code);
        }
    }, [offer_code, fetchDetail]);

    return { 
        job: data, 
        isLoading, 
        error 
    };
};



export const usePublicJobOffers = (initialParams?: IGetJobOfferFilters) => {
    const [data, setData] = useState<any | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const fetchOffers = useCallback(async (params?: IGetJobOfferFilters) => {
        setIsLoading(true);
        setError(null);

        try {
            const result = await getPublicListJobOffers(params);
            
            if (result.code === "success") {
                setData(result.data);
            } else {
                setError(result.error || "Une erreur est survenue lors de la récupération.");
            }
        } catch (err) {
            setError("Erreur réseau ou serveur.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchOffers(initialParams);
    }, [fetchOffers]);

    return { 
        offers: data, 
        isLoading, 
        error, 
        refetch: fetchOffers 
    };
};


export default function usePublicApplicatioFormLogic(initialJobCode: string) {
  const [loading, setLoading] = useState(false);

  const initialData: IApplicationFormDetail = {
    applicant_email: "",
    applicant_first_name: "",
    applicant_last_name: "",
    gender: "",
    job_offer_code: initialJobCode,
    is_from_previous_institution: false,
    documents: [],
    relatives: [{ first_name: "", last_name: "", phone_number: "", relationship_type: "" }],
  };

  const [formData, setFormData] = useState<IApplicationFormDetail>(initialData);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: checked }));
  };

  const updateRelative = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updatedRelatives = [...prev.relatives];
      updatedRelatives[0] = { ...updatedRelatives[0], [name]: value };
      return { ...prev, relatives: updatedRelatives };
    });
  };

  const handleFileChange = (type_code: string, title: string, url: string) => {
    setFormData((prev) => {
        // Check if document of this type already exists
        const filteredDocs = prev.documents.filter(d => d.type_code !== type_code);
        
        return {
            ...prev,
            documents: [...filteredDocs, { type_code, title, content_url: url }],
        };
    });
    
    // showToast({
    //   variant: 'info',
    //   message: 'Document ajouté',
    //   description: `${title} a été joint avec succès.`,
    //   position: 'bottom-right'
    // });
  };

const handleSubmit = async (e: React.FormEvent, requiredCount: number) => {
    e.preventDefault();

    // 1. Check if the user has uploaded ALL required documents
    // If the backend requires 3 docs and the user only uploaded 1, we stop them here.
    if (formData.documents.length < requiredCount) {
        showToast({
            variant: "error-solid",
            message: "Documents manquants",
            description: `Veuillez joindre les ${requiredCount} documents demandés avant de soumettre.`,
            closeButton: true,
        });
        return; // Important: This prevents the API call from running
    }

    // 2. Start Loading only after validation passes
    setLoading(true);

    try {
        const result = await CreateJobApplication(formData);

        if (result.code === "success") {
            showToast({
                variant: "success-solid",
                message: "Candidature envoyée !",
                description: "Votre dossier a été transmis avec succès à notre équipe RH.",
                closeButton: true,
            });
            setFormData(initialData);
        } else {
            showToast({
                variant: "error-solid",
                message: "Échec de l'envoi",
                description: result.error || "Une erreur est survenue lors du traitement.",
                closeButton: true,
            });
        }
    } catch (err) {
        console.error("Submission Error:", err);
        showToast({
            variant: "error",
            message: "Erreur réseau",
            description: "Impossible de contacter le serveur. Veuillez vérifier votre connexion.",
        });
    } finally {
        setLoading(false);
    }
};

  return {
    formData,
    setFormData,
    handleChange,
    handleCheckboxChange,
    updateRelative,
    handleFileChange,
    handleSubmit,
    loading,
  };
  
}