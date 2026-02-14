import { Truck } from "lucide-react";

export function Header() {
  return (
    <header className="bg-card border-b border-border px-4 py-3 flex items-center gap-3 shadow-sm shrink-0">
      <div className="bg-primary p-2 rounded-lg">
        <Truck className="h-5 w-5 text-primary-foreground" />
      </div>
      <h1 className="text-lg md:text-xl font-semibold text-foreground text-balance">
        Optimisateur de Tournees de Livraison
      </h1>
    </header>
  );
}
