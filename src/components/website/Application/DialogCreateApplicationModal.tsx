"use client";

import React from "react";
import { useForm, Controller } from "react-hook-form";
import french from "@/i18next/french";
import usePublicApplicatioFormLogic from "@/hooks/feature/websitepage/usePublicApplicationData";
import { IRequiredDocumentInfo } from "@/types/recrutementTypes";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Send, CheckCircle2, Trash2, FileText } from "lucide-react";
import { showToast } from '@/components/ui/showToast';
import { IApplicationFormDetail } from "@/types/publicApplicationType";

interface ModalProps {
  jobCode: string;
  requiredDocs: IRequiredDocumentInfo[];
}

interface IApplicationForm {
  applicant_first_name: string;
  applicant_last_name: string;
  applicant_email: string;
  phone_number: string;
  gender: string;
  is_from_previous_institution: boolean;
  job_offer_code: string;
  relatives: Array<{
    first_name: string;
    last_name: string;
    phone_number: string;
    relationship_type: string;
  }>;
  documents: Array<{
    type_code: string;
    title: string;
    file_url: string;
  }>;
}

const DialogCreateApplicationModal: React.FC<ModalProps> = ({ jobCode, requiredDocs }) => {
  const { handleSubmit: submitLogic, loading } = usePublicApplicatioFormLogic(jobCode);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm<IApplicationForm>({
    defaultValues: {
      applicant_first_name: "",
      applicant_last_name: "",
      applicant_email: "",
      phone_number: "",
      gender: "",
      is_from_previous_institution: false,
      job_offer_code: jobCode,
      relatives: [{ first_name: "", last_name: "", phone_number: "", relationship_type: "" }],
      documents: [],
    },
  });

  const watchedDocuments = watch("documents");

const onSubmit = async (formData: IApplicationForm) => {
  // 1. Manual Validation for required documents (since they are dynamic)
  if (formData.documents.length < requiredDocs.length) {
    showToast({
      variant: "error-solid",
      message: "Documents manquants",
      description: `Veuillez joindre les ${requiredDocs.length} documents demandés.`,
      closeButton: true,
    });
    return;
  }

  const dataPayload = new FormData();

  // 2. Prepare the JSON data structure
  const applicationDetails = {
    applicant_first_name: formData.applicant_first_name,
    applicant_last_name: formData.applicant_last_name,
    applicant_email: formData.applicant_email,
    phone_number: formData.phone_number,
    gender: formData.gender,
    is_from_previous_institution: formData.is_from_previous_institution,
    job_offer_code: jobCode,
    relatives: formData.relatives,
    // Just metadata for documents, content_url will be set by the server
    documents: formData.documents.map(d => ({ 
        type_code: d.type_code, 
        title: d.title,
        content_url: "" 
    }))
  };

  // 3. Append the JSON and the binary files
  dataPayload.append("applicationData", JSON.stringify(applicationDetails));

  formData.documents.forEach((doc: any) => {
    if (doc.file) {
      // Key must match the logic in your Server Action: formData.get(`file_${doc.type_code}`)
      dataPayload.append(`file_${doc.type_code}`, doc.file);
    }
  });

  // 4. Call the hook's logic - types now match!
  await submitLogic(dataPayload, requiredDocs.length);
};
  const handleRemoveDocument = (typeCode: string) => {
  const currentDocs = watch("documents");
  const updatedDocs = currentDocs.filter((d) => d.type_code !== typeCode);
  setValue("documents", updatedDocs);
};

  return (
    // Increased max-width to 5xl for a wider form appearance
    <div className="max-w-5xl mx-auto py-10 px-4">
      <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12 border border-gray-100">
        <h2 className="text-3xl font-bold text-[#3b2c6a] mb-10 text-center">
          Postuler à ce poste
        </h2>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          
          {/* --- SECTION: Personal Info (All Full Width) --- */}
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="applicant_first_name">Prénom <span className="text-red-500">*</span></Label>
              <Input
                id="applicant_first_name"
                {...register("applicant_first_name", { required: "Le prénom est requis" })}
                placeholder="Votre prénom"
                className={errors.applicant_first_name ? "border-red-500 h-12 w-full" : "h-12 w-full"}
              />
              {errors.applicant_first_name && <p className="text-red-500 text-xs">{errors.applicant_first_name.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="applicant_last_name">Nom <span className="text-red-500">*</span></Label>
              <Input
                id="applicant_last_name"
                {...register("applicant_last_name", { required: "Le nom est requis" })}
                placeholder="Votre nom"
                className={errors.applicant_last_name ? "border-red-500 h-12 w-full" : "h-12 w-full"}
              />
              {errors.applicant_last_name && <p className="text-red-500 text-xs">{errors.applicant_last_name.message}</p>}
            </div>

             <div className="space-y-2">
                <Label htmlFor="phone_number">Numéro de téléphone <span className="text-red-500">*</span></Label>
                <Input
                  id="phone_number"
                  type="tel"
                  {...register("phone_number", { 
                      required: "Le numéro de téléphone est requis",
                      pattern: { 
                        value: /^[0-9+\s-]{8,15}$/, 
                        message: "Format de téléphone invalide (8-15 chiffres)" 
                      }
                  })}
                  placeholder="Ex: +237 000000000"
                  className={errors.phone_number ? "border-red-500 h-12 w-full" : "h-12 w-full"}
                />
                {errors.phone_number && <p className="text-red-500 text-xs">{errors.phone_number.message}</p>}
              </div>

            <div className="space-y-2">
              <Label>Genre <span className="text-red-500">*</span></Label>
              <Controller
                name="gender"
                control={control}
                rules={{ required: "Le genre est requis" }}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <SelectTrigger className={errors.gender ? "border-red-500 h-12 w-full" : "h-12 w-full"}>
                      <SelectValue placeholder="Sélectionnez votre genre" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MALE">Masculin</SelectItem>
                      <SelectItem value="FEMALE">Féminin</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.gender && <p className="text-red-500 text-xs">{errors.gender.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="applicant_email">{french.contacts_email} <span className="text-red-500">*</span></Label>
              <Input
                id="applicant_email"
                type="email"
                {...register("applicant_email", { 
                    required: "L'email est requis",
                    pattern: { value: /^\S+@\S+$/i, message: "Email invalide" }
                })}
                placeholder={french.contacts_emailPlaceholder}
                className={errors.applicant_email ? "border-red-500 h-12 w-full" : "h-12 w-full"}
              />
              {errors.applicant_email && <p className="text-red-500 text-xs">{errors.applicant_email.message}</p>}
            </div>
          </div>

          {/* SECTION: Previous Institution */}
          <div className="flex flex-row items-center space-x-4 rounded-xl border p-5 bg-orange-50/30 border-orange-100">
            <Controller
              name="is_from_previous_institution"
              control={control}
              render={({ field }) => (
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  className="h-5 w-5"
                />
              )}
            />
            <Label className="text-sm font-medium text-[#3b2c6a] cursor-pointer">
              Avez-vous déjà travaillé dans une institution partenaire ?
            </Label>
          </div>

          {/* SECTION: Relative (Emergency Contact) - Full Width Grid */}
          <div className="p-8 border border-gray-200 rounded-2xl bg-gray-50/30 space-y-6">
            <h3 className="text-sm font-bold text-[#3b2c6a] uppercase tracking-widest">Contact d&apos;urgence</h3>
            <div className="grid grid-cols-1 gap-6">
              <div className="space-y-2">
                <Label>Prénom du proche <span className="text-red-500">*</span></Label>
                <Input
                  {...register("relatives.0.first_name", { required: "Requis" })}
                  className="bg-white h-11 w-full"
                />
              </div>
              <div className="space-y-2">
                <Label>Nom du proche <span className="text-red-500">*</span></Label>
                <Input
                  {...register("relatives.0.last_name", { required: "Requis" })}
                  className="bg-white h-11 w-full"
                />
              </div>
              <div className="space-y-2">
                <Label>Téléphone <span className="text-red-500">*</span></Label>
                <Input
                  {...register("relatives.0.phone_number", { required: "Requis" })}
                  className="bg-white h-11 w-full"
                />
              </div>
              <div className="space-y-2">
                <Label>Relation <span className="text-red-500">*</span></Label>
                <Controller
                  name="relatives.0.relationship_type"
                  control={control}
                  rules={{ required: "Requis" }}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <SelectTrigger className="bg-white h-11 w-full">
                        <SelectValue placeholder="Type de relation" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="FATHER">Père</SelectItem>
                        <SelectItem value="MOTHER">Mère</SelectItem>
                        {/* <SelectItem value="SPOUSE">Conjoint(e)</SelectItem>
                        <SelectItem value="FRIEND">Ami(e)</SelectItem> */}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
            </div>
          </div>

            {/* Dynamic Documents Section */}         
            <div className="space-y-4">
            <h3 className="text-sm font-bold text-[#3b2c6a] uppercase tracking-widest">
                Documents requis
            </h3>
            <div className="space-y-4">
                {requiredDocs.map((doc) => {
                // Find the specific uploaded document to get its filename/title
                const uploadedDoc = watchedDocuments.find((d) => d.type_code === doc.type_code);
                const isUploaded = !!uploadedDoc;

                return (
                    <div
                    key={doc.type_code}
                    className={`flex flex-col gap-4 p-6 rounded-xl border transition-all ${
                        isUploaded ? "bg-green-50 border-green-200" : "bg-white border-gray-200"
                    }`}
                    >
                    <div className="flex justify-between items-center">
                        <Label className="text-base font-semibold text-[#3b2c6a]">
                        {doc.title} <span className="text-red-500">*</span>
                        </Label>
                        
                        {isUploaded && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveDocument(doc.type_code)}
                            className="text-red-500 hover:text-red-700 hover:bg-red-50 h-8 px-2"
                        >
                            <Trash2 className="w-4 h-4 mr-1" />
                            Supprimer
                        </Button>
                        )}
                    </div>
                  {/* We need to store the actual File object so the server can read it. */}
                    {!isUploaded ? (
                      <Input
                        type="file"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            // Create a temporary preview URL and store the actual file object
                            const currentDocs = [...watchedDocuments];
                            const index = currentDocs.findIndex((d) => d.type_code === doc.type_code);
                            
                            const newDoc = {
                              type_code: doc.type_code,
                              title: file.name,
                              file_url: "", // Leave empty, server will fill this
                              file: file,   // Store the actual File object temporarily
                            };

                            if (index > -1) currentDocs[index] = newDoc;
                            else currentDocs.push(newDoc);

                            setValue("documents", currentDocs);
                          }
                        }}
                        className="h-12 w-full cursor-pointer file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100"
                      />
                    ) : (
                        /* This part now shows the Document Name instead of the help text */
                        <div className="flex items-center gap-2 p-3 bg-white rounded-lg border border-green-100 text-green-700 shadow-sm">
                        <FileText className="w-5 h-5 text-green-500" />
                        <span className="text-sm font-medium truncate">
                            {uploadedDoc.title}
                        </span>
                        <CheckCircle2 className="w-4 h-4 ml-auto text-green-500" />
                        </div>
                    )}
                    </div>
                );
                })}
            </div>
            </div>

          {/* Job Offer Code */}
          <div className="pt-4">
            <Label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Code de référence de l&apos;offre</Label>
            <Input
              value={jobCode}
              disabled
              className="bg-gray-50 border-gray-100 text-gray-500 font-mono text-sm h-12 w-full mt-1"
            />
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={loading}
            className={`w-full h-16 text-xl font-extrabold shadow-xl transition-all rounded-2xl ${
              loading ? "bg-gray-400" : "bg-[#ff9900] hover:bg-[#e68a00] hover:scale-[1.01] active:scale-[0.99]"
            }`}
          >
            {loading ? (
              "Traitement en cours..."
            ) : (
              <>
                <Send className="w-6 h-6 mr-3" />
                {french.contacts_sendMessageButton}
              </>
            )}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default DialogCreateApplicationModal;








