"use client";

import { useSyncExternalStore } from "react";
import type { Lang } from "@/config/i18n";
import { PAGE } from "@/config/i18n-pages";

/**
 * One choice shared by the registration form, status and ticket pages. It is NOT the key of the saved main
 * pages (public/*.html use "miea-lang"), so switching the form never changes the main page.
 */
const KEY = "mr-lang";

function read(): Lang {
  try {
    localStorage.removeItem("miea-lang"); // an earlier version wrote this key and it made the main page open in English
    return localStorage.getItem(KEY) === "en" ? "en" : "ar";
  } catch {
    return "ar";
  }
}

function subscribe(onChange: () => void) {
  // "storage" arrives from other documents (the form frame); the custom event from this one
  window.addEventListener("storage", onChange);
  document.addEventListener("miea:langchange", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    document.removeEventListener("miea:langchange", onChange);
  };
}

/** The visitor's language, Arabic until they choose English. */
export const useLang = (): Lang => useSyncExternalStore(subscribe, read, () => "ar");

/** The texts of the registration area's pages in the visitor's language, and the language itself. */
export function usePage() {
  const lang = useLang();
  return [PAGE[lang], lang] as const;
}

export function setLang(lang: Lang, page = false) {
  try {
    localStorage.setItem(KEY, lang);
  } catch {}
  // only a whole page follows the language in its <html>; a frame inside another page keeps its own
  if (page) {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "en" ? "ltr" : "rtl";
  }
  document.dispatchEvent(new Event("miea:langchange"));
}

/** Turns `el` to its edge around the vertical axis, runs `change`, then turns it back: a 3D flip. */
export async function flip(el: HTMLElement | null, change: () => void) {
  if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return change();
  // a tall page turns around the middle of what is on screen, not around its own far-away middle
  const origin = el === document.body ? `50% ${window.scrollY + window.innerHeight / 2}px` : "50% 50%";
  const at = (deg: number, opacity: number) => ({ transform: `perspective(1200px) rotateY(${deg}deg)`, transformOrigin: origin, opacity });
  const out = el.animate([at(0, 1), at(90, 0.3)], { duration: 250, easing: "ease-in", fill: "forwards" });
  // the timer covers a background tab, where animations do not run
  await Promise.race([out.finished, new Promise((r) => setTimeout(r, 400))]);
  change();
  el.animate([at(-90, 0.3), at(0, 1)], { duration: 300, easing: "ease-out" });
  out.cancel();
}
