import { NextResponse } from "next/server";

interface OptimizeRequest {
  depot_address: string;
  customer_addresses: string[];
}

interface RoutePoint {
  lat: number;
  lon: number;
  id: string;
}

// Demo geocoding - in production, this would call a real geocoding service
// This simulates coordinates for demo purposes
function demoGeocode(address: string): { lat: number; lon: number } | null {
  const parisLocations: Record<string, { lat: number; lon: number }> = {
    "12 rue de rivoli, paris": { lat: 48.8564, lon: 2.3558 },
    "musée du louvre, paris": { lat: 48.8606, lon: 2.3376 },
    "tour eiffel, paris": { lat: 48.8584, lon: 2.2945 },
    "arc de triomphe, paris": { lat: 48.8738, lon: 2.295 },
    "notre-dame de paris": { lat: 48.853, lon: 2.3499 },
    "sacré-coeur, paris": { lat: 48.8867, lon: 2.3431 },
    "champs-élysées, paris": { lat: 48.8698, lon: 2.3075 },
    "panthéon, paris": { lat: 48.8462, lon: 2.3464 },
    "place de la bastille, paris": { lat: 48.8533, lon: 2.3692 },
    "gare du nord, paris": { lat: 48.8809, lon: 2.3553 },
    "opéra garnier, paris": { lat: 48.8719, lon: 2.3316 },
    "jardin du luxembourg, paris": { lat: 48.8462, lon: 2.3372 },
  };

  const normalizedAddress = address.toLowerCase().trim();

  // Check for exact match
  if (parisLocations[normalizedAddress]) {
    return parisLocations[normalizedAddress];
  }

  // Check for partial match
  for (const [key, coords] of Object.entries(parisLocations)) {
    if (normalizedAddress.includes(key) || key.includes(normalizedAddress)) {
      return coords;
    }
  }

  // Generate random coordinates around Paris for demo
  const baseLat = 48.8566;
  const baseLon = 2.3522;
  return {
    lat: baseLat + (Math.random() - 0.5) * 0.05,
    lon: baseLon + (Math.random() - 0.5) * 0.08,
  };
}

