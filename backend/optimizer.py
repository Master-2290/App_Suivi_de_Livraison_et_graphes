import math


def calculer_distance(p1, p2):
    """
    Calcule la distance euclidienne entre deux points.
    Chaque point est un dictionnaire avec 'x' (longitude) et 'y' (latitude).
    """
    return math.sqrt((p1['x'] - p2['x'])**2 + (p1['y'] - p2['y'])**2)

# Exemple de test :
# p_depot = {'id': 'Depot', 'x': 0, 'y': 0}
# p_clientA = {'id': 'ClientA', 'x': 3, 'y': 4}
# print(f"Distance entre Depot et ClientA : {calculer_distance(p_depot, p_clientA)}") # Devrait être 5.0


def calculer_tous_les_gains(depot, clients):
    """
    Calcule les gains (savings) pour toutes les paires de clients possibles.
    Les gains sont triés par ordre décroissant.
    Retourne une liste de tuples : ((index_client_i, index_client_j), gain_value)
    """
    gains = []
    num_clients = len(clients)

    # Parcourir toutes les paires uniques de clients
    for i in range(num_clients):
        # j commence après i pour éviter les doublons et les paires (i,i)
        for j in range(i + 1, num_clients):
            c_i, c_j = clients[i], clients[j]

            # Calculer les distances nécessaires
            dist_d_i = calculer_distance(depot, c_i)
            dist_d_j = calculer_distance(depot, c_j)
            dist_i_j = calculer_distance(c_i, c_j)

            # Formule du gain : S_ij = D(D,i) + D(D,j) - D(i,j)
            gain = dist_d_i + dist_d_j - dist_i_j
            # On stocke les indices des clients pour référence future
            gains.append(((i, j), gain))

    # Trier les gains par ordre décroissant
    gains.sort(key=lambda x: x[1], reverse=True)
    return gains


def optimiser_tournee(depot, clients):
    """
    Applique l'algorithme de Clarke and Wright Savings Method pour optimiser une tournée.
    Retourne une liste de routes, où chaque route est une liste d'indices de clients.
    """
    num_clients = len(clients)
    if num_clients == 0:
        return []

    # 1. Initialisation : Chaque client a sa propre route
    # Une route est représentée par une liste d'indices de clients.
    # Ex: [[0], [1], [2]] signifie 3 routes individuelles pour les clients 0, 1, 2.
    routes = [[i] for i in range(num_clients)]

    # 2. Calculer tous les gains possibles et les trier
    gains = calculer_tous_les_gains(depot, clients)

    # 3. Traiter les gains par ordre décroissant
    for (i, j), valeur_gain in gains:
        # Trouver la route actuelle de chaque client (i et j)
        route_i_idx = -1
        route_j_idx = -1

        for k, route in enumerate(routes):
            if i in route:
                route_i_idx = k
            if j in route:
                route_j_idx = k

        # Si les clients i et j sont déjà dans la même route, on ne peut pas les fusionner à nouveau
        if route_i_idx == route_j_idx:
            continue

        # Récupérer les routes complètes
        current_route_i = routes[route_i_idx]
        current_route_j = routes[route_j_idx]

        # Vérifier les conditions de fusion :
        # Un client ne peut être fusionné que s'il est à l'une des extrémités de sa route.
        # Cela garantit qu'on ne coupe pas une route existante au milieu.

        # Condition 1: Client 'i' est une extrémité de sa route ET Client 'j' est une extrémité de sa route
        i_is_endpoint = (current_route_i[0] == i or current_route_i[-1] == i)
        j_is_endpoint = (current_route_j[0] == j or current_route_j[-1] == j)

        if i_is_endpoint and j_is_endpoint:
            # Effectuer la fusion
            new_route = []

            # S'assurer que les routes sont orientées correctement pour la fusion
            # On veut que la jonction i-j se fasse, donc i doit être à la fin de sa route
            # et j au début de la sienne, ou vice-versa.

            # Cas 1: i est la fin de sa route et j est le début de sa route
            if current_route_i[-1] == i and current_route_j[0] == j:
                new_route = current_route_i + current_route_j
            # Cas 2: i est le début de sa route et j est la fin de sa route
            elif current_route_i[0] == i and current_route_j[-1] == j:
                # Inverser pour que j soit à la fin
                new_route = current_route_j + current_route_i
            # Cas 3: i est la fin de sa route, mais j est la fin de sa route
            elif current_route_i[-1] == i and current_route_j[-1] == j:
                new_route = current_route_i + list(reversed(current_route_j))
            # Cas 4: i est le début de sa route, et j est le début de sa route
            elif current_route_i[0] == i and current_route_j[0] == j:
                new_route = list(reversed(current_route_i)) + current_route_j
            else:
                # Normalement, ce cas ne devrait pas arriver si les points sont des extrémités
                continue

            # Remplacer les deux anciennes routes par la nouvelle route fusionnée
            # Supprimer la route de j en premier pour ne pas affecter l'index de i
            routes.pop(route_j_idx)
            # Supprimer la route de i
            routes.pop(routes.index(current_route_i))
            routes.append(new_route)

    return routes


# --- Tests unitaires pour l'algorithme ---
if __name__ == "__main__":
    depot = {'id': 'Depot', 'x': 0, 'y': 0}
    clients = [
        {'id': 'C1', 'x': 1, 'y': 5},
        {'id': 'C2', 'x': 4, 'y': 2},
        {'id': 'C3', 'x': -2, 'y': 3},
        {'id': 'C4', 'x': 1, 'y': 1}
    ]

    print("--- Test de la fonction calculer_distance ---")
    dist = calculer_distance(depot, clients[0])
    print(f"Distance Dépôt à C1: {dist:.2f}")  # Attendu : 5.0

    print("\n--- Test des gains ---")
    all_gains = calculer_tous_les_gains(depot, clients)
    for (i, j), gain_val in all_gains:
        print(
            f"Gain entre {clients[i]['id']} et {clients[j]['id']}: {gain_val:.2f}")

    # Ordre attendu des gains (peut varier légèrement avec les décimales) :
    # C2-C4 (plus grand gain), puis C1-C3, etc.

    print("\n--- Test de l'optimisation de tournée ---")
    routes_optimisees_indices = optimiser_tournee(depot, clients)

    print("\nRoutes optimisées (indices des clients) :")
    for r_idx, route in enumerate(routes_optimisees_indices):
        route_names = [clients[i]['id'] for i in route]
        print(f"Route {r_idx + 1}: {['Depot'] + route_names + ['Depot']}")

    # Exemple de sortie attendue :
    # Route 1: ['Depot', 'C2', 'C4', 'Depot']
    # Route 2: ['Depot', 'C1', 'C3', 'Depot']
    # ou vice-versa, l'ordre des routes n'est pas strict
    print("\n--- Fin des tests ---")
