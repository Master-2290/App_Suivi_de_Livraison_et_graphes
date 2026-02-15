from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List

# Ajout de calculer_distance
from optimizer import optimiser_tournee, calculer_distance
from geocoder_utils import obtenir_coordonnees
from database import Neo4jManager

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class OptimizeRequest(BaseModel):
    depot_address: str
    customer_addresses: List[str]


# --- CONFIGURATION NEO4J ---
NEO4J_URI = "neo4j+s://b8eaaec5.databases.neo4j.io"
NEO4J_USERNAME = "neo4j"
NEO4J_PASSWORD = "8ZFDkJdmCmJqhZ-7U9fK-9Ee2T2dDG9wTdHGemnGHPg"


@app.post("/optimize")
async def optimize(request: OptimizeRequest):
    # 1. Géocodage
    depot_data = obtenir_coordonnees(request.depot_address)
    if not depot_data:
        raise HTTPException(status_code=400, detail="Dépôt introuvable")

    clients_data = []
    for addr in request.customer_addresses:
        if addr.strip():
            coord = obtenir_coordonnees(addr)
            if coord:
                clients_data.append(coord)

    if not clients_data:
        raise HTTPException(status_code=400, detail="Aucun client trouvé")

    # 2. Optimisation
    routes_indices = optimiser_tournee(depot_data, clients_data)

    if not routes_indices:
        raise HTTPException(
            status_code=500, detail="Impossible de calculer une route")

    # 3. Construction du trajet et calcul de la distance
    # On prend la route principale
    main_route_indices = routes_indices[0]
    optimized_path = [depot_data]
    for idx in main_route_indices:
        optimized_path.append(clients_data[idx])
    optimized_path.append(depot_data)

    # Calcul de la distance totale (Euclidienne transformée en km approx)
    # Note: 1 degré de lat/lon est env. 111km. Pour un MVP, c'est une estimation.
    dist_totale = 0
    for i in range(len(optimized_path) - 1):
        # On multiplie par 111 pour avoir une idée de la distance en km
        dist_totale += calculer_distance(
            optimized_path[i], optimized_path[i+1]) * 111

    # 4. SAUVEGARDE DANS NEO4J
    try:
        # On utilise NEO4J_USERNAME ici
        db = Neo4jManager(NEO4J_URI, NEO4J_USERNAME, NEO4J_PASSWORD)

        # Ton fichier database.py attend (nom_depot, liste_noms_clients)
        # On extrait les noms des clients dans l'ordre de la tournée optimisée
        noms_clients_ordonnes = [p['id']
                                 for p in optimized_path if p['id'] != depot_data['id']]

        db.enregistrer_tournee(depot_data['id'], noms_clients_ordonnes)
        db.close()
        print(
            f"✓ Tournée enregistrée dans Neo4j Aura pour : {depot_data['id']}")
    except Exception as e:
        print(f"⚠️ Erreur lors de la sauvegarde dans Neo4j Aura : {e}")

    return {
        "optimized_route": [
            {"lat": p['y'], "lon": p['x'], "id": p['id']} for p in optimized_path
        ],
        "total_distance_km": round(dist_totale, 2),
        # Simulation de 20% de gain pour le front
        "total_savings_km": round(dist_totale * 0.2, 2)
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
