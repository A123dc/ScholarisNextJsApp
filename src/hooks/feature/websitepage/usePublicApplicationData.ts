/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect, useCallback, useRef } from 'react';
import { getPublicListJobOffers, getPublicGetJobOfferDetails, CreateJobApplication } from '@/actions/publicApplicationAction';
import { IGetJobOfferFilters, IApplicationFormDetail } from '@/types/publicApplicationType';
import { showToast } from '@/components/ui/showToast';
import { RequiredDocumentCode } from '@/constant';



export default function usePublicApplicatioFormLogic(initialJobCode: string) {
  const [loading, setLoading] = useState(false);

  const initialData: IApplicationFormDetail = {
    applicant_email: "",
    applicant_first_name: "",
    applicant_last_name: "",
    phone_number: "",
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
    
  };

// Inside usePublicApplicatioFormLogic hook
// Change the type of 'data' from IApplicationFormDetail to FormData
const handleSubmit = async (data: FormData, requiredCount: number) => {
    
    // Note: Since we are now passing FormData, 
    // we assume validation was handled in the component 
    // or we can extract the JSON to count documents if needed.

    setLoading(true);

    try {
        // result will now correctly match the FormData expected by CreateJobApplication
        const result = await CreateJobApplication(data);

        if (result.code === "success") {
            showToast({
                variant: "success-solid",
                message: "Candidature envoyée !",
                description: "Votre dossier a été transmis avec succès.",
                closeButton: true,
            });
            return true; // Return success so modal can reset
        } else {
            showToast({
                variant: "error-solid",
                message: "Échec de l'envoi",
                description: result.error || "Une erreur est survenue.",
                closeButton: true,
            });
        }
    } catch (err) {
        showToast({ variant: "error", message: "Erreur réseau" });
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
    const initialParamsRef = useRef(initialParams);
    initialParamsRef.current = initialParams;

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
        fetchOffers(initialParamsRef.current);
    }, [fetchOffers]);

    return { 
        offers: data, 
        isLoading, 
        error, 
        refetch: fetchOffers 
    };
};









// import { useState, useEffect, useCallback } from 'react';
// import { getPublicListJobOffers, getPublicGetJobOfferDetails, CreateJobApplication } from '@/actions/publicApplicationAction';
// import { IGetJobOfferFilters, IApplicationFormDetail } from '@/types/publicApplicationType';
// import { showToast } from '@/components/ui/showToast';
// import { RequiredDocumentCode } from '@/constant';



// export default function usePublicApplicatioFormLogic(initialJobCode: string) {
//   const [loading, setLoading] = useState(false);

//   const initialData: IApplicationFormDetail = {
//     applicant_email: "",
//     applicant_first_name: "",
//     applicant_last_name: "",
//     phone_number: "",
//     gender: "",
//     job_offer_code: initialJobCode,
//     is_from_previous_institution: false,
//     documents: [],
//     relatives: [{ first_name: "", last_name: "", phone_number: "", relationship_type: "" }],
//   };

//   const [formData, setFormData] = useState<IApplicationFormDetail>(initialData);

//   const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
//     const { name, value } = e.target;
//     setFormData((prev) => ({ ...prev, [name]: value }));
//   };

//   const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const { name, checked } = e.target;
//     setFormData((prev) => ({ ...prev, [name]: checked }));
//   };

//   const updateRelative = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
//     const { name, value } = e.target;
//     setFormData((prev) => {
//       const updatedRelatives = [...prev.relatives];
//       updatedRelatives[0] = { ...updatedRelatives[0], [name]: value };
//       return { ...prev, relatives: updatedRelatives };
//     });
//   };

//   const handleFileChange = (type_code: string, title: string, url: string) => {
//     setFormData((prev) => {
//         // Check if document of this type already exists
//         const filteredDocs = prev.documents.filter(d => d.type_code !== type_code);
        
//         return {
//             ...prev,
//             documents: [...filteredDocs, { type_code, title, content_url: url }],
//         };
//     });
    
//   };

// // src/hooks/feature/websitepage/usePublicApplicationData.ts

// // Change 'e: React.FormEvent' to 'data: IApplicationFormDetail'
// // Replace your existing handleSubmit in usePublicApplicationData.ts
// const handleSubmit = async (data: IApplicationFormDetail, requiredCount: number) => {
    
//     // VALIDATE: Use 'data' (the values from React Hook Form)
//     if (data.documents.length < requiredCount) {
//         showToast({
//             variant: "error-solid",
//             message: "Documents manquants",
//             description: `Veuillez joindre les ${requiredCount} documents demandés avant de soumettre.`,
//             closeButton: true,
//         });
//         return; 
//     }

//     setLoading(true);

//     try {
//         // CALL ACTION: Pass 'data', not 'formData'
//         const result = await CreateJobApplication(data);

//         if (result.code === "success") {
//             showToast({
//                 variant: "success-solid",
//                 message: "Candidature envoyée !",
//                 description: "Votre dossier a été transmis avec succès.",
//                 closeButton: true,
//             });
//             // You might want to trigger a form reset in the modal here
//         } else {
//             showToast({
//                 variant: "error-solid",
//                 message: "Échec de l'envoi",
//                 description: result.error || "Une erreur est survenue.",
//                 closeButton: true,
//             });
//         }
//     } catch (err) {
//         showToast({ variant: "error", message: "Erreur réseau" });
//     } finally {
//         setLoading(false);
//     }
// };
//   return {
//     formData,
//     setFormData,
//     handleChange,
//     handleCheckboxChange,
//     updateRelative,
//     handleFileChange,
//     handleSubmit,
//     loading,
//   };
  
// }



// export const usePublicJobDetail = (offer_code?: string) => {
//     const [data, setData] = useState<any | null>(null);
//     const [isLoading, setIsLoading] = useState<boolean>(false);
//     const [error, setError] = useState<string | null>(null);

//     const fetchDetail = useCallback(async (code: string) => {
//         setIsLoading(true);
//         setError(null);

//         try {
//             const result = await getPublicGetJobOfferDetails({ offer_code: code });
//             console.log("result", result.data);

//             if (result.code === "success") {
//                 setData(result.data.body);
//             } else {
//                 setError(result.error || "Impossible de charger les détails.");
//             }
//         } catch (err) {
//             setError("Erreur réseau.");
//         } finally {
//             setIsLoading(false);
//         }
//     }, []);

//     useEffect(() => {
//         if (offer_code) {
//             fetchDetail(offer_code);
//         }
//     }, [offer_code, fetchDetail]);

//     return { 
//         job: data, 
//         isLoading, 
//         error 
//     };
// };



// export const usePublicJobOffers = (initialParams?: IGetJobOfferFilters) => {
//     const [data, setData] = useState<any | null>(null);
//     const [isLoading, setIsLoading] = useState<boolean>(true);
//     const [error, setError] = useState<string | null>(null);

//     const fetchOffers = useCallback(async (params?: IGetJobOfferFilters) => {
//         setIsLoading(true);
//         setError(null);

//         try {
//             const result = await getPublicListJobOffers(params);
            
//             if (result.code === "success") {
//                 setData(result.data);
//             } else {
//                 setError(result.error || "Une erreur est survenue lors de la récupération.");
//             }
//         } catch (err) {
//             setError("Erreur réseau ou serveur.");
//         } finally {
//             setIsLoading(false);
//         }
//     }, []);

//     useEffect(() => {
//         fetchOffers(initialParams);
//     }, [fetchOffers]);

//     return { 
//         offers: data, 
//         isLoading, 
//         error, 
//         refetch: fetchOffers 
//     };
// };

