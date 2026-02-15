"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export interface RoutePoint {
  lat: number;
  lon: number;
  id: string;
}

interface RouteMapProps {
  route: RoutePoint[];
}

// Fix for default marker icons in Leaflet with Next.js
const depotIcon = L.divIcon({
  html: `<div style="background-color: #ef4444; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px rgba(239, 68, 68, 0.5); display: flex; items-center; justify-center; color: white; font-weight: bold; font-size: 12px;">D</div>`,
  className: "custom-marker",
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

const customerIcon = L.divIcon({
  html: `<div style="background-color: #3b82f6; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
  className: "custom-marker",
  iconSize: [20, 20],
  iconAnchor: [10, 10],
  popupAnchor: [0, -10],
});

export function RouteMap({ route }: RouteMapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const polylineRef = useRef<L.Polyline | null>(null);

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    mapRef.current = L.map(mapContainerRef.current).setView([-4.4419, 15.2663], 12);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(mapRef.current);

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Update markers and polyline when route changes
  useEffect(() => {
    if (!mapRef.current) return;

    // Clear existing markers
    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];

    // Clear existing polyline
    if (polylineRef.current) {
      polylineRef.current.remove();
      polylineRef.current = null;
    }

    if (route.length === 0) return;

    const latLngs: L.LatLngExpression[] = [];

    route.forEach((point, index) => {
      const isDepot = point.id === "Depot" || index === 0 || index === route.length - 1;
      const marker = L.marker([point.lat, point.lon], {
        icon: isDepot && (index === 0 || index === route.length - 1) ? depotIcon : customerIcon,
      })
        .addTo(mapRef.current!)
        .bindPopup(
          `<strong>${point.id}</strong>${
            index === 0 ? " (Départ)" : index === route.length - 1 ? " (Retour)" : ` (Étape ${index})`
          }`
        );

      markersRef.current.push(marker);
      latLngs.push([point.lat, point.lon]);
    });

    // Draw polyline
    polylineRef.current = L.polyline(latLngs, {
      color: "#3b82f6",
      weight: 4,
      opacity: 0.8,
    }).addTo(mapRef.current);

    // Fit bounds to show all markers
    if (latLngs.length > 0) {
      const bounds = L.latLngBounds(latLngs);
      mapRef.current.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [route]);

  return (
    <div
      ref={mapContainerRef}
      className="w-full min-h-[50vh] h-[50vh] md:h-[55vh] lg:h-[60vh] rounded-lg overflow-hidden border border-border shadow-sm"
    />
  );
}