// "use client";

// import React from "react";
// import { useForm, Controller } from "react-hook-form";
// import french from "@/i18next/french";
// import usePublicApplicatioFormLogic from "@/hooks/feature/websitepage/usePublicApplicationData";
// import { IRequiredDocumentInfo } from "@/types/recrutementTypes";
// import { Label } from "@/components/ui/label";
// import { Input } from "@/components/ui/input";
// import { Button } from "@/components/ui/button";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/components/ui/select";
// import { Checkbox } from "@/components/ui/checkbox";
// import { Send, CheckCircle2, Trash2, FileText } from "lucide-react";
// import { IApplicationFormDetail } from "@/types/publicApplicationType";

// interface ModalProps {
//   jobCode: string;
//   requiredDocs: IRequiredDocumentInfo[];
// }

// interface IApplicationForm {
//   applicant_first_name: string;
//   applicant_last_name: string;
//   applicant_email: string;
//   phone_number: string;
//   gender: string;
//   is_from_previous_institution: boolean;
//   job_offer_code: string;
//   relatives: Array<{
//     first_name: string;
//     last_name: string;
//     phone_number: string;
//     relationship_type: string;
//   }>;
//   documents: Array<{
//     type_code: string;
//     title: string;
//     file_url: string;
//   }>;
// }

