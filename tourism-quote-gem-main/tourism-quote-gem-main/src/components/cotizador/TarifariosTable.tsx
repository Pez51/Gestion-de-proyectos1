import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Search, Plus, Edit2, Trash2, Copy, Bus, UtensilsCrossed, User, Ticket, Mountain, Hotel } from "lucide-react";
import { Tarifario, CategoriaTarifario, TipoPrecio, Ciudad } from "@/types/cotizador";
import { useTarifarios } from "@/hooks/useTarifarios";
import { getPrecioDisplay, categoriaLabels, ciudadLabels, tipoPrecioLabels, tipoPrecioColors } from "@/lib/calcPrecio";
import { ConfigPrecioEditor } from "./ConfigPrecioEditor";
import { ProveedorCombobox } from "./ProveedorCombobox";

const categoriaConfig: Record<CategoriaTarifario, { icon: React.ElementType; color: string }> = {
  transporte: { icon: Bus, color: "text-blue-500" },
  alimentacion: { icon: UtensilsCrossed, color: "text-orange-500" },
  guia: { icon: User, color: "text-purple-500" },
  entradas: { icon: Ticket, color: "text-green-500" },
  excursiones: { icon: Mountain, color: "text-amber-600" },
  hotel: { icon: Hotel, color: "text-rose-500" },
};

function emptyTarifario(): Tarifario {
  return {
    id: crypto.randomUUID(), categoria: "transporte", nombre: "", descripcion: "",
    tipoPrecio: "por_paquete", configPrecio: { paquetes: {} }, ciudad: "cusco",
    proveedor: "", vigenciaDesde: new Date().toISOString().split("T")[0],
    vigenciaHasta: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    activo: true,
  };
}

