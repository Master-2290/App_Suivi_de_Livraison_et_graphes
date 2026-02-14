"use client";

import { MapPin, Users, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface SidebarProps {
  depotAddress: string;
  onDepotAddressChange: (value: string) => void;
  customerAddresses: string;
  onCustomerAddressesChange: (value: string) => void;
  onCalculate: () => void;
  isLoading: boolean;
}

export function Sidebar({
  depotAddress,
  onDepotAddressChange,
  customerAddresses,
  onCustomerAddressesChange,
  onCalculate,
  isLoading,
}: SidebarProps) {
  return (
    <aside
      className="
        w-full md:w-80 lg:w-96
        bg-card
        border-b md:border-b-0 md:border-r border-border
        p-4 md:p-6
        flex flex-col gap-4 md:gap-6
        md:overflow-y-auto
        md:h-[calc(100vh-57px)]
        shrink-0
      "
    >
      {/* Depot address field - min 44px touch target */}
      <div className="space-y-2">
        <Label
          htmlFor="depot"
          className="flex items-center gap-2 text-sm font-medium text-foreground"
        >
          <MapPin className="h-4 w-4 text-destructive" />
          Adresse du Depot
        </Label>
        <Input
          id="depot"
          type="text"
          placeholder="Ex: 12 Rue de Rivoli, Paris"
          value={depotAddress}
          onChange={(e) => onDepotAddressChange(e.target.value)}
          className="h-[44px] text-base"
        />
      </div>

      {/* Customer addresses - grows on desktop, fixed height on mobile */}
      <div className="space-y-2 md:flex-1 md:flex md:flex-col">
        <Label
          htmlFor="customers"
          className="flex items-center gap-2 text-sm font-medium text-foreground"
        >
          <Users className="h-4 w-4 text-primary" />
          Adresses des Clients (une par ligne)
        </Label>
        <Textarea
          id="customers"
          placeholder={`Ex:\nMusee du Louvre, Paris\nTour Eiffel, Paris\nArc de Triomphe, Paris`}
          value={customerAddresses}
          onChange={(e) => onCustomerAddressesChange(e.target.value)}
          className="min-h-[150px] md:min-h-0 md:flex-1 resize-none text-base leading-relaxed"
        />
      </div>

      {/* Calculate button - min 44px height for touch */}
      <Button
        onClick={onCalculate}
        disabled={isLoading || !depotAddress.trim() || !customerAddresses.trim()}
        className="w-full min-h-[44px] h-12 text-base font-medium"
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Calcul en cours...
          </>
        ) : (
          "Calculer Itineraire Optimal"
        )}
      </Button>
    </aside>
  );
}