// const DialogCreateApplicationModal: React.FC<ModalProps> = ({ jobCode, requiredDocs }) => {
//   const { handleSubmit: submitLogic, loading } = usePublicApplicatioFormLogic(jobCode);

//   const {
//     register,
//     handleSubmit,
//     control,
//     watch,
//     setValue,
//     formState: { errors },
//   } = useForm<IApplicationForm>({
//     defaultValues: {
//       applicant_first_name: "",
//       applicant_last_name: "",
//       applicant_email: "",
//       phone_number: "",
//       gender: "",
//       is_from_previous_institution: false,
//       job_offer_code: jobCode,
//       relatives: [{ first_name: "", last_name: "", phone_number: "", relationship_type: "" }],
//       documents: [],
//     },
//   });

//   const watchedDocuments = watch("documents");

//   const onSubmit = async (formData: IApplicationForm) => {
//   // 1. Format the documents to match the IApplicationDocument interface (content_url)
//   const formattedData: IApplicationFormDetail = {
//     ...formData,
//     job_offer_code: jobCode,
//     documents: formData.documents.map((doc) => ({
//       type_code: doc.type_code,
//       title: doc.title,
//       content_url: doc.file_url, // Map file_url from form to content_url for API
//     })),
//   };

//   // 2. Pass the formatted data to your hook's submit logic
//   await submitLogic(formattedData, requiredDocs.length);
// };

