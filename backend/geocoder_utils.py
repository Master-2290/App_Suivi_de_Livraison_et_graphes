from geopy.geocoders import Nominatim
from geopy.exc import GeocoderTimedOut, GeocoderServiceError
import time

# Initialisation (le user_agent est obligatoire)
geolocator = Nominatim(user_agent="delivery_test_kin_2026")


def obtenir_coordonnees(adresse):
    try:
        # délai pour respecter les conditions d'utilisation de Nominatim
        time.sleep(1)
        location = geolocator.geocode(adresse, timeout=10)
        if location:
            return {"id": adresse, "x": location.longitude, "y": location.latitude}

        # Si ça échoue, on tente une version plus courte (si contient une virgule)
        if "," in adresse:
            print(
                f"      ... Tentative simplifiée pour : {adresse.split(',')[0]}")
            return obtenir_coordonnees(adresse.split(',')[0])

        return None
    except (GeocoderTimedOut, GeocoderServiceError) as e:
        print(f"Erreur de connexion ({e}), nouvelle tentative...")
        time.sleep(2)
        return obtenir_coordonnees(adresse)
