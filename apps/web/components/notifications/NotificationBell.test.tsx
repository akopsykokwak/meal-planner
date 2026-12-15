import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { UserNotification } from "@/lib/types";
import { NotificationBell } from "./NotificationBell";

const mutate = vi.fn();
let notifications: UserNotification[];

vi.mock("@/hooks/useNotifications", () => ({
  useNotifications: () => ({ data: notifications, isError: false }),
  useMarkNotificationsRead: () => ({ mutate }),
}));

const todayMeals: UserNotification = {
  key: "TODAY_MEALS:2026-12-17",
  type: "TODAY_MEALS",
  title: "Au menu aujourd’hui",
  message: "Déjeuner : Omelette",
  href: "/?semaine=2026-12-14",
  read: false,
};
const nextWeek: UserNotification = {
  key: "PLAN_NEXT_WEEK:2026-12-21",
  type: "PLAN_NEXT_WEEK",
  title: "Préparez la semaine prochaine",
  message: "Rien n’est encore planifié pour la semaine du 21 décembre.",
  href: "/?semaine=2026-12-21",
  read: true,
};

describe("NotificationBell", () => {
  beforeEach(() => {
    mutate.mockReset();
    notifications = [todayMeals, nextWeek];
  });

  it("indique le nombre de notifications non lues", () => {
    render(<NotificationBell />);
    expect(screen.getByRole("button", { name: "Notifications, 1 non lue" })).toHaveTextContent("1");
  });

  it("ouvre le panneau, marque les non lues comme lues et les met en avant", async () => {
    render(<NotificationBell />);
    const bell = screen.getByRole("button", { name: /Notifications/ });

    await userEvent.click(bell);
    expect(bell).toHaveAttribute("aria-expanded", "true");
    expect(mutate).toHaveBeenCalledWith(["TODAY_MEALS:2026-12-17"]);

    const link = screen.getByRole("link", { name: /Au menu aujourd’hui/ });
    expect(link).toHaveAttribute("href", "/?semaine=2026-12-14");
    expect(link).toHaveTextContent("Nouveau");
    expect(screen.getByRole("link", { name: /Préparez la semaine prochaine/ })).not.toHaveTextContent("Nouveau");
  });

  it("n'appelle pas l'API quand tout est déjà lu, et affiche un état vide", async () => {
    notifications = [];
    render(<NotificationBell />);
    await userEvent.click(screen.getByRole("button", { name: "Notifications" }));
    expect(mutate).not.toHaveBeenCalled();
    expect(screen.getByText("Rien à signaler pour l’instant.")).toBeInTheDocument();
  });

  it("se referme avec Échap ou un clic en dehors", async () => {
    render(
      <>
        <button type="button">Ailleurs</button>
        <NotificationBell />
      </>,
    );
    const bell = screen.getByRole("button", { name: /Notifications/ });

    await userEvent.click(bell);
    await userEvent.keyboard("{Escape}");
    expect(bell).toHaveAttribute("aria-expanded", "false");
    expect(bell).toHaveFocus();

    await userEvent.click(bell);
    await userEvent.click(screen.getByRole("button", { name: "Ailleurs" }));
    expect(screen.queryByRole("region", { name: "Notifications" })).not.toBeInTheDocument();
  });
});