//   const handleRemoveDocument = (typeCode: string) => {
//   const currentDocs = watch("documents");
//   const updatedDocs = currentDocs.filter((d) => d.type_code !== typeCode);
//   setValue("documents", updatedDocs);
// };

//   return (
//     // Increased max-width to 5xl for a wider form appearance
//     <div className="max-w-5xl mx-auto py-10 px-4">
//       <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12 border border-gray-100">
//         <h2 className="text-3xl font-bold text-[#3b2c6a] mb-10 text-center">
//           Postuler à ce poste
//         </h2>

//         <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          
//           {/* --- SECTION: Personal Info (All Full Width) --- */}
//           <div className="space-y-6">
//             <div className="space-y-2">
//               <Label htmlFor="applicant_first_name">Prénom <span className="text-red-500">*</span></Label>
//               <Input
//                 id="applicant_first_name"
//                 {...register("applicant_first_name", { required: "Le prénom est requis" })}
//                 placeholder="Votre prénom"
//                 className={errors.applicant_first_name ? "border-red-500 h-12 w-full" : "h-12 w-full"}
//               />
//               {errors.applicant_first_name && <p className="text-red-500 text-xs">{errors.applicant_first_name.message}</p>}
//             </div>

//             <div className="space-y-2">
//               <Label htmlFor="applicant_last_name">Nom <span className="text-red-500">*</span></Label>
//               <Input
//                 id="applicant_last_name"
//                 {...register("applicant_last_name", { required: "Le nom est requis" })}
//                 placeholder="Votre nom"
//                 className={errors.applicant_last_name ? "border-red-500 h-12 w-full" : "h-12 w-full"}
//               />
//               {errors.applicant_last_name && <p className="text-red-500 text-xs">{errors.applicant_last_name.message}</p>}
//             </div>

//              <div className="space-y-2">
//                 <Label htmlFor="phone_number">Numéro de téléphone <span className="text-red-500">*</span></Label>
//                 <Input
//                   id="phone_number"
//                   type="tel"
//                   {...register("phone_number", { 
//                       required: "Le numéro de téléphone est requis",
//                       pattern: { 
//                         value: /^[0-9+\s-]{8,15}$/, 
//                         message: "Format de téléphone invalide (8-15 chiffres)" 
//                       }
//                   })}
//                   placeholder="Ex: +237 000000000"
//                   className={errors.phone_number ? "border-red-500 h-12 w-full" : "h-12 w-full"}
//                 />
//                 {errors.phone_number && <p className="text-red-500 text-xs">{errors.phone_number.message}</p>}
//               </div>

