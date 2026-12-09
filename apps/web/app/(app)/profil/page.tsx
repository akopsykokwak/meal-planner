"use client";

import type { ReactNode } from "react";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { AvatarEditor } from "@/components/profile/AvatarEditor";
import { ChangeEmailForm } from "@/components/profile/ChangeEmailForm";
import { ChangePasswordForm } from "@/components/profile/ChangePasswordForm";
import { DeleteAccountSection } from "@/components/profile/DeleteAccountSection";
import { IdentityForm } from "@/components/profile/IdentityForm";
import { PreferencesForm } from "@/components/profile/PreferencesForm";
import { useCurrentUser } from "@/hooks/useAuth";

function Section({ title, children, danger }: { title: string; children: ReactNode; danger?: boolean }) {
  return (
    <section
      aria-label={title}
      className={`flex flex-col gap-4 rounded-card bg-card p-5 shadow-card ${danger ? "border border-tag-festif/40" : ""}`}
    >
      <h2 className={`text-base font-semibold ${danger ? "text-tag-festif" : "text-ink"}`}>{title}</h2>
      {children}
    </section>
  );
}

export default function ProfilePage() {
  const { data: user, isLoading, isError } = useCurrentUser();

  return (
    <div className="flex max-w-3xl flex-col gap-6 p-4 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-semibold text-ink">👤 Mon profil</h1>
        <div className="lg:hidden">
          <LogoutButton />
        </div>
      </div>

      {isLoading && <p className="text-sm text-muted">Chargement du profil…</p>}
      {isError && <p className="text-sm text-tag-festif">Impossible de charger le profil.</p>}

      {user && (
        <>
          <Section title="Identité">
            <AvatarEditor user={user} />
            <IdentityForm user={user} />
          </Section>
          <Section title="Foyer et préférences">
            <PreferencesForm user={user} />
          </Section>
          <Section title="Compte">
            <ChangeEmailForm user={user} />
            <hr className="border-border-subtle" />
            <ChangePasswordForm />
          </Section>
          <Section title="Zone de danger" danger>
            <DeleteAccountSection />
          </Section>
        </>
      )}
    </div>
  );
}
