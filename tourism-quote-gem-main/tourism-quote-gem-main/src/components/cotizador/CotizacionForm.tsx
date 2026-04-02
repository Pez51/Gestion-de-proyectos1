import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Save, ArrowLeft, Plus, Loader2, Settings, CalendarDays } from "lucide-react";
import { Cotizacion, EstadoCotizacion, DiaItinerarioGuardado } from "@/types/cotizador";
import { useCotizaciones } from "@/hooks/useCotizaciones";
import { useTarifarios } from "@/hooks/useTarifarios";
import { useClientes, Cliente } from "@/hooks/useClientes";
import { ItinerarioDia, DiaItinerario, TipoServicioDia, ServicioSeleccionado, ServicioDia } from "./ItinerarioDia";
import { ServicioSelectorModal } from "./ServicioSelectorModal";
import { HotelSelectorModal } from "./HotelSelectorModal";
import { MonedaSelector } from "./MonedaSelector";
import { MargenesPorCategoria, cargarMargenes, MargenesConfigModal } from "./MargenesConfigModal";
import { PasajerosSection } from "./PasajerosSection";
import { DesgloseHabitaciones } from "./DesgloseHabitaciones";
import { MonedaVisual, convertForDisplay, getCurrencySymbol } from "@/lib/currency";
import { useExchangeRate } from "@/context/ExchangeRateContext";
import { toast } from "sonner";

const EMPTY_SERVICIOS: ServicioDia[] = [
  { tipo: "transporte", servicios: [], total: 0 },
  { tipo: "alimentacion", servicios: [], total: 0 },
  { tipo: "guia", servicios: [], total: 0 },
  { tipo: "entradas", servicios: [], total: 0 },
  { tipo: "excursiones", servicios: [], total: 0 },
  { tipo: "hotel", servicios: [], total: 0 },
];

function generateId() {
  const now = new Date();
  const year = now.getFullYear();
  const num = String(Math.floor(Math.random() * 999) + 1).padStart(3, "0");
  return `COT-${year}-${num}`;
}

