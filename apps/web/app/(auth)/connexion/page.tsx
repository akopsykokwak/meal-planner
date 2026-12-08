import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";
import { safeRedirectPath } from "@/lib/safe-redirect";

export const metadata: Metadata = { title: "Connexion — Miam Planner" };

export default async function LoginPage({ searchParams }: PageProps<"/connexion">) {
  const { suivant } = await searchParams;
  return <LoginForm redirectTo={safeRedirectPath(suivant)} />;
}
