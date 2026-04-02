import { useState } from "react";
import { differenceInYears } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface BirthDatePickerProps {
  value: string | null;
  onChange: (dateStr: string, edad: number) => void;
}

const MONTHS = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 120 }, (_, i) => currentYear - i);

const toLocalDate = (dateStr: string): Date => {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d);
};

const formatLocal = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const formatDisplay = (date: Date): string => {
  const d = String(date.getDate()).padStart(2, "0");
  const m = String(date.getMonth() + 1).padStart(2, "0");
  return `${d}/${m}/${date.getFullYear()}`;
};

export const BirthDatePicker = ({ value, onChange }: BirthDatePickerProps) => {
  const selectedDate = value ? toLocalDate(value) : undefined;
  const [calendarMonth, setCalendarMonth] = useState<Date>(selectedDate || new Date(currentYear - 30, 0, 1));

  const handleSelect = (date: Date | undefined) => {
    if (date) {
      const dateStr = formatLocal(date);
      const edad = differenceInYears(new Date(), date);
      onChange(dateStr, edad);
    }
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !value && "text-muted-foreground")}>
          <CalendarIcon className="mr-2 h-4 w-4" />
          {selectedDate ? formatDisplay(selectedDate) : "Seleccionar fecha"}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <div className="flex gap-2 p-3 pb-0">
          <Select value={String(calendarMonth.getMonth())} onValueChange={(v) => setCalendarMonth(new Date(calendarMonth.getFullYear(), parseInt(v), 1))}>
            <SelectTrigger className="w-[120px] h-8 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent className="max-h-[200px]">
              {MONTHS.map((m, i) => (<SelectItem key={i} value={String(i)} className="text-xs">{m}</SelectItem>))}
            </SelectContent>
          </Select>
          <Select value={String(calendarMonth.getFullYear())} onValueChange={(v) => setCalendarMonth(new Date(parseInt(v), calendarMonth.getMonth(), 1))}>
            <SelectTrigger className="w-[90px] h-8 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent className="max-h-[200px]">
              {YEARS.map((y) => (<SelectItem key={y} value={String(y)} className="text-xs">{y}</SelectItem>))}
            </SelectContent>
          </Select>
        </div>
        <Calendar mode="single" selected={selectedDate} onSelect={handleSelect} month={calendarMonth} onMonthChange={setCalendarMonth} disabled={(date) => date > new Date() || date < new Date("1900-01-01")} initialFocus className={cn("p-3 pointer-events-auto")} />
      </PopoverContent>
    </Popover>
  );
};
