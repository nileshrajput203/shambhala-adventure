"use client";

import { useSyncExternalStore } from "react";

interface NavigatorWithHints extends Navigator {
  deviceMemory?: number;
  connection?: {
    saveData?: boolean;
    effectiveType?: string;
  };
}

function subscribeNoop() {
  return () => {};
}

function getServerSnapshot(): boolean {
  return false;
}

function getClientLowPowerSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  const nav = navigator as NavigatorWithHints;

  if (nav.connection?.saveData) return true;
  if (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 2) return true;

  const isCoarseOrMobile = window.matchMedia(
    "(max-width: 767px), (pointer: coarse)"
  ).matches;
  if (
    isCoarseOrMobile &&
    typeof nav.hardwareConcurrency === "number" &&
    nav.hardwareConcurrency <= 4
  ) {
    return true;
  }

  return false;
}

/**
 * Hydration-safe hook that identifies constrained / older devices
 * (<=2GB RAM, Save-Data enabled, or <=4-core mobile devices) so heavy
 * pinned timelines and continuous canvas loops can gracefully simplify.
 */
export function useIsLowPowerDevice(): boolean {
  return useSyncExternalStore(
    subscribeNoop,
    getClientLowPowerSnapshot,
    getServerSnapshot
  );
}
