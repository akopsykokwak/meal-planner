import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = { title: "Créer un compte — Miam Planner" };

export default function RegisterPage() {
  return <RegisterForm />;
}
