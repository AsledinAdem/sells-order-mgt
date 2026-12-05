"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { saveWorkspaceSettings } from "@/db/actions/settings";
import { loadDemoData, saveDemoData } from "@/lib/demo";
import { getDemoDashboardData } from "@/lib/demo-data";
import type { ActionResult } from "@/lib/errors";
import {
  detectTimeZone,
  type ResolvedWorkspaceSettings,
  type WorkspaceSettings,
} from "@/lib/settings";

interface SettingsContextValue {
  settings: WorkspaceSettings | null;
  resolved: ResolvedWorkspaceSettings;
  isReady: boolean;
  isFirstRun: boolean;
  saveSettings: (
    settings: WorkspaceSettings,
  ) => Promise<ActionResult<WorkspaceSettings>>;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({
  initialSettings,
  defaultName,
  demoMode = false,
  children,
}: {
  initialSettings: WorkspaceSettings | null;
  defaultName: string;
  demoMode?: boolean;
  children: ReactNode;
}) {
  const [settings, setSettings] = useState<WorkspaceSettings | null>(
    initialSettings,
  );

  useEffect(() => {
    if (!demoMode) return;
    const stored = loadDemoData();
    if (stored?.settings) setSettings(stored.settings);
  }, [demoMode]);

  const saveSettings = useCallback(
    async (nextSettings: WorkspaceSettings) => {
      if (demoMode) {
        setSettings(nextSettings);
        const stored = loadDemoData() ?? getDemoDashboardData();
        saveDemoData({ ...stored, settings: nextSettings });
        return { ok: true as const, data: nextSettings };
      }

      const result = await saveWorkspaceSettings(nextSettings);

      if (result.ok) {
        setSettings(result.data);
      }

      return result;
    },
    [demoMode],
  );

  const resolved = useMemo<ResolvedWorkspaceSettings>(() => {
    if (settings) {
      return { ...settings, configured: true };
    }

    return {
      companyName: "",
      displayName: defaultName || "Account",
      currency: "USD",
      timeZone: detectTimeZone(),
      configured: false,
    };
  }, [settings, defaultName]);

  const value = useMemo<SettingsContextValue>(
    () => ({
      settings,
      resolved,
      isReady: true,
      isFirstRun: settings === null,
      saveSettings,
    }),
    [settings, resolved, saveSettings],
  );

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);

  if (!context) {
    throw new Error("useSettings must be used inside SettingsProvider");
  }

  return context;
}
