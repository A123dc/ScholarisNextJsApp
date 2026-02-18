"use client";

import React from "react";
import { useParams } from "next/navigation";
import LandingHeader from '@/components/website/LandingHeader';
import LandingFooter from '@/components/website/LandingFooter';
import useContactFormLogic from "@/hooks/feature/websitepage/useContactsForm";
import { usePublicJobDetail } from "@/hooks/feature/websitepage/usePublicApplicationData";
import { IPublicJobDetailResponse } from "@/types/recrutementTypes";
import { AlertCircle } from "lucide-react";
import Badge from '@/components/custom-ui/Badge';
import PublicRecrutementSkeletonDetail from "@/components/website/Application/PublicRecrutementSkeletonDetail";
import DialogCreateApplicationModal from "@/components/website/Application/DialogCreateApplicationModal";



const PublicApplicationJobDetailPage: React.FC = () => {
    const params = useParams();
    // Use the dynamic route parameter (ensure it matches your folder name params["offer_code"])
    const offer_code = params.recrutementId as string;
    console.log(params.recrutementId)
    const { job, isLoading, error } = usePublicJobDetail(offer_code);
    // const { formData, handleChange, handleSubmit } = useContactFormLogic();

    /**
     * Logic Fix: 
     * 1. Your API likely returns { body: { ...data } }.
     * 2. We cast it to your IGetJobOfferDetail interface.
     */
    const jobData: IPublicJobDetailResponse | null = job?.body ? job.body : job;


    // Handle Loading State
    if (isLoading) {
        return (
            <div className="container mx-auto px-4 py-20">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    {/* Right side form skeleton (optional later) */}
                    <div className="bg-white rounded-3xl shadow-xl p-8 animate-pulse h-[600px]" />

                    {/* Left side content skeleton */}
                    <PublicRecrutementSkeletonDetail />
                </div>
            </div>
        );
    }



    // Handle Error State
    if (error) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
                <div className="bg-red-50 border border-red-100 p-8 rounded-2xl max-w-md shadow-sm">
                    <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-red-900 mb-2">Erreur de chargement!</h3>

                    {/* FIX HERE: If error is an object, extract the message string */}
                    <p className="text-red-700 mb-6">
                        {(typeof error === 'object' && error !== null) ? (error as Record<string, unknown>).error as string : error}
                    </p>
                </div>
            </div>
        );
    }
    //  Handle empty state
    if (!jobData) return null;

    const formatDate = (date: string): string => {
        if (!date) return "-";

        return new Date(date).toLocaleDateString("fr-FR", {
            day: "2-digit",
            month: "long",
            year: "numeric",
        });
    };




    console.log("jobData", jobData)
    return (
        <div className="landing-page">
            <LandingHeader />

            <main>
                {/* Section Hero */}
                <section
                    className="relative bg-[#3b2c6a] text-white pt-32 pb-20 md:py-48"
                    style={{
                        backgroundImage: `url("/images/landingpageimage/group_five_african_college_students_spending_time_together_campus-min.jpg")`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                    }}
                >
                    <div className="absolute inset-0 bg-black/60"></div>
                    <div className="container mx-auto px-4 relative z-10 text-center">
                        <h1 className="heading-font text-4xl md:text-6xl font-bold mb-6">
                            <span className="text-[#ff9900]">{jobData.offer.job_title}</span>
                        </h1>
                    </div>
                </section>

                <section className="py-20 md:py-32 bg-gray-50">
                    <div className="container mx-auto px-4">
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">

                            {/* Formulaire*/}
                            <DialogCreateApplicationModal
                                jobCode={jobData.offer.offer_code}
                                requiredDocs={jobData.required_documents}
                            />

                            {/* Left Side: Content */}
                            <div className="lg:col-span-2 space-y-8">
                                <div className="bg-white rounded-3xl shadow-xl p-8 relative">

                                    {/* Status (Top Right) */}
                                    <div className="absolute top-6 right-6">
                                        <Badge
                                            value={jobData.offer.offer_status}
                                            label={jobData.offer.offer_status}
                                            size="sm"
                                        />
                                    </div>


                                    {/* Title */}
                                    <h2 className="heading-font text-3xl font-bold text-[#3b2c6a] mb-6">
                                        Description du poste
                                    </h2>

                                    {/* Properties */}
                                    <div className="space-y-4 text-gray-700">

                                        <p>
                                            <span className="font-semibold text-[#3b2c6a]">Description :</span>{" "}
                                            <span className="whitespace-pre-line">
                                                {jobData.offer.job_description}
                                            </span>
                                        </p>

                                        {jobData.offer.requirements && (
                                            <p>
                                                <span className="font-semibold text-[#3b2c6a]">Profil recherché :</span>{" "}
                                                <span className="whitespace-pre-line">
                                                    {jobData.offer.requirements}
                                                </span>
                                            </p>
                                        )}

                                        <div className="flex items-center gap-3">
                                            <span className="font-semibold text-[#3b2c6a]">Type de contrat :</span>
                                            <Badge
                                                value={jobData.offer.contract_type_code}
                                                label={jobData.offer.contract_type_code}
                                                size="sm"
                                            />
                                        </div>

                                        {jobData.offer.remuneration > 0 && (
                                            <p>
                                                <span className="font-semibold text-[#3b2c6a]">Rémunération :</span>{" "}
                                                {jobData.offer.remuneration.toLocaleString()} FCFA
                                            </p>
                                        )}

                                        <p>
                                            <span className="font-semibold text-[#3b2c6a]">Publié le :</span>{" "}
                                            {formatDate(jobData.offer.published_at)}
                                        </p>

                                        <p>
                                            <span className="font-semibold text-[#3b2c6a]">Date limite :</span>{" "}
                                            {formatDate(jobData.offer.deadline)}
                                        </p>

                                        <p className="font-semibold text-[#3b2c6a]">Documents requis :</p>

                                        <ul className="list-disc list-inside text-gray-700 mt-2 space-y-1">
                                            {jobData.required_documents.map((doc) => (
                                                <li key={doc.type_code}>
                                                    {doc.title}
                                                </li>
                                            ))}
                                        </ul>

                                    </div>
                                </div>
                            </div>


                        </div>
                    </div>
                </section>
            </main>

            <LandingFooter />
        </div>
    );
};

export default PublicApplicationJobDetailPage;