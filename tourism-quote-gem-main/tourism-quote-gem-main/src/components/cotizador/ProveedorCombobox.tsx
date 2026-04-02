import * as React from "react";
import { Check, ChevronsUpDown, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useProviders } from "@/hooks/useProviders";

interface Props { value: string; onChange: (nombre: string) => void; }

export const ProveedorCombobox: React.FC<Props> = ({ value, onChange }) => {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const { providers, isLoading, createProvider } = useProviders();
  const filtered = providers.filter(p => p.nombre.toLowerCase().includes(search.toLowerCase()));
  const existeNombre = providers.some(p => p.nombre.toLowerCase() === search.toLowerCase());

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" role="combobox" aria-expanded={open} className="w-full justify-between font-normal">
          {value || "Seleccionar proveedor..."}<ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[320px] p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput placeholder="Buscar proveedor..." value={search} onValueChange={setSearch} />
          <CommandList>
            <CommandEmpty>{isLoading ? "Cargando..." : "Sin resultados"}</CommandEmpty>
            <CommandGroup heading="Proveedores">
              {filtered.map(p => (
                <CommandItem key={p.id} value={p.nombre} onSelect={() => { onChange(p.nombre); setOpen(false); }}>
                  <Check className={cn("mr-2 h-4 w-4", value === p.nombre ? "opacity-100" : "opacity-0")} />{p.nombre}
                </CommandItem>
              ))}
            </CommandGroup>
            {search && !existeNombre && (
              <CommandGroup>
                <CommandItem value={`create-${search}`} onSelect={async () => { const result = await createProvider.mutateAsync({ nombre: search.trim() }); onChange(result.nombre); setOpen(false); }} className="text-emerald-600">
                  <Plus className="mr-2 h-4 w-4" />Crear &quot;{search}&quot;
                </CommandItem>
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};
