"use client";

import { useEffect, useLayoutEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { registerTide, tideArrived, tideTo } from "@/lib/tide";
import { applyRootFlags } from "@/lib/root-flags";
import { stripBase } from "@/lib/base";

/**
 * Sends every link to another page of the site through the tide (lib/tide.ts).
 * Links within the same page (the film's #scenes) are left to the film.
 */
export function RouteTide() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Links carry the base path; the router adds it again itself.
    registerTide((href, replace) => (replace ? router.replace(stripBase(href)) : router.push(stripBase(href))));
    return () => registerTide(null);
  }, [router]);

  // Before any effect of the new page reads them.
  useLayoutEffect(() => {
    applyRootFlags();
  }, [pathname]);

  useEffect(() => {
    tideArrived();
  }, [pathname]);

  useEffect(() => {
    // Capture phase, before the links' own handlers: Next's Link stands down
    // for a click that is already handled.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!(a instanceof HTMLAnchorElement)) return;
      if ((a.target && a.target !== "_self") || a.hasAttribute("download") || a.dataset.tide === "self") return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname.replace(/\/$/, "") === location.pathname.replace(/\/$/, "")) return;
      if (tideTo(url.pathname + url.search + url.hash)) e.preventDefault();
    };
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
