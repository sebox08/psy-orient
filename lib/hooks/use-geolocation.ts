"use client";

import { useCallback, useState } from "react";

interface GeolocationState {
  coords: { lat: number; lng: number } | null;
  status: "idle" | "loading" | "success" | "denied" | "error";
  errorMessage: string | null;
}

// Hook encapsulant l'API navigator.geolocation avec gestion d'état claire
// (idle / loading / success / denied / error) pour piloter l'UI d'accueil.
export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    coords: null,
    status: "idle",
    errorMessage: null,
  });

  const requestLocation = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setState({ coords: null, status: "error", errorMessage: "La géolocalisation n'est pas supportée par votre navigateur." });
      return;
    }

    setState((prev) => ({ ...prev, status: "loading" }));

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setState({
          coords: { lat: position.coords.latitude, lng: position.coords.longitude },
          status: "success",
          errorMessage: null,
        });
      },
      (error) => {
        const isDenied = error.code === error.PERMISSION_DENIED;
        setState({
          coords: null,
          status: isDenied ? "denied" : "error",
          errorMessage: isDenied
            ? "Localisation refusée. Vous pouvez saisir votre ville manuellement."
            : "Impossible de récupérer votre position.",
        });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, []);

  return { ...state, requestLocation };
}
