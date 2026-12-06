import countriesJson from "@/lib/countries-codes.json";

export interface Country {
  iso: string;
  name: string;
  dial: string;
}

type CountriesApiRow = {
  name?: string;
  code?: string;
  dial_code?: string;
};

const ISO_FIXES: Record<string, string> = {
  EL: "GR", // Greece (API uses EL)
};

function normalizeDial(dial: string) {
  const trimmed = dial.trim();
  if (!trimmed) return "";
  // Keep display-friendly spacing but ensure a single leading +
  const cleaned = trimmed.replace(/[^\d+\s-]/g, "").replace(/\s+/g, " ").trim();
  if (!cleaned) return "";
  return cleaned.startsWith("+") ? cleaned : `+${cleaned}`;
}

function normalizeName(name: string) {
  return name
    .replace(/([a-z])([A-Z])/g, "$1 $2") // "AmericanSamoa" -> "American Samoa"
    .replace(/\s+/g, " ")
    .trim();
}

function toCountry(row: CountriesApiRow): Country | null {
  const rawIso = (row.code ?? "").trim().toUpperCase();
  const iso = ISO_FIXES[rawIso] ?? rawIso;
  const name = normalizeName(row.name ?? "");
  const dial = normalizeDial(row.dial_code ?? "");

  if (!iso || !/^[A-Z]{2}$/.test(iso) || !name || !dial) return null;

  return { iso, name, dial };
}

function dedupeCountries(countries: Country[]) {
  const map = new Map<string, Country>();
  for (const country of countries) {
    // Prefer first seen; keep existing ISO entry.
    if (!map.has(country.iso)) map.set(country.iso, country);
  }
  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
}

function parseCountries(data: unknown): Country[] {
  if (!Array.isArray(data)) return [];
  const parsed = data
    .map((row) => toCountry(row as CountriesApiRow))
    .filter((row): row is Country => row !== null);
  return dedupeCountries(parsed);
}

const localData = (countriesJson as { data?: unknown }).data;
export const FALLBACK_COUNTRIES: Country[] = parseCountries(localData);

/** Backward-compatible export used by existing imports. */
export const COUNTRIES: Country[] = FALLBACK_COUNTRIES;

const FALLBACK_MAP = new Map(FALLBACK_COUNTRIES.map((c) => [c.iso, c]));

export function getCountry(iso: string, countries: Country[] = FALLBACK_COUNTRIES) {
  const code = iso.toUpperCase();
  const list = countries.length > 0 ? countries : FALLBACK_COUNTRIES;
  return (
    list.find((c) => c.iso === code) ??
    FALLBACK_MAP.get(code) ??
    FALLBACK_MAP.get("US") ??
    FALLBACK_COUNTRIES[0]
  );
}

export function getCountryFlag(iso: string) {
  const code = iso.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return "🌍";
  return String.fromCodePoint(
    ...code.split("").map((char) => 127397 + char.charCodeAt(0)),
  );
}

let countriesPromise: Promise<Country[]> | null = null;

export async function loadCountries(): Promise<Country[]> {
  if (countriesPromise) return countriesPromise;

  countriesPromise = (async () => {
    try {
      const res = await fetch("https://countriesnow.space/api/v0.1/countries/codes", {
        cache: "force-cache",
      });
      if (!res.ok) return FALLBACK_COUNTRIES;
      const json = (await res.json()) as { error?: boolean; data?: unknown };
      if (json?.error) return FALLBACK_COUNTRIES;
      const parsed = parseCountries(json.data);
      return parsed.length > 0 ? parsed : FALLBACK_COUNTRIES;
    } catch {
      return FALLBACK_COUNTRIES;
    }
  })();

  return countriesPromise;
}