export function TarifariosTable() {
  const { tarifarios, loading, createTarifario, updateTarifario, deleteTarifario, duplicateTarifario } = useTarifarios();
  const [search, setSearch] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState<string>("todos");
  const [filtroCiudad, setFiltroCiudad] = useState<string>("todos");
  const [editModal, setEditModal] = useState<Tarifario | null>(null);
  const [isNew, setIsNew] = useState(false);

  const filtered = useMemo(() => {
    return tarifarios.filter(t => {
      const matchSearch = t.nombre.toLowerCase().includes(search.toLowerCase()) || t.proveedor.toLowerCase().includes(search.toLowerCase());
      const matchCat = filtroCategoria === "todos" || t.categoria === filtroCategoria;
      const matchCiudad = filtroCiudad === "todos" || t.ciudad === filtroCiudad;
      return matchSearch && matchCat && matchCiudad;
    });
  }, [tarifarios, search, filtroCategoria, filtroCiudad]);

  const openNew = () => { setEditModal(emptyTarifario()); setIsNew(true); };
  const openEdit = (t: Tarifario) => { setEditModal({ ...t }); setIsNew(false); };
  const closeModal = () => { setEditModal(null); setIsNew(false); };

  const handleSave = async () => {
    if (!editModal) return;
    const ok = isNew ? await createTarifario(editModal) : await updateTarifario(editModal);
    if (ok) closeModal();
  };

  if (loading) return <div className="text-center py-12 text-muted-foreground">Cargando tarifarios...</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Buscar por nombre o proveedor..." value={search} onChange={e => setSearch(e.target.value)} className="pl-10" />
          </div>
          <Select value={filtroCategoria} onValueChange={setFiltroCategoria}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todas</SelectItem>
              {Object.entries(categoriaLabels).map(([k, v]) => (
                <SelectItem key={k} value={k}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filtroCiudad} onValueChange={setFiltroCiudad}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todas</SelectItem>
              {Object.entries(ciudadLabels).map(([k, v]) => (
                <SelectItem key={k} value={k}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button onClick={openNew}><Plus className="h-4 w-4 mr-2" />Nuevo Tarifario</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10"></TableHead>
                <TableHead>Nombre</TableHead>
                <TableHead>Proveedor</TableHead>
                <TableHead>Ciudad</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Precio</TableHead>
                <TableHead>Vigencia</TableHead>
                <TableHead className="w-10"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow><TableCell colSpan={8} className="text-center py-8 text-muted-foreground">Sin tarifarios</TableCell></TableRow>
              ) : filtered.map(t => {
                const { icon: Icon, color: iconColor } = categoriaConfig[t.categoria];
                const { precio, unidad } = getPrecioDisplay(t);
                return (
                  <TableRow key={t.id} className="cursor-pointer hover:bg-muted/50" onClick={() => openEdit(t)}>
                    <TableCell><Icon className={`h-4 w-4 ${iconColor}`} /></TableCell>
                    <TableCell>
                      <div className="font-medium">{t.nombre}</div>
                      {t.descripcion && <div className="text-xs text-muted-foreground truncate max-w-[200px]">{t.descripcion}</div>}
                    </TableCell>
                    <TableCell className="text-sm">{t.proveedor}</TableCell>
                    <TableCell><Badge variant="outline">{ciudadLabels[t.ciudad] || t.ciudad}</Badge></TableCell>
                    <TableCell><Badge className={tipoPrecioColors[t.tipoPrecio]}>{tipoPrecioLabels[t.tipoPrecio]}</Badge></TableCell>
                    <TableCell className="font-medium">{precio}<span className="text-xs text-muted-foreground">{unidad}</span></TableCell>
                    <TableCell className="text-xs text-muted-foreground">{t.vigenciaDesde}<br/>{t.vigenciaHasta}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={e => { e.stopPropagation(); duplicateTarifario(t); }}><Copy className="h-3 w-3" /></Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={e => { e.stopPropagation(); deleteTarifario(t.id); }}><Trash2 className="h-3 w-3" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Edit/Create Modal */}
      {editModal && (
        <Dialog open={true} onOpenChange={closeModal}>
          <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{isNew ? "Nuevo Tarifario" : "Editar Tarifario"}</DialogTitle></DialogHeader>
            <div className="space-y-4 py-2">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Categoría</Label>
                  <Select value={editModal.categoria} onValueChange={v => setEditModal({ ...editModal, categoria: v as CategoriaTarifario })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(categoriaLabels).map(([k, v]) => (
                        <SelectItem key={k} value={k}>{v}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Ciudad</Label>
                  <Select value={editModal.ciudad} onValueChange={v => setEditModal({ ...editModal, ciudad: v as Ciudad })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(ciudadLabels).map(([k, v]) => (
                        <SelectItem key={k} value={k}>{v}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label>Nombre</Label>
                <Input value={editModal.nombre} onChange={e => setEditModal({ ...editModal, nombre: e.target.value })} placeholder="Nombre del servicio" />
              </div>
              <div>
                <Label>Descripción</Label>
                <Textarea value={editModal.descripcion} onChange={e => setEditModal({ ...editModal, descripcion: e.target.value })} rows={2} />
              </div>
              <div>
                <Label>Proveedor</Label>
                <ProveedorCombobox value={editModal.proveedor} onChange={v => setEditModal({ ...editModal, proveedor: v })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><Label>Desde</Label><Input type="date" value={editModal.vigenciaDesde} onChange={e => setEditModal({ ...editModal, vigenciaDesde: e.target.value })} /></div>
                <div><Label>Hasta</Label><Input type="date" value={editModal.vigenciaHasta} onChange={e => setEditModal({ ...editModal, vigenciaHasta: e.target.value })} /></div>
              </div>
              <ConfigPrecioEditor
                tipoPrecio={editModal.tipoPrecio}
                configPrecio={editModal.configPrecio}
                onTipoPrecioChange={v => setEditModal({ ...editModal, tipoPrecio: v })}
                onConfigPrecioChange={v => setEditModal({ ...editModal, configPrecio: v })}
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={closeModal}>Cancelar</Button>
              <Button onClick={handleSave}>{isNew ? "Crear" : "Guardar"}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
