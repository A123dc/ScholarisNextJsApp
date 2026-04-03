import SignInResetPassword from "@/components/auth/SignInResetPassword";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "EPFPS - Réinitialisation",
  description: "School managementr system",
};

export default function ResetPassword() {
  return <SignInResetPassword />;
}
