"use client";

import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import { Button } from "@/components/ui/button";
import { showToast } from "@/components/ui/showToast";
import { forgotPassword } from "@/actions/userAction";
import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";
import { IForgotPassword } from "@/types/passwordResetType";
import OTPVerificationForm from "./OTPVerificationForm";

export default function SignInResetPassword() {
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<1 | 2>(1);
  const [userEmail, setUserEmail] = useState("");

  const { handleSubmit, control, formState: { errors, isSubmitting } } = useForm<IForgotPassword>({
    defaultValues: { email: "" },
  });

  const onSubmit = async (data: IForgotPassword) => {
    setError(null);
    try {
      const result = await forgotPassword(data.email);
      console.log("result", result);

      if (result.code == 'success') {
        showToast({
          variant: "success-solid",
          message: 'Email envoyé',
          description: `Un code a été envoyé à ${data.email}`,
          position: 'top-center',
        });
        setUserEmail(data.email);
        setStep(2); 
      } else {
        setError(result.error || "Une erreur est survenue");
      }
    } catch (err) {
      setError("Impossible de contacter le serveur");
    }
    console.log("data", data);
  };

  return (
    <div className="flex flex-col flex-1 lg:w-1/2 w-full">
      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">

        {step === 1 ? (
          <>
            <Link
              href="/signin"
              className="flex items-center text-sm text-gray-500 hover:text-gray-700 mb-6 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Retour à la connexion
            </Link>

            <h1 className="mb-2 font-semibold text-gray-800 text-title-sm sm:text-title-md">
              Mot de passe oublié
            </h1>
            <p className="text-sm text-gray-500 mb-5">
              Entrez votre adresse email pour recevoir un code de vérification.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div>
                <Label>Email <span className="text-error-500">*</span></Label>
                <Controller
                  name="email"
                  control={control}
                  rules={{
                    required: "L'email est requis",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, 
                      message: "Adresse email invalide"
                    }
                  }}
                  render={({ field }) => (
                    <Input {...field} type="email" placeholder="votre-email@gmail.com" error={!!errors.email?.message} />
                  )}
                />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
              </div>

              {error && <p className="text-red-500 text-sm">{error}</p>}

              <Button className="w-full" size="sm" disabled={isSubmitting}>
                <Mail className="w-4 h-4 mr-2" />
                {isSubmitting ? "Envoi en cours..." : "Envoyer le code de vérification"}
              </Button>
            </form>
          </>
        ) : (
          <OTPVerificationForm
            email={userEmail}
            onBack={() => setStep(1)}
          />
        )}
      </div>
    </div>
  );
}