//             <div className="space-y-2">
//               <Label>Genre <span className="text-red-500">*</span></Label>
//               <Controller
//                 name="gender"
//                 control={control}
//                 rules={{ required: "Le genre est requis" }}
//                 render={({ field }) => (
//                   <Select onValueChange={field.onChange} defaultValue={field.value}>
//                     <SelectTrigger className={errors.gender ? "border-red-500 h-12 w-full" : "h-12 w-full"}>
//                       <SelectValue placeholder="Sélectionnez votre genre" />
//                     </SelectTrigger>
//                     <SelectContent>
//                       <SelectItem value="MALE">Masculin</SelectItem>
//                       <SelectItem value="FEMALE">Féminin</SelectItem>
//                     </SelectContent>
//                   </Select>
//                 )}
//               />
//               {errors.gender && <p className="text-red-500 text-xs">{errors.gender.message}</p>}
//             </div>

//             <div className="space-y-2">
//               <Label htmlFor="applicant_email">{french.contacts_email} <span className="text-red-500">*</span></Label>
//               <Input
//                 id="applicant_email"
//                 type="email"
//                 {...register("applicant_email", { 
//                     required: "L'email est requis",
//                     pattern: { value: /^\S+@\S+$/i, message: "Email invalide" }
//                 })}
//                 placeholder={french.contacts_emailPlaceholder}
//                 className={errors.applicant_email ? "border-red-500 h-12 w-full" : "h-12 w-full"}
//               />
//               {errors.applicant_email && <p className="text-red-500 text-xs">{errors.applicant_email.message}</p>}
//             </div>
//           </div>

//           {/* SECTION: Previous Institution */}
//           <div className="flex flex-row items-center space-x-4 rounded-xl border p-5 bg-orange-50/30 border-orange-100">
//             <Controller
//               name="is_from_previous_institution"
//               control={control}
//               render={({ field }) => (
//                 <Checkbox
//                   checked={field.value}
//                   onCheckedChange={field.onChange}
//                   className="h-5 w-5"
//                 />
//               )}
//             />
//             <Label className="text-sm font-medium text-[#3b2c6a] cursor-pointer">
//               Avez-vous déjà travaillé dans une institution partenaire ?
//             </Label>
//           </div>

//           {/* SECTION: Relative (Emergency Contact) - Full Width Grid */}
//           <div className="p-8 border border-gray-200 rounded-2xl bg-gray-50/30 space-y-6">
//             <h3 className="text-sm font-bold text-[#3b2c6a] uppercase tracking-widest">Contact d&apos;urgence</h3>
//             <div className="grid grid-cols-1 gap-6">
//               <div className="space-y-2">
//                 <Label>Prénom du proche <span className="text-red-500">*</span></Label>
//                 <Input
//                   {...register("relatives.0.first_name", { required: "Requis" })}
//                   className="bg-white h-11 w-full"
//                 />
//               </div>
//               <div className="space-y-2">
//                 <Label>Nom du proche <span className="text-red-500">*</span></Label>
//                 <Input
//                   {...register("relatives.0.last_name", { required: "Requis" })}
//                   className="bg-white h-11 w-full"
//                 />
//               </div>
//               <div className="space-y-2">
//                 <Label>Téléphone <span className="text-red-500">*</span></Label>
//                 <Input
//                   {...register("relatives.0.phone_number", { required: "Requis" })}
//                   className="bg-white h-11 w-full"
//                 />
//               </div>
//               <div className="space-y-2">
//                 <Label>Relation <span className="text-red-500">*</span></Label>
//                 <Controller
//                   name="relatives.0.relationship_type"
//                   control={control}
//                   rules={{ required: "Requis" }}
//                   render={({ field }) => (
//                     <Select onValueChange={field.onChange} defaultValue={field.value}>
//                       <SelectTrigger className="bg-white h-11 w-full">
//                         <SelectValue placeholder="Type de relation" />
//                       </SelectTrigger>
//                       <SelectContent>
//                         <SelectItem value="FATHER">Père</SelectItem>
//                         <SelectItem value="MOTHER">Mère</SelectItem>
//                         <SelectItem value="SPOUSE">Conjoint(e)</SelectItem>
//                         <SelectItem value="FRIEND">Ami(e)</SelectItem>
//                       </SelectContent>
//                     </Select>
//                   )}
//                 />
//               </div>
//             </div>
//           </div>

