"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import type { NotificationType } from "shared";
import { useMarkNotificationsRead, useNotifications } from "@/hooks/useNotifications";

const TYPE_ICONS: Record<NotificationType, string> = {
  TODAY_MEALS: "🍽️",
  EMPTY_SLOTS: "📝",
  PLAN_NEXT_WEEK: "📅",
};

/**
 * Cloche de notifications avec pastille du nombre de non lues. Ouvrir le panneau marque les
 * notifications affichées comme lues ; elles restent mises en avant tant que le panneau est
 * ouvert. Échap ou un clic en dehors le referme.
 */
export function NotificationBell() {
  const { data: notifications = [], isError } = useNotifications();
  const markRead = useMarkNotificationsRead();
  const [open, setOpen] = useState(false);
  const [freshKeys, setFreshKeys] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  const unread = notifications.filter((notification) => !notification.read);
  const label =
    unread.length === 0
      ? "Notifications"
      : `Notifications, ${unread.length} non lue${unread.length > 1 ? "s" : ""}`;

  useEffect(() => {
    if (!open) return;
    function closeOnOutsidePointer(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePointer);
  }, [open]);

  function toggle() {
    if (open) {
      setOpen(false);
      return;
    }
    const keys = unread.map((notification) => notification.key);
    setFreshKeys(keys);
    setOpen(true);
    if (keys.length > 0) markRead.mutate(keys);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && open) {
      event.stopPropagation();
      setOpen(false);
      buttonRef.current?.focus();
    }
  }

  return (
    <div ref={containerRef} onKeyDown={onKeyDown} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={label}
        title={label}
        className="relative flex h-9 w-9 items-center justify-center rounded-full bg-card text-lg shadow-card hover:bg-accent/30"
      >
        <span aria-hidden>🔔</span>
        {unread.length > 0 && (
          <span
            aria-hidden
            className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-tag-festif px-1 text-xs font-semibold text-white"
          >
            {unread.length}
          </span>
        )}
      </button>

      {open && (
        <div
          id={panelId}
          role="region"
          aria-label="Notifications"
          className="absolute right-0 top-full z-40 mt-2 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-1 rounded-card bg-card p-2 shadow-card"
        >
          <p className="px-2 pt-1 text-sm font-semibold text-ink">Notifications</p>
          {isError && <p className="px-2 py-3 text-sm text-tag-festif">Notifications indisponibles.</p>}
          {!isError && notifications.length === 0 && (
            <p className="px-2 py-3 text-sm text-muted">Rien à signaler pour l’instant.</p>
          )}
          <ul className="flex flex-col gap-2 p-1">
            {notifications.map((notification) => {
              const fresh = freshKeys.includes(notification.key);
              return (
                <li key={notification.key}>
                  <Link
                    href={notification.href}
                    onClick={() => setOpen(false)}
                    className={`flex gap-3 rounded-card px-3 py-2 text-sm shadow-[3px_3px_4px_-1px_rgba(0,0,0,0.12)] hover:bg-cream ${fresh ? "bg-accent/15" : "bg-card"}`}
                  >
                    <span aria-hidden className="text-lg">
                      {TYPE_ICONS[notification.type]}
                    </span>
                    <span className="flex flex-col gap-0.5">
                      <span className="flex items-center gap-2 font-medium text-ink">
                        {notification.title}
                        {fresh && (
                          <span className="rounded-pill bg-tag-festif px-1.5 text-[10px] font-semibold uppercase text-white">
                            Nouveau
                          </span>
                        )}
                      </span>
                      <span className="text-muted">{notification.message}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
