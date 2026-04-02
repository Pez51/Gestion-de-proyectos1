import { useState, useEffect, useMemo } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Bus, Utensils, User, Ticket, Mountain, Hotel, TrendingUp } from "lucide-react";
import { TipoServicioDia } from "./ItinerarioDia";

const STORAGE_KEY = "cotizador_margenes_categoria";

export interface MargenesPorCategoria { transporte: number; alimentacion: number; guia: number; entradas: number; excursiones: number; hotel: number; }

export const DEFAULT_MARGENES: MargenesPorCategoria = { transporte: 35, alimentacion: 30, guia: 40, entradas: 25, excursiones: 45, hotel: 38 };

const CATEGORIA_CONFIG: Record<TipoServicioDia, { icon: React.ElementType; label: string; color: string }> = {
  transporte: { icon: Bus, label: "Transporte", color: "text-blue-500" },
  alimentacion: { icon: Utensils, label: "Alimentación", color: "text-orange-500" },
  guia: { icon: User, label: "Guía", color: "text-purple-500" },
  entradas: { icon: Ticket, label: "Entradas", color: "text-amber-500" },
  excursiones: { icon: Mountain, label: "Excursiones", color: "text-emerald-500" },
  hotel: { icon: Hotel, label: "Hotel", color: "text-rose-500" },
};

export const cargarMargenes = (): MargenesPorCategoria => { try { const s = localStorage.getItem(STORAGE_KEY); if (s) return JSON.parse(s); } catch {} return DEFAULT_MARGENES; };
export const guardarMargenes = (m: MargenesPorCategoria) => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(m)); } catch {} };
export const calcularPromedioMargenes = (m: MargenesPorCategoria): number => { const v = Object.values(m); return v.reduce((s, val) => s + val, 0) / v.length; };

interface MargenesConfigModalProps { isOpen: boolean; onClose: () => void; margenes: MargenesPorCategoria; onSave: (m: MargenesPorCategoria) => void; }

export function MargenesConfigModal({ isOpen, onClose, margenes, onSave }: MargenesConfigModalProps) {
  const [localMargenes, setLocalMargenes] = useState<MargenesPorCategoria>(margenes);
  useEffect(() => { setLocalMargenes(margenes); }, [margenes]);
  const promedio = useMemo(() => calcularPromedioMargenes(localMargenes), [localMargenes]);
  const handleChange = (cat: TipoServicioDia, value: string) => { setLocalMargenes(prev => ({ ...prev, [cat]: Math.min(100, Math.max(0, parseInt(value) || 0)) })); };
  const handleSave = () => { guardarMargenes(localMargenes); onSave(localMargenes); onClose(); };
  const isPromedioBueno = promedio >= 35;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader><DialogTitle>⚙️ Configurar Márgenes</DialogTitle></DialogHeader>
        <div className="space-y-4 py-4">
          {(Object.keys(CATEGORIA_CONFIG) as TipoServicioDia[]).map(cat => { const config = CATEGORIA_CONFIG[cat]; const Icon = config.icon; return (
            <div key={cat} className="flex items-center gap-3"><Icon className={`h-5 w-5 ${config.color}`} /><Label className="w-28 font-medium">{config.label}</Label><div className="flex items-center gap-2 flex-1"><Input type="number" min={0} max={100} value={localMargenes[cat]} onChange={e => handleChange(cat, e.target.value)} className="w-20 text-center" /><span className="text-muted-foreground">%</span></div></div>
          ); })}
          <div className="pt-4 border-t">
            <div className={`flex items-center justify-between p-3 rounded-lg ${isPromedioBueno ? "bg-green-100 dark:bg-green-900/30" : "bg-red-100 dark:bg-red-900/30"}`}>
              <div className="flex items-center gap-2"><TrendingUp className={`h-5 w-5 ${isPromedioBueno ? "text-green-600" : "text-red-600"}`} /><span className="font-medium">📊 Promedio:</span></div>
              <span className={`text-xl font-bold ${isPromedioBueno ? "text-green-600" : "text-red-600"}`}>{promedio.toFixed(1)}%</span>
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-2"><Button variant="outline" onClick={onClose}>Cancelar</Button><Button onClick={handleSave}>Guardar</Button></div>
      </DialogContent>
    </Dialog>
  );
}
