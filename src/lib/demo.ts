import type { DashboardData } from "@/lib/types";

export const DEMO_STORAGE_KEY = "orderdesk:demo:v1";

export function isDemoEmail(email?: string | null) {
  return email?.trim().toLowerCase() === "demo@orderdesk.app";
}

export function loadDemoData(): DashboardData | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as DashboardData;
  } catch {
    return null;
  }
}

export function saveDemoData(data: DashboardData) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(data));
}

export function clearDemoData() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(DEMO_STORAGE_KEY);
}
