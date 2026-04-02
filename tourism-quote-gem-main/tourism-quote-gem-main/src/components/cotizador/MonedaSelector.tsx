import { useExchangeRate } from "@/context/ExchangeRateContext";
import { MonedaVisual } from "@/lib/currency";
import { cn } from "@/lib/utils";

interface MonedaSelectorProps {
  monedaVisual: MonedaVisual;
  onMonedaChange: (moneda: MonedaVisual) => void;
}

export function MonedaSelector({ monedaVisual, onMonedaChange }: MonedaSelectorProps) {
  const { rate } = useExchangeRate();
  return (
    <div className="flex items-center gap-2 px-3 py-2 bg-muted/50 rounded-lg border border-border">
      <span className="text-sm font-medium text-muted-foreground whitespace-nowrap">Visualizar:</span>
      <div className="flex bg-background rounded-md p-0.5 border border-border">
        <button type="button" onClick={() => onMonedaChange('USD')} className={cn("px-3 py-1 text-xs font-semibold rounded transition-all", monedaVisual === 'USD' ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>USD ($)</button>
        <button type="button" onClick={() => onMonedaChange('PEN')} className={cn("px-3 py-1 text-xs font-semibold rounded ml-0.5 transition-all", monedaVisual === 'PEN' ? "bg-accent text-accent-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>PEN (S/.)</button>
      </div>
      {monedaVisual === 'PEN' && rate && <span className="text-xs text-muted-foreground">TC {rate.toFixed(2)}</span>}
    </div>
  );
}
