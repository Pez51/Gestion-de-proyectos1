import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { CalendarDays, Edit2, Trash2, Search, Bus, UtensilsCrossed, User, Ticket, Mountain, Hotel, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { convertForDisplay, MonedaVisual } from "@/lib/currency";

export type TipoServicioDia = 'transporte' | 'alimentacion' | 'guia' | 'entradas' | 'excursiones' | 'hotel';

export interface ServicioSeleccionado {
  id: string;
  tarifarioId?: string;
  nombre: string;
  proveedor: string;
  precio: number;
  cantidad: number;
  margen?: number;
  totalCliente?: number;
  currencyOriginal?: 'USD' | 'PEN';
  appliedExchangeRate?: number;
}

export interface ServicioDia {
  tipo: TipoServicioDia;
  servicios: ServicioSeleccionado[];
  total: number;
}

export interface DiaItinerario {
  id: string;
  numero: number;
  fecha?: string;
  servicios: ServicioDia[];
  totalDia: number;
}

interface ItinerarioDiaProps {
  dia: DiaItinerario;
  onEdit: (diaId: string) => void;
  onDelete: (diaId: string) => void;
  onOpenServicioModal: (diaId: string, tipo: TipoServicioDia) => void;
  isExpanded?: boolean;
  currencySymbol?: string;
  monedaVisual?: MonedaVisual;
  exchangeRate?: number | null;
}

const tipoServicioConfig: Record<TipoServicioDia, { icon: React.ElementType; label: string; color: string }> = {
  transporte: { icon: Bus, label: "Transporte", color: "text-blue-500" },
  alimentacion: { icon: UtensilsCrossed, label: "Alimentación", color: "text-orange-500" },
  guia: { icon: User, label: "Guía", color: "text-purple-500" },
  entradas: { icon: Ticket, label: "Entradas", color: "text-green-500" },
  excursiones: { icon: Mountain, label: "Excursiones", color: "text-amber-600" },
  hotel: { icon: Hotel, label: "Hotel", color: "text-rose-500" },
};

export function ItinerarioDia({ dia, onEdit, onDelete, onOpenServicioModal, isExpanded: initialExpanded = true, currencySymbol = '$', monedaVisual = 'USD', exchangeRate = null }: ItinerarioDiaProps) {
  const [isExpanded, setIsExpanded] = useState(initialExpanded);
  const symbol = currencySymbol;
  const displayValue = (usdValue: number) => convertForDisplay(usdValue, monedaVisual, exchangeRate);

  return (
    <Card className="border-2 border-border/60 hover:border-primary/30 transition-colors">
      <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/30 transition-colors" onClick={() => setIsExpanded(!isExpanded)}>
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 text-primary">
            <CalendarDays className="h-5 w-5" />
          </div>
          <div>
            <h4 className="font-semibold text-lg">Día {dia.numero}</h4>
            {dia.fecha && <span className="text-sm text-muted-foreground">{dia.fecha}</span>}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Badge variant="secondary" className="text-base px-3 py-1">{symbol} {displayValue(dia.totalDia).toFixed(2)}</Badge>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); onEdit(dia.id); }} className="h-8 w-8"><Edit2 className="h-4 w-4" /></Button>
            <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); onDelete(dia.id); }} className="h-8 w-8 text-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
            {isExpanded ? <ChevronUp className="h-5 w-5 text-muted-foreground" /> : <ChevronDown className="h-5 w-5 text-muted-foreground" />}
          </div>
        </div>
      </div>
      {isExpanded && (
        <CardContent className="pt-0 pb-4 px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {dia.servicios.map((servicio) => {
              const config = tipoServicioConfig[servicio.tipo];
              const Icon = config.icon;
              const tieneServicios = servicio.servicios.length > 0;
              return (
                <div key={servicio.tipo} className={cn("flex items-center justify-between p-3 rounded-lg border transition-all cursor-pointer", tieneServicios ? "bg-muted/30 border-primary/20 hover:bg-muted/50" : "bg-background hover:bg-muted/30")} onClick={() => onOpenServicioModal(dia.id, servicio.tipo)}>
                  <div className="flex items-center gap-3">
                    <Icon className={cn("h-5 w-5", config.color)} />
                    <div>
                      <span className="font-medium">{config.label}</span>
                      {tieneServicios && <span className="text-xs text-muted-foreground ml-2">({servicio.servicios.length} {servicio.servicios.length === 1 ? 'servicio' : 'servicios'})</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={cn("font-medium", servicio.total > 0 ? "text-primary" : "text-muted-foreground")}>{symbol} {displayValue(servicio.total).toFixed(2)}</span>
                    <Button variant="ghost" size="sm" className="h-7 px-2"><Search className="h-4 w-4" /><span className="ml-1 text-xs">Ver detalle</span></Button>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      )}
    </Card>
  );
}
