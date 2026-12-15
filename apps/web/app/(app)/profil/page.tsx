"use client";

import { LogoutButton } from "@/components/auth/LogoutButton";
import { AvatarEditor } from "@/components/profile/AvatarEditor";
import { ChangeEmailForm } from "@/components/profile/ChangeEmailForm";
import { ChangePasswordForm } from "@/components/profile/ChangePasswordForm";
import { DeleteAccountSection } from "@/components/profile/DeleteAccountSection";
import { IdentityForm } from "@/components/profile/IdentityForm";
import { PreferencesForm } from "@/components/profile/PreferencesForm";
import { SectionCard } from "@/components/ui/SectionCard";
import { useCurrentUser } from "@/hooks/useAuth";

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
          <SectionCard title="Identité">
            <AvatarEditor user={user} />
            <IdentityForm user={user} />
          </SectionCard>
          <SectionCard title="Foyer et préférences">
            <PreferencesForm user={user} />
          </SectionCard>
          <SectionCard title="Compte">
            <ChangeEmailForm user={user} />
            <hr className="border-border-subtle" />
            <ChangePasswordForm />
          </SectionCard>
          <SectionCard title="Zone de danger" danger>
            <DeleteAccountSection />
          </SectionCard>
        </>
      )}
    </div>
  );
}
