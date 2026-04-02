import { useMemo } from 'react';

interface ServicioSeleccionadoGuardado { nombre: string; totalCliente: number; cantidad: number; }

const useDesgloseHabitaciones = ({ costoTourSinHoteles, totalPasajeros, itinerario }: { costoTourSinHoteles: number; totalPasajeros: number; itinerario: ServicioSeleccionadoGuardado[] }) => {
  return useMemo(() => {
    let camasAdicionales = 0;
    const tipos = { Simple: { total: 0, existe: false }, Doble: { total: 0, existe: false }, Triple: { total: 0, existe: false }, Suite1: { total: 0, existe: false }, Suite2: { total: 0, existe: false } };
    itinerario.forEach(servicio => {
      if (servicio.cantidad <= 0) return;
      const nombreLower = servicio.nombre.toLowerCase();
      const precioTotalLinea = servicio.totalCliente;
      const cantidad = servicio.cantidad || 1;
      if (nombreLower.includes('cama adicional')) { camasAdicionales += precioTotalLinea; return; }
      const precioUnitario = precioTotalLinea / cantidad;
      let tipoEncontrado: keyof typeof tipos | null = null;
      if (nombreLower.includes('suite1')) tipoEncontrado = 'Suite1';
      else if (nombreLower.includes('suite2')) tipoEncontrado = 'Suite2';
      else if (nombreLower.includes('doble') || nombreLower.includes('matrimonial')) tipoEncontrado = 'Doble';
      else if (nombreLower.includes('triple')) tipoEncontrado = 'Triple';
      else if (nombreLower.includes('simple')) tipoEncontrado = 'Simple';
      if (tipoEncontrado) {
        tipos[tipoEncontrado].existe = true;
        const divisor = tipoEncontrado === 'Suite1' || tipoEncontrado === 'Simple' ? 1 : tipoEncontrado === 'Suite2' || tipoEncontrado === 'Doble' ? 2 : 3;
        tipos[tipoEncontrado].total += precioUnitario / divisor;
      }
    });
    const basePorPersona = (costoTourSinHoteles + camasAdicionales) / totalPasajeros;
    return { basePorPersona, camasAdicionales, tipos };
  }, [costoTourSinHoteles, totalPasajeros, itinerario]);
};

const FilaHabitacion = ({ label, precio }: { label: string; precio: number }) => (
  <div className="flex justify-between items-center p-5 bg-muted/50 rounded-xl hover:shadow-lg transition-all border-l-4 border-accent-foreground/30 hover:border-accent-foreground/60">
    <span className="text-lg font-semibold text-foreground">{label}</span>
    <div className="text-3xl font-black text-primary">S/. {precio.toFixed(2)}</div>
  </div>
);

const DesgloseHabitaciones = ({ costoTourSinHoteles, totalPasajeros, itinerario }: { costoTourSinHoteles: number; totalPasajeros: number; itinerario: ServicioSeleccionadoGuardado[] }) => {
  const { basePorPersona, camasAdicionales, tipos } = useDesgloseHabitaciones({ costoTourSinHoteles, totalPasajeros, itinerario });
  const hayAlguno = Object.values(tipos).some(t => t.existe);
  return (
    <div className="mt-8 p-6 bg-card rounded-2xl border border-border shadow-xl">
      <h4 className="text-xl font-bold text-foreground mb-6 pb-3 border-b border-border">💰 Valor Total Venta x Persona</h4>
      <div className="mb-6 p-5 bg-primary/5 rounded-xl border-l-4 border-primary">
        <div className="text-sm font-medium text-muted-foreground mb-2">Base sin hoteles (+ camas: S/. {camasAdicionales.toFixed(2)})</div>
        <div className="text-3xl font-black text-primary">S/. {basePorPersona.toFixed(2)}</div>
      </div>
      <div className="space-y-4">
        {tipos.Simple.existe && <FilaHabitacion label="En Hab. Simple" precio={basePorPersona + tipos.Simple.total} />}
        {tipos.Doble.existe && <FilaHabitacion label="En Hab. Doble" precio={basePorPersona + tipos.Doble.total} />}
        {tipos.Triple.existe && <FilaHabitacion label="En Hab. Triple" precio={basePorPersona + tipos.Triple.total} />}
        {tipos.Suite1.existe && <FilaHabitacion label="En Hab. Suite1" precio={basePorPersona + tipos.Suite1.total} />}
        {tipos.Suite2.existe && <FilaHabitacion label="En Hab. Suite2" precio={basePorPersona + tipos.Suite2.total} />}
      </div>
      {!hayAlguno && <div className="text-center py-8 text-muted-foreground">No hay habitaciones seleccionadas</div>}
    </div>
  );
};

export { useDesgloseHabitaciones, DesgloseHabitaciones };
