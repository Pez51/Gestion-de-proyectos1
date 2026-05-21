import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Save, FileText } from "lucide-react";
import { useItinerario } from "@/hooks/useItinerario";
import { ItinerarioDia } from "./ItinerarioDia";

export function CotizacionForm() {
  const [pax, setPax] = useState(1);
  const [margen, setMargen] = useState(20); // Margen por defecto 20%
  
  const { itinerario, totales, agregarDia, agregarServicio, eliminarServicio } = useItinerario(pax, margen);

  const { register, handleSubmit } = useForm();

  const onSubmit = async (data: any) => {
    const cotizacionFinal = {
      ...data,
      pasajeros: pax,
      margenPorcentaje: margen,
      itinerario,
      ...totales,
      estado: 'borrador'
    };
    console.log("Guardando en Supabase...", cotizacionFinal);
    // Aquí en la Parte 3 conectaremos la mutación real hacia Supabase
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Cabecera de la Cotización */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="col-span-2">
          <CardHeader><CardTitle>Datos del Cliente</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Nombre del Cliente</Label>
              <Input {...register("clienteNombre")} placeholder="Ej. Juan Pérez" required />
            </div>
            <div className="space-y-2">
              <Label>Número de Pasajeros (PAX)</Label>
              <Input type="number" min="1" value={pax} onChange={(e) => setPax(Number(e.target.value))} />
            </div>
            <div className="space-y-2">
              <Label>Fecha Inicio</Label>
              <Input type="date" {...register("fechaCheckIn")} required />
            </div>
            <div className="space-y-2">
              <Label>Fecha Fin</Label>
              <Input type="date" {...register("fechaCheckOut")} required />
            </div>
          </CardContent>
        </Card>

        {/* Resumen Financiero Dinámico */}
        <Card className="bg-slate-50">
          <CardHeader><CardTitle>Resumen Financiero</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between text-sm">
              <span>Costo Proveedores:</span>
              <span className="font-medium">S/ {totales.costoProveedor.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm items-center">
              <span>Margen de Ganancia (%):</span>
              <Input type="number" className="w-20 h-8" value={margen} onChange={(e) => setMargen(Number(e.target.value))} />
            </div>
            <div className="flex justify-between text-sm">
              <span>Subtotal:</span>
              <span>S/ {totales.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>IGV (18%):</span>
              <span>S/ {totales.iva.toFixed(2)}</span>
            </div>
            <div className="border-t pt-2 mt-2 flex justify-between font-bold text-lg text-primary">
              <span>Total Cliente:</span>
              <span>S/ {totales.totalCliente.toFixed(2)}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Constructor de Itinerario */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Itinerario Detallado</CardTitle>
          <Button type="button" onClick={agregarDia} variant="outline" size="sm">
            <Plus className="w-4 h-4 mr-2" /> Agregar Día
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {itinerario.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              No hay días en el itinerario. Haz clic en "Agregar Día" para comenzar.
            </div>
          ) : (
            itinerario.map((dia) => (
              <ItinerarioDia 
                key={dia.id} 
                dia={dia} 
                onAddServicio={(tarifario, index) => agregarServicio(dia.id, tarifario, index)}
                onRemoveServicio={(catIndex, srvId) => eliminarServicio(dia.id, catIndex, srvId)}
              />
            ))
          )}
        </CardContent>
      </Card>

      {/* Botonera Flotante/Final */}
      <div className="flex justify-end gap-4">
        <Button variant="outline" type="button"><FileText className="w-4 h-4 mr-2" /> Vista Previa PDF</Button>
        <Button type="submit"><Save className="w-4 h-4 mr-2" /> Guardar Cotización</Button>
      </div>
    </form>
  );
}