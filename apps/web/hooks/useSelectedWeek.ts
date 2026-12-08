"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { getWeekStart } from "shared";

export function useSelectedWeek() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const weekStart = searchParams.get("semaine") ?? getWeekStart();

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