// Simple implementation of Clarke-Wright savings algorithm
function clarkeWrightOptimize(
  depot: RoutePoint,
  customers: RoutePoint[]
): RoutePoint[] {
  if (customers.length === 0) return [depot, depot];
  if (customers.length === 1) return [depot, customers[0], depot];

  // Calculate distance between two points (Haversine formula)
  function distance(p1: RoutePoint, p2: RoutePoint): number {
    const R = 6371; // Earth's radius in km
    const dLat = ((p2.lat - p1.lat) * Math.PI) / 180;
    const dLon = ((p2.lon - p1.lon) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((p1.lat * Math.PI) / 180) *
        Math.cos((p2.lat * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  // Calculate savings for each pair
  interface Saving {
    i: number;
    j: number;
    saving: number;
  }

  const savings: Saving[] = [];
  for (let i = 0; i < customers.length; i++) {
    for (let j = i + 1; j < customers.length; j++) {
      const saving =
        distance(depot, customers[i]) +
        distance(depot, customers[j]) -
        distance(customers[i], customers[j]);
      savings.push({ i, j, saving });
    }
  }

  // Sort savings in descending order
  savings.sort((a, b) => b.saving - a.saving);

  // Build routes using savings algorithm
  const visited = new Set<number>();
  const route: RoutePoint[] = [];

  // Start with the highest saving pair
  if (savings.length > 0) {
    const first = savings[0];
    route.push(customers[first.i], customers[first.j]);
    visited.add(first.i);
    visited.add(first.j);
  }

  // Add remaining customers based on savings
  for (const { i, j } of savings) {
    if (visited.has(i) && visited.has(j)) continue;

    if (!visited.has(i)) {
      // Find best position to insert
      let bestPos = 0;
      let bestDist = Infinity;
      for (let pos = 0; pos <= route.length; pos++) {
        const prev = pos === 0 ? depot : route[pos - 1];
        const next = pos === route.length ? depot : route[pos];
        const insertDist =
          distance(prev, customers[i]) +
          distance(customers[i], next) -
          (pos > 0 && pos < route.length ? distance(prev, next) : 0);
        if (insertDist < bestDist) {
          bestDist = insertDist;
          bestPos = pos;
        }
      }
      route.splice(bestPos, 0, customers[i]);
      visited.add(i);
    }

    if (!visited.has(j)) {
      let bestPos = 0;
      let bestDist = Infinity;
      for (let pos = 0; pos <= route.length; pos++) {
        const prev = pos === 0 ? depot : route[pos - 1];
        const next = pos === route.length ? depot : route[pos];
        const insertDist =
          distance(prev, customers[j]) +
          distance(customers[j], next) -
          (pos > 0 && pos < route.length ? distance(prev, next) : 0);
        if (insertDist < bestDist) {
          bestDist = insertDist;
          bestPos = pos;
        }
      }
      route.splice(bestPos, 0, customers[j]);
      visited.add(j);
    }
  }

  // Add any remaining unvisited customers
  for (let i = 0; i < customers.length; i++) {
    if (!visited.has(i)) {
      route.push(customers[i]);
    }
  }

  // Calculate total distance
  let totalDist = distance(depot, route[0]);
  for (let i = 0; i < route.length - 1; i++) {
    totalDist += distance(route[i], route[i + 1]);
  }
  totalDist += distance(route[route.length - 1], depot);

  return [depot, ...route, depot];
}

export async function POST(request: Request) {
  try {
    const body: OptimizeRequest = await request.json();
    const { depot_address, customer_addresses } = body;

    if (!depot_address || !customer_addresses || customer_addresses.length === 0) {
      return NextResponse.json(
        { message: "Adresse du dépôt et adresses clients requises" },
        { status: 400 }
      );
    }

    // Geocode depot
    const depotCoords = demoGeocode(depot_address);
    if (!depotCoords) {
      return NextResponse.json(
        { message: "Impossible de géocoder l'adresse du dépôt" },
        { status: 400 }
      );
    }

    const depot: RoutePoint = {
      lat: depotCoords.lat,
      lon: depotCoords.lon,
      id: "Depot",
    };

    // Geocode customers
    const customers: RoutePoint[] = [];
    const failedAddresses: string[] = [];

    for (const address of customer_addresses) {
      const coords = demoGeocode(address);
      if (coords) {
        customers.push({
          lat: coords.lat,
          lon: coords.lon,
          id: address,
        });
      } else {
        failedAddresses.push(address);
      }
    }

    if (customers.length === 0) {
      return NextResponse.json(
        { message: "Aucune adresse client n'a pu être géocodée" },
        { status: 400 }
      );
    }

    // Optimize route using Clarke-Wright
    const optimizedRoute = clarkeWrightOptimize(depot, customers);

    // Calculate total distance
    function distance(p1: RoutePoint, p2: RoutePoint): number {
      const R = 6371;
      const dLat = ((p2.lat - p1.lat) * Math.PI) / 180;
      const dLon = ((p2.lon - p1.lon) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((p1.lat * Math.PI) / 180) *
          Math.cos((p2.lat * Math.PI) / 180) *
          Math.sin(dLon / 2) *
          Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return R * c;
    }

    let totalDistance = 0;
    for (let i = 0; i < optimizedRoute.length - 1; i++) {
      totalDistance += distance(optimizedRoute[i], optimizedRoute[i + 1]);
    }

    // Calculate naive distance (depot -> each customer -> depot)
    let naiveDistance = 0;
    for (const customer of customers) {
      naiveDistance += 2 * distance(depot, customer);
    }

    const totalSavings = naiveDistance - totalDistance;

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    return NextResponse.json({
      optimized_route: optimizedRoute,
      total_distance_km: totalDistance,
      total_savings_km: totalSavings > 0 ? totalSavings : 0,
      failed_addresses: failedAddresses.length > 0 ? failedAddresses : undefined,
    });
  } catch (error) {
    console.error("Erreur API détaillée:", error); // Ajoute ceci pour voir l'erreur exacte
    return NextResponse.json(
      { message: "Erreur lors du traitement de la requête", detail: error instanceof Error ? error.message : "Erreur inconnue" },
      { status: 500 }
    );
  }
}