//             {/* Dynamic Documents Section */}         
//             <div className="space-y-4">
//             <h3 className="text-sm font-bold text-[#3b2c6a] uppercase tracking-widest">
//                 Documents requis
//             </h3>
//             <div className="space-y-4">
//                 {requiredDocs.map((doc) => {
//                 // Find the specific uploaded document to get its filename/title
//                 const uploadedDoc = watchedDocuments.find((d) => d.type_code === doc.type_code);
//                 const isUploaded = !!uploadedDoc;

//                 return (
//                     <div
//                     key={doc.type_code}
//                     className={`flex flex-col gap-4 p-6 rounded-xl border transition-all ${
//                         isUploaded ? "bg-green-50 border-green-200" : "bg-white border-gray-200"
//                     }`}
//                     >
//                     <div className="flex justify-between items-center">
//                         <Label className="text-base font-semibold text-[#3b2c6a]">
//                         {doc.title} <span className="text-red-500">*</span>
//                         </Label>
                        
//                         {isUploaded && (
//                         <Button
//                             type="button"
//                             variant="ghost"
//                             size="sm"
//                             onClick={() => handleRemoveDocument(doc.type_code)}
//                             className="text-red-500 hover:text-red-700 hover:bg-red-50 h-8 px-2"
//                         >
//                             <Trash2 className="w-4 h-4 mr-1" />
//                             Supprimer
//                         </Button>
//                         )}
//                     </div>

//                     {!isUploaded ? (
//                         <Input
//                         type="file"
//                         onChange={(e) => {
//                             const file = e.target.files?.[0];
//                             if (file) {
//                             // In a real app, you'd upload the file and get a URL. 
//                             // For now, we store the actual filename in 'title' to display it.
//                             const dummyUrl = `https://storage.link/upload-${file.name}`;
//                             const currentDocs = [...watchedDocuments];
//                             const index = currentDocs.findIndex((d) => d.type_code === doc.type_code);
                            
//                             const newDoc = {
//                                 type_code: doc.type_code,
//                                 title: file.name, // Store the actual filename here
//                                 file_url: dummyUrl,
//                             };

//                             if (index > -1) currentDocs[index] = newDoc;
//                             else currentDocs.push(newDoc);

//                             setValue("documents", currentDocs);
//                             }
//                         }}
//                         className="h-12 w-full cursor-pointer file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-orange-50 file:text-orange-700 hover:file:bg-orange-100"
//                         />
//                     ) : (
//                         /* This part now shows the Document Name instead of the help text */
//                         <div className="flex items-center gap-2 p-3 bg-white rounded-lg border border-green-100 text-green-700 shadow-sm">
//                         <FileText className="w-5 h-5 text-green-500" />
//                         <span className="text-sm font-medium truncate">
//                             {uploadedDoc.title}
//                         </span>
//                         <CheckCircle2 className="w-4 h-4 ml-auto text-green-500" />
//                         </div>
//                     )}
//                     </div>
//                 );
//                 })}
//             </div>
//             </div>

//           {/* Job Offer Code */}
//           <div className="pt-4">
//             <Label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Code de référence de l&apos;offre</Label>
//             <Input
//               value={jobCode}
//               disabled
//               className="bg-gray-50 border-gray-100 text-gray-500 font-mono text-sm h-12 w-full mt-1"
//             />
//           </div>

//           {/* Submit Button */}
//           <Button
//             type="submit"
//             disabled={loading}
//             className={`w-full h-16 text-xl font-extrabold shadow-xl transition-all rounded-2xl ${
//               loading ? "bg-gray-400" : "bg-[#ff9900] hover:bg-[#e68a00] hover:scale-[1.01] active:scale-[0.99]"
//             }`}
//           >
//             {loading ? (
//               "Traitement en cours..."
//             ) : (
//               <>
//                 <Send className="w-6 h-6 mr-3" />
//                 {french.contacts_sendMessageButton}
//               </>
//             )}
//           </Button>
//         </form>
//       </div>
//     </div>
//   );
// };

// export default DialogCreateApplicationModal;