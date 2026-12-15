"use client";

import { usePathname } from "next/navigation";
import { NotificationBell } from "@/components/notifications/NotificationBell";

/** Pages dont l'en-tête de semaine (`WeekHeader`) affiche déjà la cloche, à côté des flèches. */
const PAGES_WITH_WEEK_HEADER = ["/", "/courses"];

/** Cloche en haut à droite sur ordinateur, pour les pages sans en-tête de semaine. */
export function DesktopNotificationBar() {
  const pathname = usePathname();
  if (PAGES_WITH_WEEK_HEADER.includes(pathname)) return null;
  return (
    <div className="hidden justify-end px-8 pt-4 lg:flex">
      <NotificationBell />
    </div>
  );
}
