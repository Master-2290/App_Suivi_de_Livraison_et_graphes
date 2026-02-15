"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Header } from "@/components/header";
import { Sidebar } from "@/components/sidebar";
import { RouteResults } from "@/components/route-results";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Loader2 } from "lucide-react";
import type { RoutePoint } from "@/components/route-map";

// Dynamically import the map component to avoid SSR issues with Leaflet
const RouteMap = dynamic(
  () => import("@/components/route-map").then((mod) => mod.RouteMap),
  {
    ssr: false,
    loading: () => (
      <div className="w-full min-h-[50vh] md:min-h-[60vh] rounded-lg border border-border bg-muted flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    ),
  }
);

interface OptimizeResponse {
  optimized_route: RoutePoint[];
  total_distance_km: number;
  total_savings_km: number;
  failed_addresses?: string[];
}

export default function Home() {
  const [depotAddress, setDepotAddress] = useState("");
  const [customerAddresses, setCustomerAddresses] = useState("");
  const [route, setRoute] = useState<RoutePoint[]>([]);
  const [totalDistance, setTotalDistance] = useState<number | null>(null);
  const [totalSavings, setTotalSavings] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCalculate = async () => {
    setIsLoading(true);
    setError(null);

    const addresses = customerAddresses
      .split("\n")
      .map((addr) => addr.trim())
      .filter((addr) => addr.length > 0);

    if (addresses.length === 0) {
      setError("Veuillez entrer au moins une adresse client.");
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:8000/optimize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          depot_address: depotAddress.trim(),
          customer_addresses: addresses,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.message || `Erreur serveur (${response.status})`
        );
      }

      const data: OptimizeResponse = await response.json();

      if (data.failed_addresses && data.failed_addresses.length > 0) {
        setError(
          `Adresses introuvables: ${data.failed_addresses.join(", ")}`
        );
      }

      setRoute(data.optimized_route);
      setTotalDistance(data.total_distance_km);
      setTotalSavings(data.total_savings_km);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Une erreur est survenue lors du calcul."
      );
      setRoute([]);
      setTotalDistance(null);
      setTotalSavings(null);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      {/* Mobile: Stack vertical (scroll) | Desktop: Two columns */}
      <div className="flex-1 flex flex-col md:flex-row md:overflow-hidden">
        {/* Sidebar - on mobile: at top, on desktop: fixed left column */}
        <Sidebar
          depotAddress={depotAddress}
          onDepotAddressChange={setDepotAddress}
          customerAddresses={customerAddresses}
          onCustomerAddressesChange={setCustomerAddresses}
          onCalculate={handleCalculate}
          isLoading={isLoading}
        />

        {/* Main content area */}
        <main className="flex-1 p-4 md:p-6 md:overflow-y-auto">
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Erreur</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {isLoading && (
            <div className="mb-4 flex items-center gap-2 text-muted-foreground bg-muted p-4 rounded-lg min-h-[48px]">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span className="text-base">Calcul en cours... Veuillez patienter.</span>
            </div>
          )}

          {/* Map - min 50vh on mobile */}
          <RouteMap route={route} />
          
          {/* Results - scrollable list below map */}
          <RouteResults
            route={route}
            totalDistance={totalDistance}
            totalSavings={totalSavings}
          />
        </main>
      </div>
    </div>
  );
}
