import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api-client";
import { LoginForm } from "./LoginForm";

const replace = vi.fn();
const mutateAsync = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace, refresh: vi.fn() }),
}));

vi.mock("@/hooks/useAuth", () => ({
  useLogin: () => ({ mutateAsync, isPending: false }),
}));

describe("LoginForm", () => {
  beforeEach(() => {
    replace.mockReset();
    mutateAsync.mockReset();
  });

  it("bloque la soumission si l'email est invalide", async () => {
    render(<LoginForm redirectTo="/" />);

    await userEvent.type(screen.getByLabelText("Email"), "pas-un-email");
    await userEvent.type(screen.getByLabelText("Mot de passe"), "secret");
    await userEvent.click(screen.getByRole("button", { name: "Se connecter" }));

    expect(await screen.findByText("Adresse email invalide")).toBeInTheDocument();
    expect(mutateAsync).not.toHaveBeenCalled();
  });

  it("se connecte puis redirige vers la page demandée", async () => {
    mutateAsync.mockResolvedValueOnce({ id: "u1", email: "camille@example.com" });
    render(<LoginForm redirectTo="/recettes" />);

    await userEvent.type(screen.getByLabelText("Email"), "Camille@Example.com");
    await userEvent.type(screen.getByLabelText("Mot de passe"), "motdepasse");
    await userEvent.click(screen.getByRole("button", { name: "Se connecter" }));

    expect(mutateAsync).toHaveBeenCalledWith({
      email: "camille@example.com",
      password: "motdepasse",
    });
    expect(replace).toHaveBeenCalledWith("/recettes");
  });

  it("affiche l'erreur renvoyée par l'API", async () => {
    mutateAsync.mockRejectedValueOnce(
      new ApiError(401, "INVALID_CREDENTIALS", "Email ou mot de passe incorrect."),
    );
    render(<LoginForm redirectTo="/" />);

    await userEvent.type(screen.getByLabelText("Email"), "camille@example.com");
    await userEvent.type(screen.getByLabelText("Mot de passe"), "mauvais");
    await userEvent.click(screen.getByRole("button", { name: "Se connecter" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Email ou mot de passe incorrect.");
    expect(replace).not.toHaveBeenCalled();
  });
});
