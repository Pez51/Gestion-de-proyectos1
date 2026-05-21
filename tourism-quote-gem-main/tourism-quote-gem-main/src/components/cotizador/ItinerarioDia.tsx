import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { DiaItinerarioGuardado } from "@/types/cotizador";
// Importar tu ServicioSelectorModal que asumo ya tienes
import { ServicioSelectorModal } from "./ServicioSelectorModal"; 

interface ItinerarioDiaProps {
  dia: DiaItinerarioGuardado;
  onAddServicio: (tarifario: any, categoriaIndex: number) => void;
  onRemoveServicio: (categoriaIndex: number, servicioId: string) => void;
}

export function ItinerarioDia({ dia, onAddServicio, onRemoveServicio }: ItinerarioDiaProps) {
  return (
    <Card className="border-l-4 border-l-primary">
      <CardHeader className="py-3 bg-muted/20 flex flex-row items-center justify-between">
        <CardTitle className="text-md">Día {dia.numero}</CardTitle>
        <span className="font-bold text-sm">Total Día: S/ {dia.totalDia.toFixed(2)}</span>
      </CardHeader>
      <CardContent className="pt-4 space-y-4">
        
        {/* Aquí renderizamos los servicios ya agregados */}
        {dia.servicios.map((cat, index) => (
           <div key={index} className="space-y-2">
             <h4 className="font-semibold text-sm text-slate-600 capitalize">{cat.tipo}</h4>
             {cat.servicios.map(srv => (
               <div key={srv.id} className="flex justify-between items-center bg-slate-50 p-2 rounded-md border text-sm">
                 <div>
                   <p className="font-medium">{srv.nombre}</p>
                   <p className="text-xs text-muted-foreground">{srv.proveedor}</p>
                 </div>
                 <div className="flex items-center gap-4">
                   <span className="font-bold">S/ {srv.precio.toFixed(2)}</span>
                   <Button variant="ghost" size="icon" className="text-red-500 h-8 w-8" onClick={() => onRemoveServicio(index, srv.id)}>
                     <Trash2 className="w-4 h-4" />
                   </Button>
                 </div>
               </div>
             ))}
           </div>
        ))}

        {/* Botón para abrir el modal del Tarifario y seleccionar un servicio nuevo */}
        <ServicioSelectorModal onSelect={(tarifario) => {
            // Pasamos 0 como index temporal, en tu lógica real dependerá de la categoría
            onAddServicio(tarifario, 0); 
        }} />
      </CardContent>
    </Card>
  );
}