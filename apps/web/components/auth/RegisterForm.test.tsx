import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RegisterForm } from "./RegisterForm";

const mutateAsync = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn(), refresh: vi.fn() }),
}));

vi.mock("@/hooks/useAuth", () => ({
  useRegister: () => ({ mutateAsync, isPending: false }),
}));

describe("RegisterForm", () => {
  it("exige un pseudo", async () => {
    render(<RegisterForm />);

    await userEvent.type(screen.getByLabelText("Email"), "camille@example.com");
    await userEvent.type(screen.getByLabelText("Mot de passe"), "motdepasse");
    await userEvent.type(screen.getByLabelText("Confirmer le mot de passe"), "motdepasse");
    await userEvent.click(screen.getByRole("button", { name: "Créer mon compte" }));

    expect(await screen.findByText("Le pseudo est requis")).toBeInTheDocument();
    expect(mutateAsync).not.toHaveBeenCalled();
  });

  it("envoie le pseudo avec les identifiants", async () => {
    mutateAsync.mockResolvedValueOnce({});
    render(<RegisterForm />);

    await userEvent.type(screen.getByLabelText("Pseudo"), " Camille ");
    await userEvent.type(screen.getByLabelText("Email"), "camille@example.com");
    await userEvent.type(screen.getByLabelText("Mot de passe"), "motdepasse");
    await userEvent.type(screen.getByLabelText("Confirmer le mot de passe"), "motdepasse");
    await userEvent.click(screen.getByRole("button", { name: "Créer mon compte" }));

    expect(mutateAsync).toHaveBeenCalledWith(expect.objectContaining({ displayName: "Camille" }));
  });
});