export function CotizacionForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { cotizaciones, saveCotizacion, isSaving } = useCotizaciones();
  const { tarifarios } = useTarifarios();
  const { clientes } = useClientes();
  const { rate } = useExchangeRate();

  const isEditing = !!id && id !== "nueva";
  const existing = isEditing ? cotizaciones.find(c => c.id === id) : null;

  const [clienteId, setClienteId] = useState(existing?.clienteId || "");
  const [clienteNombre, setClienteNombre] = useState(existing?.clienteNombre || "");
  const [clienteEmail, setClienteEmail] = useState(existing?.clienteEmail || "");
  const [fechaCheckIn, setFechaCheckIn] = useState(existing?.fechaCheckIn || "");
  const [fechaCheckOut, setFechaCheckOut] = useState(existing?.fechaCheckOut || "");
  const [pasajeros, setPasajeros] = useState(existing?.pasajeros || 2);
  const [notas, setNotas] = useState(existing?.notas || "");
  const [isForeignSale, setIsForeignSale] = useState(existing?.isForeignSale || false);
  const [monedaVisual, setMonedaVisual] = useState<MonedaVisual>("USD");
  const [margenes, setMargenes] = useState<MargenesPorCategoria>(cargarMargenes);
  const [showMargenesModal, setShowMargenesModal] = useState(false);

  // Itinerario
  const [dias, setDias] = useState<DiaItinerario[]>(() => {
    if (existing?.itinerario && existing.itinerario.length > 0) {
      return existing.itinerario.map((d: DiaItinerarioGuardado) => ({
        id: d.id,
        numero: d.numero,
        fecha: d.fecha,
        servicios: d.servicios.map(s => ({
          tipo: s.tipo as TipoServicioDia,
          servicios: s.servicios.map(srv => ({ ...srv })),
          total: s.total,
        })),
        totalDia: d.totalDia,
      }));
    }
    return [];
  });

  // Modals
  const [servicioModal, setServicioModal] = useState<{ diaId: string; tipo: TipoServicioDia } | null>(null);
  const [hotelModal, setHotelModal] = useState<{ diaId: string } | null>(null);

  const duracionNoches = useMemo(() => {
    if (!fechaCheckIn || !fechaCheckOut) return 0;
    const diff = new Date(fechaCheckOut).getTime() - new Date(fechaCheckIn).getTime();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }, [fechaCheckIn, fechaCheckOut]);

  const handleClienteSelect = (id: string) => {
    const cliente = clientes.find(c => c.id === id);
    if (cliente) {
      setClienteId(cliente.id);
      setClienteNombre(cliente.nombre);
      setClienteEmail(cliente.email || "");
      const pais = cliente.pais?.toLowerCase() || "";
      setIsForeignSale(pais !== "perú" && pais !== "peru");
    }
  };

  const addDia = () => {
    const newDia: DiaItinerario = {
      id: crypto.randomUUID(),
      numero: dias.length + 1,
      fecha: fechaCheckIn ? (() => {
        const d = new Date(fechaCheckIn);
        d.setDate(d.getDate() + dias.length);
        return d.toISOString().split("T")[0];
      })() : undefined,
      servicios: EMPTY_SERVICIOS.map(s => ({ ...s, servicios: [] })),
      totalDia: 0,
    };
    setDias(prev => [...prev, newDia]);
  };

  const deleteDia = (diaId: string) => {
    setDias(prev => prev.filter(d => d.id !== diaId).map((d, i) => ({ ...d, numero: i + 1 })));
  };

  const openServicioModal = (diaId: string, tipo: TipoServicioDia) => {
    if (tipo === "hotel") {
      setHotelModal({ diaId });
    } else {
      setServicioModal({ diaId, tipo });
    }
  };

  const handleSaveServicios = (diaId: string, tipo: TipoServicioDia, servicios: ServicioSeleccionado[]) => {
    setDias(prev => prev.map(dia => {
      if (dia.id !== diaId) return dia;
      const newServicios = dia.servicios.map(s => {
        if (s.tipo !== tipo) return s;
        const total = servicios.reduce((sum, srv) => sum + (srv.totalCliente || srv.precio), 0);
        return { ...s, servicios, total };
      });
      const totalDia = newServicios.reduce((sum, s) => sum + s.total, 0);
      return { ...dia, servicios: newServicios, totalDia };
    }));
  };

  const totals = useMemo(() => {
    let costoProveedor = 0;
    let totalCliente = 0;
    dias.forEach(dia => {
      dia.servicios.forEach(servicio => {
        servicio.servicios.forEach(srv => {
          costoProveedor += srv.precio;
          totalCliente += srv.totalCliente || srv.precio;
        });
      });
    });
    const margenMonto = totalCliente - costoProveedor;
    const margenPct = costoProveedor > 0 ? (margenMonto / costoProveedor) * 100 : 0;
    return { costoProveedor, totalCliente, margenMonto, margenPct, iva: costoProveedor * 0.18 };
  }, [dias]);

  const handleSave = async () => {
    if (!clienteNombre || !fechaCheckIn || !fechaCheckOut) {
      toast.error("Completa los campos obligatorios");
      return;
    }
    const cotizacion: Partial<Cotizacion> = {
      id: existing?.id || generateId(),
      clienteId,
      clienteNombre,
      clienteEmail,
      fechaCheckIn,
      fechaCheckOut,
      duracionNoches,
      pasajeros,
      notas,
      servicios: [],
      itinerario: dias.map(d => ({
        id: d.id,
        numero: d.numero,
        fecha: d.fecha,
        servicios: d.servicios.map(s => ({
          tipo: s.tipo,
          servicios: s.servicios.map(srv => ({
            id: srv.id,
            tarifarioId: srv.tarifarioId,
            nombre: srv.nombre,
            proveedor: srv.proveedor,
            precio: srv.precio,
            cantidad: srv.cantidad,
            margen: srv.margen,
            totalCliente: srv.totalCliente,
            currencyOriginal: srv.currencyOriginal,
            appliedExchangeRate: srv.appliedExchangeRate,
          })),
          total: s.total,
        })),
        totalDia: d.totalDia,
      })),
      subtotal: totals.costoProveedor,
      iva: totals.iva,
      totalCostoProveedor: totals.costoProveedor + totals.iva,
      margenPorcentaje: totals.margenPct,
      margenMonto: totals.margenMonto,
      totalCliente: totals.totalCliente,
      estado: existing?.estado || "borrador",
      fechaCreacion: existing?.fechaCreacion || new Date().toISOString().split("T")[0],
      fechaActualizacion: new Date().toISOString().split("T")[0],
      historial: existing?.historial || [{ id: crypto.randomUUID(), fecha: new Date().toISOString().split("T")[0], accion: "creada", usuario: "Admin" }],
      comentarios: existing?.comentarios || [],
      isForeignSale,
      monedaCotizacion: monedaVisual,
      exchangeRateAplicado: rate || undefined,
    };
    await saveCotizacion(cotizacion);
    toast.success(isEditing ? "Cotización actualizada" : "Cotización creada");
    navigate(`/cotizador/${cotizacion.id}`);
  };

  const currencySymbol = getCurrencySymbol(monedaVisual);

  // Desglose data for hotel
  const allHotelServicios = useMemo(() => {
    const result: Array<{ nombre: string; totalCliente: number; cantidad: number }> = [];
    dias.forEach(dia => {
      const hotelDia = dia.servicios.find(s => s.tipo === "hotel");
      hotelDia?.servicios.forEach(srv => {
        result.push({ nombre: srv.nombre, totalCliente: srv.totalCliente || srv.precio, cantidad: srv.cantidad });
      });
    });
    return result;
  }, [dias]);

  const costoTourSinHoteles = useMemo(() => {
    let total = 0;
    dias.forEach(dia => {
      dia.servicios.forEach(s => {
        if (s.tipo !== "hotel") total += s.total;
      });
    });
    return total;
  }, [dias]);

  const clientePais = useMemo(() => {
    const c = clientes.find(cl => cl.id === clienteId);
    return c?.pais || "Perú";
  }, [clientes, clienteId]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate("/cotizador")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h2 className="text-2xl font-bold">{isEditing ? `Editar ${id}` : "Nueva Cotización"}</h2>
            {isEditing && existing && <Badge variant="secondary" className="mt-1">{existing.estado}</Badge>}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <MonedaSelector monedaVisual={monedaVisual} onMonedaChange={setMonedaVisual} />
          <Button variant="outline" size="sm" onClick={() => setShowMargenesModal(true)}>
            <Settings className="h-4 w-4 mr-1" />Márgenes
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
            Guardar
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Left column: Client + Dates */}
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Datos del Cliente</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label>Cliente</Label>
                <Select value={clienteId} onValueChange={handleClienteSelect}>
                  <SelectTrigger><SelectValue placeholder="Seleccionar cliente..." /></SelectTrigger>
                  <SelectContent>
                    {clientes.map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.nombre}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Nombre</Label>
                <Input value={clienteNombre} onChange={e => setClienteNombre(e.target.value)} />
              </div>
              <div>
                <Label>Email</Label>
                <Input type="email" value={clienteEmail} onChange={e => setClienteEmail(e.target.value)} />
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={isForeignSale} onCheckedChange={setIsForeignSale} />
                <Label>Venta extranjero (sin IGV)</Label>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><CalendarDays className="h-4 w-4" />Fechas y Pasajeros</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Check-in</Label>
                  <Input type="date" value={fechaCheckIn} onChange={e => setFechaCheckIn(e.target.value)} />
                </div>
                <div>
                  <Label>Check-out</Label>
                  <Input type="date" value={fechaCheckOut} onChange={e => setFechaCheckOut(e.target.value)} />
                </div>
              </div>
              {duracionNoches > 0 && <Badge variant="outline">{duracionNoches} noches</Badge>}
              <div>
                <Label>Pasajeros</Label>
                <Input type="number" min={1} value={pasajeros} onChange={e => setPasajeros(parseInt(e.target.value) || 1)} />
              </div>
              <div>
                <Label>Notas</Label>
                <Textarea value={notas} onChange={e => setNotas(e.target.value)} rows={3} placeholder="Notas adicionales..." />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Center column: Itinerary */}
        <div className="col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Itinerario</h3>
            <Button variant="outline" onClick={addDia}><Plus className="h-4 w-4 mr-1" />Agregar Día</Button>
          </div>

          {dias.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12 text-muted-foreground">
                <CalendarDays className="h-12 w-12 mx-auto mb-3 opacity-40" />
                <p>Agrega días al itinerario para comenzar</p>
                <Button variant="outline" className="mt-3" onClick={addDia}><Plus className="h-4 w-4 mr-1" />Agregar Día 1</Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {dias.map(dia => (
                <ItinerarioDia
                  key={dia.id}
                  dia={dia}
                  onEdit={() => {}}
                  onDelete={deleteDia}
                  onOpenServicioModal={openServicioModal}
                  currencySymbol={currencySymbol}
                  monedaVisual={monedaVisual}
                  exchangeRate={rate}
                />
              ))}
            </div>
          )}

          {/* Totals */}
          {dias.length > 0 && (
            <Card className="border-2 border-primary/30">
              <CardContent className="p-4">
                <div className="grid grid-cols-4 gap-4 text-center">
                  <div>
                    <div className="text-sm text-muted-foreground">Costo Proveedor</div>
                    <div className="text-lg font-semibold">{currencySymbol} {convertForDisplay(totals.costoProveedor, monedaVisual, rate).toFixed(2)}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Margen</div>
                    <div className="text-lg font-semibold text-green-600">{totals.margenPct.toFixed(1)}% ({currencySymbol} {convertForDisplay(totals.margenMonto, monedaVisual, rate).toFixed(2)})</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Total Cliente</div>
                    <div className="text-xl font-bold text-primary">{currencySymbol} {convertForDisplay(totals.totalCliente, monedaVisual, rate).toFixed(2)}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Por persona</div>
                    <div className="text-lg font-semibold">{currencySymbol} {(pasajeros > 0 ? convertForDisplay(totals.totalCliente / pasajeros, monedaVisual, rate) : 0).toFixed(2)}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Desglose habitaciones */}
          {allHotelServicios.length > 0 && (
            <DesgloseHabitaciones
              costoTourSinHoteles={costoTourSinHoteles}
              totalPasajeros={pasajeros}
              itinerario={allHotelServicios}
            />
          )}

          {/* Pasajeros section */}
          {isEditing && existing && (
            <PasajerosSection
              cotizacionId={existing.id}
              totalPasajeros={pasajeros}
              clienteNombre={clienteNombre}
              clienteId={clienteId}
              estado={existing.estado}
            />
          )}
        </div>
      </div>

      {/* Modals */}
      {servicioModal && (
        <ServicioSelectorModal
          isOpen={true}
          onClose={() => setServicioModal(null)}
          tipoServicio={servicioModal.tipo}
          serviciosSeleccionados={dias.find(d => d.id === servicioModal.diaId)?.servicios.find(s => s.tipo === servicioModal.tipo)?.servicios || []}
          onSave={servicios => handleSaveServicios(servicioModal.diaId, servicioModal.tipo, servicios)}
          pasajeros={pasajeros}
          margenCategoria={margenes[servicioModal.tipo]}
          tarifarios={tarifarios}
        />
      )}
      {hotelModal && (
        <HotelSelectorModal
          isOpen={true}
          onClose={() => setHotelModal(null)}
          serviciosSeleccionados={dias.find(d => d.id === hotelModal.diaId)?.servicios.find(s => s.tipo === "hotel")?.servicios || []}
          onSave={servicios => handleSaveServicios(hotelModal.diaId, "hotel", servicios)}
          pasajeros={pasajeros}
          margenCategoria={margenes.hotel}
          clientePais={clientePais}
          tarifarios={tarifarios}
        />
      )}
      <MargenesConfigModal
        isOpen={showMargenesModal}
        onClose={() => setShowMargenesModal(false)}
        margenes={margenes}
        onSave={setMargenes}
      />
    </div>
  );
}
