"use client";

import React from 'react';
import { useForm, Controller } from "react-hook-form";
import { ICaseType, ICreateCasePayload } from '@/types/caseType';
import { showToast } from '@/components/ui/showToast';
import { useListCasesTypeData } from '@/hooks/feature/cases/useCasesData';
// 1. Import your action
import { CreateCases } from '@/actions/casesAction';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

const ContactFormSection = () => {
    const { data, loading: loadingTypes } = useListCasesTypeData();

    const {
        register,
        handleSubmit,
        control,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<ICreateCasePayload>({
        defaultValues: {
            full_name: "",
            email: "",
            phone: "",
            subject: "",
            message: "",
            case_type_code: "",
            case_topic_code: "OTHER"
        },
    });

    // 2. Updated onSubmit to use CreateCases
    const onSubmit = async (formData: ICreateCasePayload) => {
        const result = await CreateCases(formData);

        if (result.code === "success") {
            showToast({
                variant: 'success-solid',
                message: "Message envoyé !",
                description: "Nous reviendrons vers vous très bientôt.",
                position: 'top-center'
            });
            reset(); // Clear form on success
        } else {
            showToast({
                variant: 'error-solid',
                message: "Erreur lors de l'envoi",
                description: result.error || "Une erreur est survenue.",
                position: 'top-center'
            });
        }
    };

    const typesArray = Array.isArray(data) ? data : [];

    return (
        <div className="bg-white rounded-3xl shadow-xl p-8 h-fit">
            <h2 className="heading-font text-2xl font-bold text-[#3b2c6a] mb-5">
                Envoyez-nous un <span className="text-[#ff9900]">Message</span>
            </h2>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {/* Column Group 1: Name and Email */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <label className="block text-sm font-semibold text-[#3b2c6a]">
                            Nom Complet <span className="text-red-500">*</span>
                        </label>
                        <input
                            {...register("full_name", { required: "Le nom est requis" })}
                            className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-[#ff9900] outline-none transition-all ${errors.full_name ? 'border-red-500' : 'border-gray-300'}`}
                            placeholder="Votre nom complet"
                        />
                        {errors.full_name && <p className="text-red-500 text-xs">{errors.full_name.message}</p>}
                    </div>
                    <div className="space-y-1">
                        <label className="block text-sm font-semibold text-[#3b2c6a]">
                            Email <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="email"
                            {...register("email", {
                                required: "L'email est requis",
                                pattern: { value: /^\S+@\S+$/i, message: "Email invalide" }
                            })}
                            className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-[#ff9900] outline-none ${errors.email ? 'border-red-500' : 'border-gray-300'}`}
                            placeholder="exemple@email.com"
                        />
                        {errors.email && <p className="text-red-500 text-xs">{errors.email.message}</p>}
                    </div>
                </div>

                {/* Column Group 2: Phone and Subject */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <label className="block text-sm font-semibold text-[#3b2c6a]">Téléphone</label>
                        <input
                            type="tel"
                            {...register("phone")}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#ff9900] outline-none"
                            placeholder="+237 ..."
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="block text-sm font-semibold text-[#3b2c6a]">
                            Sujet <span className="text-red-500">*</span>
                        </label>
                        <input
                            {...register("subject", { required: "Le sujet est requis" })}
                            className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-[#ff9900] outline-none ${errors.subject ? 'border-red-500' : 'border-gray-300'}`}
                            placeholder="L'objet de votre message"
                        />
                        {errors.subject && <p className="text-red-500 text-xs">{errors.subject.message}</p>}
                    </div>
                </div>

                {/* Type de Message */}
                <div className="space-y-1">
                    <label className="block text-sm font-semibold text-[#3b2c6a]">
                        Type de Message <span className="text-red-500">*</span>
                    </label>
                    <Controller
                        name="case_type_code"
                        control={control}
                        rules={{ required: "Veuillez choisir un type" }}
                        render={({ field }) => (
                            <Select
                                onValueChange={field.onChange}
                                value={field.value}
                                disabled={loadingTypes}
                            >
                                {/* Updated className below: added h-12 and px-4 */}
                                <SelectTrigger className={`w-full px-4 rounded-xl focus:ring-[#ff9900] ${errors.case_type_code ? 'border-red-500' : 'border-gray-300'}`}>
                                    <SelectValue placeholder={loadingTypes ? "Chargement..." : "Sélectionner un type"} />
                                </SelectTrigger>
                                <SelectContent>
                                    {typesArray.map((type: ICaseType) => (
                                        <SelectItem key={type.case_type_code} value={type.case_type_code}>
                                            {type.title}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        )}
                    />
                    {errors.case_type_code && <p className="text-red-500 text-xs">{errors.case_type_code.message}</p>}
                </div>

                {/* Message */}
                <div className="space-y-1">
                    <label className="block text-sm font-semibold text-[#3b2c6a]">
                        Message <span className="text-red-500">*</span>
                    </label>
                    <textarea
                        {...register("message", { required: "Le message ne peut pas être vide" })}
                        rows={4}
                        className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-[#ff9900] outline-none resize-none ${errors.message ? 'border-red-500' : 'border-gray-300'}`}
                        placeholder="Comment pouvons-nous vous aider ?"
                    />
                    {errors.message && <p className="text-red-500 text-xs">{errors.message.message}</p>}
                </div>

                <button
                    type="submit"
                    disabled={isSubmitting || loadingTypes}
                    className="w-full bg-[#ff9900] hover:bg-[#e68a00] text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center disabled:opacity-70 shadow-lg active:scale-95"
                >
                    {isSubmitting ? "Envoi..." : "Envoyer le message"}
                </button>
            </form>
        </div>
    );
};

export default ContactFormSection;