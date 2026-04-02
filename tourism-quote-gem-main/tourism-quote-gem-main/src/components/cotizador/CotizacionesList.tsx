import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Plus, Eye, CalendarDays, Users, DollarSign, FileText } from "lucide-react";
import { Cotizacion, EstadoCotizacion } from "@/types/cotizador";
import { useCotizaciones } from "@/hooks/useCotizaciones";
import { usePasajerosCounts } from "@/hooks/usePasajerosCotizacion";
import { useReservasPorCotizacion } from "@/hooks/useReservasPorCotizacion";

const estadoConfig: Record<EstadoCotizacion, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  borrador: { label: "Borrador", variant: "secondary" },
  enviada: { label: "Enviada", variant: "outline" },
  aceptada: { label: "Aceptada", variant: "default" },
  rechazada: { label: "Rechazada", variant: "destructive" },
};

export function CotizacionesList() {
  const navigate = useNavigate();
  const { cotizaciones, isLoading, updateEstado } = useCotizaciones();
  const { counts: pasajerosCounts } = usePasajerosCounts();
  const { reservasMap } = useReservasPorCotizacion();
  const [search, setSearch] = useState("");
  const [filtroEstado, setFiltroEstado] = useState<string>("todos");

  const filtered = useMemo(() => {
    return cotizaciones.filter(c => {
      const matchSearch = c.clienteNombre.toLowerCase().includes(search.toLowerCase()) ||
        c.id.toLowerCase().includes(search.toLowerCase());
      const matchEstado = filtroEstado === "todos" || c.estado === filtroEstado;
      return matchSearch && matchEstado;
    });
  }, [cotizaciones, search, filtroEstado]);

  if (isLoading) return <div className="text-center py-12 text-muted-foreground">Cargando cotizaciones...</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Buscar por cliente o código..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10" />
          </div>
          <Select value={filtroEstado} onValueChange={setFiltroEstado}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos</SelectItem>
              <SelectItem value="borrador">Borrador</SelectItem>
              <SelectItem value="enviada">Enviada</SelectItem>
              <SelectItem value="aceptada">Aceptada</SelectItem>
              <SelectItem value="rechazada">Rechazada</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button onClick={() => navigate("/cotizador/nueva")}>
          <Plus className="h-4 w-4 mr-2" />Nueva Cotización
        </Button>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <FileText className="h-12 w-12 mx-auto mb-3 opacity-40" />
          <p>No hay cotizaciones</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(cot => {
            const config = estadoConfig[cot.estado];
            const paxCount = pasajerosCounts.get(cot.id);
            return (
              <Card key={cot.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => navigate(`/cotizador/${cot.id}`)}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm text-muted-foreground">{cot.id}</span>
                          <Badge variant={config.variant}>{config.label}</Badge>
                          {cot.isForeignSale && <Badge variant="outline" className="text-xs">Extranjero</Badge>}
                        </div>
                        <h3 className="font-semibold text-lg mt-1">{cot.clienteNombre}</h3>
                      </div>
                    </div>
                    <div className="flex items-center gap-6 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <CalendarDays className="h-4 w-4" />
                        <span>{cot.fechaCheckIn} → {cot.fechaCheckOut}</span>
                        <Badge variant="outline" className="ml-1">{cot.duracionNoches}N</Badge>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Users className="h-4 w-4" />
                        <span>{cot.pasajeros} pax</span>
                        {paxCount && (
                          <Badge variant={paxCount.completos === paxCount.total ? "default" : "secondary"} className="text-xs">
                            {paxCount.completos}/{paxCount.total}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <DollarSign className="h-4 w-4" />
                        <span className="font-semibold text-foreground">S/. {cot.totalCliente.toFixed(2)}</span>
                      </div>
                      <Button variant="ghost" size="sm" onClick={e => { e.stopPropagation(); navigate(`/cotizador/${cot.id}`); }}>
                        <Eye className="h-4 w-4 mr-1" />Ver
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
