"use client";

import { MapPin, Route, TrendingDown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { RoutePoint } from "./route-map";

interface RouteResultsProps {
  route: RoutePoint[];
  totalDistance: number | null;
  totalSavings: number | null;
}

export function RouteResults({
  route,
  totalDistance,
  totalSavings,
}: RouteResultsProps) {
  if (route.length === 0) {
    return (
      <Card className="mt-4">
        <CardContent className="py-8 text-center text-muted-foreground">
          <Route className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>Entrez les adresses et cliquez sur &quot;Calculer Itinéraire Optimal&quot; pour voir les résultats.</p>
        </CardContent>
      </Card>
    );
  }

  // Filter out duplicate depot entries for display
  const stopsToDisplay = route.filter((point, index) => {
    if (index === route.length - 1 && point.id === "Depot") return false;
    return true;
  });

  return (
    <Card className="mt-4">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Route className="h-5 w-5 text-primary" />
          Détails de la Tournée Optimisée
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {(totalDistance !== null || totalSavings !== null) && (
          <div className="grid grid-cols-2 gap-3">
            {totalDistance !== null && (
              <div className="bg-muted rounded-lg p-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                  <MapPin className="h-4 w-4" />
                  Distance totale
                </div>
                <div className="text-xl font-semibold text-foreground">
                  {totalDistance.toFixed(1)} km
                </div>
              </div>
            )}
            {totalSavings !== null && (
              <div className="bg-accent/10 rounded-lg p-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                  <TrendingDown className="h-4 w-4 text-accent" />
                  Gain réalisé
                </div>
                <div className="text-xl font-semibold text-accent">
                  {totalSavings.toFixed(1)} km
                </div>
              </div>
            )}
          </div>
        )}

        <div>
          <h4 className="text-sm font-medium text-muted-foreground mb-2">
            Ordre de passage ({stopsToDisplay.length} etapes)
          </h4>
          {/* Scrollable list - easy to scroll on mobile */}
          <ol className="space-y-2 max-h-[250px] md:max-h-[300px] overflow-y-auto -mx-2 px-2">
            {stopsToDisplay.map((point, index) => (
              <li
                key={`${point.id}-${index}`}
                className="flex items-center gap-3 p-3 min-h-[44px] rounded-md bg-muted/50 hover:bg-muted transition-colors"
              >
                <span
                  className={`
                    flex items-center justify-center shrink-0
                    w-8 h-8 rounded-full text-sm font-medium
                    ${
                      point.id === "Depot"
                        ? "bg-destructive text-destructive-foreground"
                        : "bg-primary text-primary-foreground"
                    }
                  `}
                >
                  {point.id === "Depot" ? "D" : index}
                </span>
                <span className="text-base text-foreground flex-1 truncate">
                  {point.id}
                </span>
              </li>
            ))}
            <li className="flex items-center gap-3 p-3 min-h-[44px] rounded-md bg-muted/50">
              <span className="flex items-center justify-center shrink-0 w-8 h-8 rounded-full text-sm font-medium bg-destructive text-destructive-foreground">
                D
              </span>
              <span className="text-base text-muted-foreground italic">
                Retour au depot
              </span>
            </li>
          </ol>
        </div>
      </CardContent>
    </Card>
  );
}
