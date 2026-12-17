import { useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { CalendarDays } from "lucide-react";
import { DayPicker } from "react-day-picker";
import { fr } from "react-day-picker/locale";
import { Button } from "./button";
import "react-day-picker/style.css";
import "./date-picker.css";
export function DatePicker({
  id,
  value,
  min,
  onChange,
}: {
  id: string;
  value: string;
  min: string;
  onChange: (date: string) => void;
}) {
  const [open, toggle] = useState(false);
  const date = new Date(value + "T12:00:00");
  return (
    <Popover.Root open={open} onOpenChange={toggle}>
      <Popover.Trigger asChild>
        <Button type="button" id={id} variant="outline" data-picker="date">
          <CalendarDays />
          {date.toLocaleDateString("fr-FR", { dateStyle: "long" })}
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          data-slot="calendar"
          sideOffset={5}
          collisionPadding={8}
          align="start"
        >
          <DayPicker
            mode="single"
            locale={fr}
            selected={date}
            defaultMonth={date}
            disabled={{ before: new Date(min + "T00:00:00") }}
            autoFocus
            onSelect={(d) => {
              if (d) {
                onChange(d.toLocaleDateString("sv-SE"));
                toggle(false);
              }
            }}
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
