"use client";

import React, { useState, useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import { Button } from "../ui/button";
import { EyeCloseIcon, EyeIcon } from "@/icons";
import { ILoginForm } from "@/types/staffType";
import { getMyProfile, login } from "@/actions/authAction";
import { useUserStore } from "@/store/useAuthStore";
import Link from "next/link";
import { DialogSelectRole } from "./modal/DialogSelectRole";
import { SessionPayload } from "@/types/authTypes";
import { useRoleSwitch, type ProfileDialogValue } from "@/hooks/useRoleSwitch";

export default function SignInForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const setHydrated = useUserStore((state) => state.setHydrated);
  const roleSwitch = useRoleSwitch();

  const { handleSubmit, control, formState: { errors, isSubmitting } } = useForm<ILoginForm>({
    defaultValues: { username: "", password: "" },
  });

  useEffect(() => {
    setHydrated(true);
  }, [setHydrated]);

  const handleLogin = async (data: ILoginForm) => {
    setLoginError(null);
    const result = await login(data);
    
    if(result.code === 'success') {
      const meResult = await getMyProfile();
      const roles = result.data.body.roles as string [];
      const session: SessionPayload = {
        accessToken: result.data.body.accessToken,
        refreshToken: result.data.body.refreshToken,
        roles: roles || [],
        email: data.username,
        expiresAt: new Date(Date.now() + 1 * 60 * 60 * 1000),
        user: result.data.body.user, // IUserSession
        userDetailled: meResult.code === "success" ? meResult.data.body : null,
      };

      roleSwitch.start(session, {
        showToast: true,
        toast: {
          title: "Connexion réussie",
          description: `Bienvenue dans votre espace M. ${session.user.last_name}`,
        },
      });
    } else {
      setLoginError(result.error);
    }
  };

  return (
    <div className="flex flex-col flex-1 lg:w-1/2 w-full">
      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
        <h1 className="mb-2 font-semibold text-gray-800 text-title-sm sm:text-title-md">Se connecter</h1>
        <p className="text-sm text-gray-500 mb-5">Entrez votre mot de passe pour vous connecter.</p>

        <form onSubmit={handleSubmit(handleLogin)} className="space-y-6">
          <div>
            <Label>Nom d&apos;utilisateur/Matricule <span className="text-error-500">*</span></Label>
            <Controller
              name="username"
              control={control}
              rules={{
                required: "Email requise",
                
              }}
              render={({ field }) => (
                <Input {...field} placeholder="info@gmail.com"  error={!!errors.username?.message} />
              )}
            />
          </div>

          <div>
            <Label>Mot de passe <span className="text-error-500">*</span></Label>
            <div className="relative">
              <Controller
                name="password"
                control={control}
                rules={{
                  required: "Mot de passe requis",
                  minLength: { value: 6, message: "Password must be at least 6 characters" }
                }}
                render={({ field }) => (
                  <Input {...field} type={showPassword ? "text" : "password"} placeholder="Entrez votre mot de passe" error={!!errors.password?.message} />
                )}
              />
              <span onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer">
                {showPassword ? <EyeIcon className="fill-gray-500" /> : <EyeCloseIcon className="fill-gray-500" />}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <Link href="/reset-password" className="text-brand-500 hover:text-brand-600 text-sm">Mot de passe oublié </Link>
          </div>

          {loginError && <p className="text-red-500 text-sm">{loginError}</p>}

          <Button className="w-full" size="sm" disabled={isSubmitting} variant={"info"}>
            {isSubmitting ? "Connexion..." : "Se connecter"}
          </Button>
        </form>
      </div>

      <DialogSelectRole
        open={roleSwitch.open}
        onOpenChange={roleSwitch.setOpen}
        options={roleSwitch.dialogOptions}
        selectedValue={roleSwitch.selectedProfile}
        onSelectValue={(v) => roleSwitch.setSelectedProfile(v as ProfileDialogValue)}
        onConfirm={roleSwitch.confirm}
      />
    </div>
  );
}