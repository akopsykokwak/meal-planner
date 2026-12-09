"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { getWeekStart } from "shared";
import { usePreferences } from "./usePreferences";

export function useSelectedWeek() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { weekStartsOn } = usePreferences();

  const weekStart = searchParams.get("semaine") ?? getWeekStart(new Date(), weekStartsOn);

  const setWeekStart = useCallback(
    (next: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("semaine", next);
      router.push(`${pathname}?${params.toString()}`);
    },
    [router, pathname, searchParams],
  );

  return { weekStart, setWeekStart };
}
