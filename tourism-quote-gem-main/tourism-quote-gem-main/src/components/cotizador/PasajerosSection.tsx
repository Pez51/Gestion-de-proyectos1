import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, Save, Loader2, Phone } from "lucide-react";
import { PasajeroCotizacion, TipoDocumentoPasajero } from "@/types/pasajero";
import { usePasajerosCotizacion } from "@/hooks/usePasajerosCotizacion";
import { useClientes } from "@/hooks/useClientes";
import { BirthDatePicker } from "@/components/reservas/BirthDatePicker";

interface PasajerosSectionProps { cotizacionId: string; totalPasajeros: number; clienteNombre: string; clienteId?: string; estado: string; }

export function PasajerosSection({ cotizacionId, totalPasajeros, clienteNombre, clienteId, estado }: PasajerosSectionProps) {
  const { pasajeros: pasajerosDB, isLoading, savePasajeros, isSaving } = usePasajerosCotizacion(cotizacionId);
  const { clientes } = useClientes();
  const [pasajeros, setPasajeros] = useState<PasajeroCotizacion[]>([]);
  const [dirty, setDirty] = useState(false);
  const clienteData = clientes.find(c => c.id === clienteId || c.nombre === clienteNombre);

  useEffect(() => {
    if (isLoading) return;
    if (pasajerosDB.length > 0) {
      const filled = [...pasajerosDB];
      for (let i = filled.length; i < totalPasajeros; i++) filled.push(createEmptySlot(i));
      setPasajeros(filled.slice(0, totalPasajeros));
    } else {
      setPasajeros(Array.from({ length: totalPasajeros }, (_, i) => i === 0 ? createClientSlot() : createEmptySlot(i)));
    }
  }, [pasajerosDB, isLoading, totalPasajeros, cotizacionId]);

  function createEmptySlot(index: number): PasajeroCotizacion { return { id: crypto.randomUUID(), cotizacion_id: cotizacionId, nombre_completo: "", tipo_documento: "DNI", nro_documento: "", fecha_nacimiento: null, edad: null, nacionalidad: "", nro_contacto: "", posicion: index + 1 }; }
  function createClientSlot(): PasajeroCotizacion { return { id: crypto.randomUUID(), cotizacion_id: cotizacionId, nombre_completo: clienteData?.nombre || clienteNombre, tipo_documento: (clienteData?.tipo_documento as TipoDocumentoPasajero) || "DNI", nro_documento: clienteData?.numero_documento || "", fecha_nacimiento: null, edad: null, nacionalidad: clienteData?.pais || "", nro_contacto: clienteData?.telefono || "", posicion: 1 }; }

  const updateField = (index: number, field: keyof PasajeroCotizacion, value: string | number | null) => { setPasajeros(prev => prev.map((p, i) => i === index ? { ...p, [field]: value } : p)); setDirty(true); };
  const handleBirthDateChange = (index: number, dateStr: string, edad: number) => { setPasajeros(prev => prev.map((p, i) => i === index ? { ...p, fecha_nacimiento: dateStr, edad } : p)); setDirty(true); };
  const handleSave = async () => { await savePasajeros(pasajeros); setDirty(false); };
  const completos = pasajeros.filter(p => p.nombre_completo.trim()).length;
  const todosCompletos = completos === totalPasajeros;

  if (estado !== "aceptada") return (<Card><CardHeader><CardTitle className="flex items-center gap-2 text-base"><Users className="h-5 w-5" />Lista de Pasajeros</CardTitle></CardHeader><CardContent><p className="text-muted-foreground text-sm text-center py-4">Se habilitará al aceptar la cotización</p></CardContent></Card>);

  return (
    <Card>
      <CardHeader><div className="flex items-center justify-between"><CardTitle className="flex items-center gap-2 text-base"><Users className="h-5 w-5" />Registro de Pasajeros</CardTitle><div className="flex items-center gap-2"><Badge variant={todosCompletos ? "default" : "secondary"}>{completos}/{totalPasajeros}{todosCompletos ? " ✅" : " ⚠️"}</Badge><Button size="sm" onClick={handleSave} disabled={!dirty || isSaving}>{isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Save className="h-4 w-4 mr-1" />}Guardar</Button></div></div></CardHeader>
      <CardContent>
        {isLoading ? <p className="text-muted-foreground text-sm text-center py-4">Cargando...</p> : (
          <div className="space-y-4">
            {pasajeros.map((p, i) => (
              <div key={p.id} className="border rounded-lg p-3 space-y-3">
                <div className="flex items-center gap-3"><Badge variant="outline" className="shrink-0">Pasajero {i + 1}</Badge>{i === 0 && <Badge variant="default" className="shrink-0 text-xs">Titular</Badge>}<Input value={p.nombre_completo} onChange={e => updateField(i, "nombre_completo", e.target.value)} placeholder="Nombre completo" className="flex-1" /></div>
                <div className="grid grid-cols-4 gap-3">
                  <div><Label className="text-xs text-muted-foreground">Tipo Doc.</Label><Select value={p.tipo_documento || "DNI"} onValueChange={val => updateField(i, "tipo_documento", val)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="DNI">DNI</SelectItem><SelectItem value="Pasaporte">Pasaporte</SelectItem><SelectItem value="C.E.">C.E.</SelectItem><SelectItem value="Otro">Otro</SelectItem></SelectContent></Select></div>
                  <div><Label className="text-xs text-muted-foreground">Nro. Documento</Label><Input value={p.nro_documento || ""} onChange={e => updateField(i, "nro_documento", e.target.value)} placeholder="12345678" /></div>
                  <div><Label className="text-xs text-muted-foreground">Fecha Nacimiento</Label><BirthDatePicker value={p.fecha_nacimiento || null} onChange={(dateStr, edad) => handleBirthDateChange(i, dateStr, edad)} /></div>
                  <div><Label className="text-xs text-muted-foreground">Edad</Label><Input type="number" min={0} max={120} value={p.edad ?? ""} onChange={e => updateField(i, "edad", e.target.value ? Number(e.target.value) : null)} placeholder="—" className="bg-muted/50" /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label className="text-xs text-muted-foreground">Nacionalidad</Label><Input value={p.nacionalidad || ""} onChange={e => updateField(i, "nacionalidad", e.target.value)} placeholder="Peruana" /></div>
                  <div><Label className="text-xs text-muted-foreground flex items-center gap-1"><Phone className="h-3 w-3" /> Nro. Contacto</Label><Input value={p.nro_contacto || ""} onChange={e => updateField(i, "nro_contacto", e.target.value)} placeholder="+51 999 123 456" /></div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
