import { useState } from "react";

interface ReservaRef {
  id: string;
  codigoReserva: string;
}

export function useReservasPorCotizacion() {
  const [reservasMap] = useState(new Map<string, ReservaRef>());
  return { reservasMap, isLoading: false };
}
