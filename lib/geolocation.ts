export interface LocationData {
  country_code: string;
}

export async function detectUserLocation(): Promise<LocationData> {
  try {
    // Our own endpoint, which reads the country Vercel adds to each request.
    // Prices stay hidden until this settles, so it never waits long.
    const response = await fetch("/api/geo", { signal: AbortSignal.timeout(3000) });
    if (!response.ok) {
      throw new Error("Failed to fetch location data");
    }
    const data = await response.json();
    return { country_code: data.country || "US" };
  } catch (error) {
    console.error("Geolocation error:", error);
    // Fallback to a default (non-Nigeria)
    return { country_code: "US" };
  }
}

// Sole source of truth for the USD/NGN currency split — see hooks/use-currency.ts.
export function isNigeria(countryCode: string | undefined): boolean {
  return countryCode === "NG";
}
