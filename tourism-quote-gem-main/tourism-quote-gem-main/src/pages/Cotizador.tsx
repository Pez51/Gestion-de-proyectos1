import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, LayoutList } from "lucide-react";
import { PageLayout } from "@/components/shared/PageLayout";
import { CotizacionesList } from "@/components/cotizador/CotizacionesList";
import { TarifariosTable } from "@/components/cotizador/TarifariosTable";

export default function Cotizador() {
  return (
    <PageLayout title="Cotizador" subtitle="Gestiona tus cotizaciones y tarifarios">
      <Tabs defaultValue="cotizaciones" className="space-y-4">
        <TabsList>
          <TabsTrigger value="cotizaciones" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />Cotizaciones
          </TabsTrigger>
          <TabsTrigger value="tarifarios" className="flex items-center gap-2">
            <LayoutList className="h-4 w-4" />Tarifarios
          </TabsTrigger>
        </TabsList>
        <TabsContent value="cotizaciones">
          <CotizacionesList />
        </TabsContent>
        <TabsContent value="tarifarios">
          <TarifariosTable />
        </TabsContent>
      </Tabs>
    </PageLayout>
  );
}
