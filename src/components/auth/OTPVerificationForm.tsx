"use client";

import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import { Button } from "@/components/ui/button";
import { showToast } from "@/components/ui/showToast";
import { resetPassword } from "@/actions/userAction";
import { Lock, ShieldCheck, Eye, EyeOff, Loader2, Save, ArrowLeft } from "lucide-react";
import { IResetPassword } from "@/types/passwordResetType";
import Link from "next/link";

interface OTPVerificationFormProps {
    email: string;
}

export default function OTPVerificationForm({ email }: OTPVerificationFormProps) {
    const [showPassword, setShowPassword] = useState(false);
    const [serverError, setServerError] = useState<string | null>(null);

    const { handleSubmit, control, watch, trigger, formState: { errors, isSubmitting } } = useForm<IResetPassword & { confirmPassword: string }>({
        defaultValues: {
            email: email,
            otp: "",
            newPassword: "",
            confirmPassword: ""
        },
    });

    const newPasswordValue = watch("newPassword");
    const confirmPasswordValue = watch("confirmPassword");

    useEffect(() => {
        if (confirmPasswordValue) {
            trigger("confirmPassword");
        }
    }, [newPasswordValue, confirmPasswordValue, trigger]);

    const onSubmit = async (data: IResetPassword) => {
        setServerError(null);
        try {
            const result = await resetPassword({
                email: data.email,
                otp: data.otp,
                newPassword: data.newPassword,
            });

            console.log("result Change Pwd", result)

            if (result.code == 'success') {
                showToast({
                    variant: "success-solid",
                    message: 'Succès',
                    description: 'Votre mot de passe a été réinitialisé',
                    position: 'top-center',
                });
                window.location.href = "/signin";
            } else {
                setServerError(result.error || "Le code est invalide ou a expiré");
            }
        } catch (err) {
            console.log("err", err);
            setServerError("Une erreur est survenue lors de la réinitialisation");
        }
        console.log("data", data);
    };

    return (
        <div className="animate-in fade-in slide-in-from-right-4 duration-300">
            <Link
                href="/signin"
                className="flex items-center text-sm text-gray-500 hover:text-gray-700 mb-6 transition-colors"
            >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Retour à la connexion
            </Link>
            <h1 className="mb-2 font-semibold text-gray-800 text-title-sm sm:text-title-md">
                Changer le mot de passe
            </h1>
            <p className="text-sm text-gray-500 mb-5">
                Saisissez le code envoyé à <span className="font-medium text-gray-900">{email}</span>.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                {/* OTP enter */}
                <div>
                    <Label>Code de vérification <span className="text-error-500">*</span></Label>
                    <div className="relative">
                        <ShieldCheck className="absolute left-3 top-3 w-4 h-4 text-gray-400 z-10" />
                        <Controller
                            name="otp"
                            control={control}
                            rules={{ required: "Le code est requis" }}
                            render={({ field }) => (
                                <Input {...field} placeholder="441131" className="pl-10" error={!!errors.otp} />
                            )}
                        />
                    </div>
                    {errors.otp && <p className="text-red-500 text-xs mt-1">{errors.otp.message}</p>}
                </div>

                {/* Nouveau mot de passe */}
                <div className="space-y-2">
                    <Label>Nouveau mot de passe <span className="text-error-500">*</span></Label>
                    <div className="relative">
                        <Lock className="absolute left-3 top-3 w-4 h-4 text-gray-400 z-10" />
                        <Controller
                            name="newPassword"
                            control={control}
                            rules={{
                                required: "Le mot de passe est requis",
                                minLength: { value: 8, message: "8 caractères minimum" }
                            }}
                            render={({ field }) => (
                                <Input
                                    {...field}
                                    type={showPassword ? "text" : "password"}
                                    className="pl-10 pr-10"
                                    error={!!errors.newPassword}
                                />
                            )}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 z-10"
                        >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                    </div>
                    {errors.newPassword && <p className="text-red-500 text-xs mt-1">{errors.newPassword.message}</p>}
                </div>

                {/* Confirmation */}
                <div className="space-y-2">
                    <Label>Confirmer le mot de passe <span className="text-error-500">*</span></Label>
                    <div className="relative">
                        <Lock className="absolute left-3 top-3 w-4 h-4 text-gray-400 z-10" />
                        <Controller
                            name="confirmPassword"
                            control={control}
                            rules={{
                                required: "Veuillez confirmer le mot de passe",
                                validate: (val) => val === newPasswordValue || "Les mots de passe ne correspondent pas"
                            }}
                            render={({ field }) => (
                                <Input
                                    {...field}
                                    type={showPassword ? "text" : "password"}
                                    className="pl-10 pr-10"
                                    error={!!errors.confirmPassword}
                                />
                            )}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 z-10"
                        >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                    </div>
                    {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword.message}</p>}
                </div>

                {serverError && <p className="text-red-500 text-sm">{serverError}</p>}

                <div className="flex flex-col gap-3 pt-2">
                    <Button className="w-full" size="sm" disabled={isSubmitting}>
                        {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                        Réinitialiser le mot de passe
                    </Button>
                </div>
            </form>
        </div>
    );
}