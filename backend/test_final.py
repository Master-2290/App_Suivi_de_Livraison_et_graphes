from optimizer import optimiser_tournee
from geocoder_utils import obtenir_coordonnees


def simulation_kinshasa():
    print("--- DÉMARRAGE DE LA SIMULATION : TOURNÉE KINSHASA ---")

    # 1. Saisie des lieux à Kinshasa
    # Le Dépôt : Un point central (ex: Gombe)
    adresse_depot = "Gare Centrale Kinshasa"
    # Points de livraison dans différentes communes
    adresses_clients = [
        "Marche de la Liberte Kinshasa",
        "UPN Kinshasa",
        "Place Victoire Kinshasa",
        "Kintambo Magasin"
    ]

    print(f"\n[1] Géocodage du dépôt : {adresse_depot}...")
    depot_data = obtenir_coordonnees(adresse_depot)

    if not depot_data:
        print(
            "Erreur : Impossible de trouver l'adresse du dépôt. Vérifiez votre connexion.")
        return

    print(f"[2] Géocodage des clients à Kinshasa...")
    clients_data = []
    for addr in adresses_clients:
        data = obtenir_coordonnees(addr)
        if data:
            clients_data.append(data)
            print(f"    ✓ Trouvé : {addr} -> ({data['y']}, {data['x']})")
        else:
            print(f"    x Échec : {addr} (Vérifiez l'orthographe)")

    # 2. Lancement de l'optimisation
    if len(clients_data) > 0:
        print("\n[3] Calcul de l'itinéraire optimal (Savings Method)...")
        routes_indices = optimiser_tournee(depot_data, clients_data)

        # 3. Affichage du résultat final
        print("\n--- RÉSULTAT DE LA TOURNÉE OPTIMISÉE ---")
        for i, route in enumerate(routes_indices):
            print(f"\nItinéraire {i+1} :")
            print(f"  DÉPART  : {depot_data['id']}")
            for client_idx in route:
                print(f"  -> LIVRAISON : {clients_data[client_idx]['id']}")
            print(f"  RETOUR  : {depot_data['id']}")
    else:
        print("\nAucun client n'a pu être localisé.")


if __name__ == "__main__":
    simulation_kinshasa()
