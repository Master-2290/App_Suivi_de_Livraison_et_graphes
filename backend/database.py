from neo4j import GraphDatabase


class Neo4jManager:
    def __init__(self, uri, user, password):
        self.driver = GraphDatabase.driver(uri, auth=(user, password))

    def close(self):
        self.driver.close()

    def enregistrer_tournee(self, depot_name, route_nodes):
        """
        Enregistre le dépôt et les clients, puis crée les liens de la tournée.
        """
        with self.driver.session() as session:
            # 1. Créer le dépôt
            session.run(
                "MERGE (d:Location {name: $name, type: 'Depot'})", name=depot_name)

            # 2. Créer les clients et les liens
            previous_node = depot_name
            for client_name in route_nodes:
                # Créer le client et le lier au précédent
                query = """
                MERGE (c:Location {name: $client_name, type: 'Customer'})
                WITH c
                MATCH (p:Location {name: $prev_name})
                MERGE (p)-[:ROUTE_TO]->(c)
                """
                session.run(query, client_name=client_name,
                            prev_name=previous_node)
                previous_node = client_name

            # 3. Fermer la boucle vers le dépôt
            session.run("""
                MATCH (c:Location {name: $last_client}), (d:Location {name: $depot})
                MERGE (c)-[:ROUTE_TO]->(d)
            """, last_client=previous_node, depot=depot_name)

        print("✓ Tournée enregistrée dans Neo4j !")
