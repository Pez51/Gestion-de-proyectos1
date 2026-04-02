import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Edit2, Send, CheckCircle, XCircle, CalendarDays, Users, DollarSign, FileText, Clock } from "lucide-react";
import { useCotizaciones } from "@/hooks/useCotizaciones";
import { PasajerosSection } from "./PasajerosSection";
import { EstadoCotizacion, DiaItinerarioGuardado } from "@/types/cotizador";

const estadoConfig: Record<EstadoCotizacion, { label: string; variant: "default" | "secondary" | "destructive" | "outline"; color: string }> = {
  borrador: { label: "Borrador", variant: "secondary", color: "text-muted-foreground" },
  enviada: { label: "Enviada", variant: "outline", color: "text-blue-600" },
  aceptada: { label: "Aceptada", variant: "default", color: "text-green-600" },
  rechazada: { label: "Rechazada", variant: "destructive", color: "text-destructive" },
};

export function CotizacionDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { cotizaciones, isLoading, updateEstado } = useCotizaciones();

  if (isLoading) return <div className="text-center py-12 text-muted-foreground">Cargando...</div>;

  const cot = cotizaciones.find(c => c.id === id);
  if (!cot) return (
    <div className="text-center py-12">
      <FileText className="h-12 w-12 mx-auto mb-3 text-muted-foreground opacity-40" />
      <p className="text-muted-foreground">Cotización no encontrada</p>
      <Button variant="outline" className="mt-3" onClick={() => navigate("/cotizador")}>Volver</Button>
    </div>
  );

  const config = estadoConfig[cot.estado];
  const itinerario = (cot.itinerario || []) as DiaItinerarioGuardado[];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate("/cotizador")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold">{cot.id}</h2>
              <Badge variant={config.variant}>{config.label}</Badge>
            </div>
            <p className="text-muted-foreground">{cot.clienteNombre}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {cot.estado === "borrador" && (
            <Button variant="outline" onClick={() => updateEstado({ id: cot.id, estado: "enviada" })}>
              <Send className="h-4 w-4 mr-1" />Enviar
            </Button>
          )}
          {cot.estado === "enviada" && (
            <>
              <Button variant="default" onClick={() => updateEstado({ id: cot.id, estado: "aceptada" })}>
                <CheckCircle className="h-4 w-4 mr-1" />Aceptar
              </Button>
              <Button variant="destructive" onClick={() => updateEstado({ id: cot.id, estado: "rechazada" })}>
                <XCircle className="h-4 w-4 mr-1" />Rechazar
              </Button>
            </>
          )}
          <Button onClick={() => navigate(`/cotizador/${cot.id}/editar`)}>
            <Edit2 className="h-4 w-4 mr-1" />Editar
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Info cards */}
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Información General</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground flex items-center gap-1"><Users className="h-4 w-4" />Cliente</span>
                <span className="font-medium">{cot.clienteNombre}</span>
              </div>
              {cot.clienteEmail && (
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Email</span>
                  <span>{cot.clienteEmail}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground flex items-center gap-1"><CalendarDays className="h-4 w-4" />Fechas</span>
                <span>{cot.fechaCheckIn} → {cot.fechaCheckOut}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Duración</span>
                <Badge variant="outline">{cot.duracionNoches} noches</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground flex items-center gap-1"><Users className="h-4 w-4" />Pasajeros</span>
                <span>{cot.pasajeros}</span>
              </div>
              {cot.isForeignSale && <Badge variant="outline">Venta Extranjero</Badge>}
              {cot.notas && (
                <div className="pt-2 border-t">
                  <p className="text-xs text-muted-foreground mb-1">Notas:</p>
                  <p className="text-sm">{cot.notas}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-primary/30">
            <CardHeader><CardTitle className="text-base flex items-center gap-2"><DollarSign className="h-4 w-4" />Resumen Financiero</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Costo Proveedor</span><span>S/. {cot.subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">IGV (18%)</span><span>S/. {cot.iva.toFixed(2)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Total Costo</span><span>S/. {cot.totalCostoProveedor.toFixed(2)}</span></div>
              <div className="flex justify-between text-green-600"><span>Margen ({cot.margenPorcentaje.toFixed(1)}%)</span><span>S/. {cot.margenMonto.toFixed(2)}</span></div>
              <div className="border-t pt-2 flex justify-between text-lg font-bold">
                <span>Total Cliente</span>
                <span className="text-primary">S/. {cot.totalCliente.toFixed(2)}</span>
              </div>
              {cot.pasajeros > 0 && (
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Por persona</span>
                  <span>S/. {(cot.totalCliente / cot.pasajeros).toFixed(2)}</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Itinerary + Passengers */}
        <div className="col-span-2 space-y-4">
          {itinerario.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-base">Itinerario ({itinerario.length} días)</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {itinerario.map(dia => (
                  <div key={dia.id} className="border rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">Día {dia.numero}</Badge>
                        {dia.fecha && <span className="text-sm text-muted-foreground">{dia.fecha}</span>}
                      </div>
                      <span className="font-semibold">S/. {dia.totalDia.toFixed(2)}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {dia.servicios.filter(s => s.servicios.length > 0).map(s => (
                        <div key={s.tipo} className="text-sm p-2 bg-muted/30 rounded">
                          <span className="font-medium capitalize">{s.tipo}</span>
                          <span className="text-muted-foreground ml-2">({s.servicios.length})</span>
                          <span className="float-right">S/. {s.total.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Historial */}
          {cot.historial.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-base flex items-center gap-2"><Clock className="h-4 w-4" />Historial</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {cot.historial.map(h => (
                    <div key={h.id} className="flex items-center gap-3 text-sm">
                      <span className="text-muted-foreground w-24">{h.fecha}</span>
                      <Badge variant="outline" className="capitalize">{h.accion}</Badge>
                      <span className="text-muted-foreground">{h.usuario}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <PasajerosSection
            cotizacionId={cot.id}
            totalPasajeros={cot.pasajeros}
            clienteNombre={cot.clienteNombre}
            clienteId={cot.clienteId}
            estado={cot.estado}
          />
        </div>
      </div>
    </div>
  );
}
