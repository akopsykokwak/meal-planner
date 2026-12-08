"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "./nav-items";

type NavLinkProps = {
  item: NavItem;
  variant: "sidebar" | "bottom";
};

export function NavLink({ item, variant }: NavLinkProps) {
  const pathname = usePathname();
  const isActive = pathname === item.href;

  if (variant === "bottom") {
    return (
      <Link
        href={item.href}
        aria-current={isActive ? "page" : undefined}
        className={`flex flex-col items-center gap-0.5 py-2 text-xs ${
          isActive ? "font-semibold text-ink" : "text-muted"
        }`}
      >
        <span className="text-lg" aria-hidden>
          {item.icon}
        </span>
        {item.label}
      </Link>
    );
  }

  return (
    <Link
      href={item.href}
      aria-current={isActive ? "page" : undefined}
      className={`flex items-center gap-2 rounded-card px-3 py-2 text-sm transition-colors ${
        isActive ? "bg-white font-semibold text-ink shadow-card" : "text-ink/80 hover:bg-white/60"
      }`}
    >
      <span aria-hidden>{item.icon}</span>
      {item.label}
    </Link>
  );
}
