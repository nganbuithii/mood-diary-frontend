import { useEffect, useRef, useState } from "react";
import { Cake, CalendarDays, Flower2, Sprout, TreeDeciduous } from "lucide-react";

import { Chip } from "@/components/ui/chip";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { addMonthsClamped, earliestDeliveryDay, latestDeliveryDay } from "@/features/letters/utils/letter-dates";
import { formatDate, formatDateKey, tryParseDateKey } from "@/lib/date";
import { useToday } from "@/lib/hooks/use-today";

const PRESETS = [
  { label: "1 month", months: 1, icon: Sprout },
  { label: "6 months", months: 6, icon: Flower2 },
  { label: "1 year", months: 12, icon: Cake },
  { label: "5 years", months: 60, icon: TreeDeciduous },
] as const;

function matchesPreset(day: Date, today: Date) {
  const key = formatDateKey(day);
  return PRESETS.some((preset) => formatDateKey(addMonthsClamped(today, preset.months)) === key);
}

interface DeliveryDayPickerProps {
  value: Date;
  onChange: (day: Date) => void;
}

export function DeliveryDayPicker({ value, onChange }: DeliveryDayPickerProps) {
  const today = useToday();
  const earliest = earliestDeliveryDay(today);
  const latest = latestDeliveryDay(today);
  const selectedKey = formatDateKey(value);

  const [isCustom, setIsCustom] = useState(() => !matchesPreset(value, today));
  const dateInputRef = useRef<HTMLInputElement>(null);
  const shouldOpenPicker = useRef(false);

  useEffect(() => {
    if (!isCustom || !shouldOpenPicker.current) return;
    shouldOpenPicker.current = false;
    const input = dateInputRef.current;
    input?.focus();
    try {
      input?.showPicker();
    } catch {}
  }, [isCustom]);

  const pickCustom = () => {
    shouldOpenPicker.current = true;
    setIsCustom(true);
  };

  return (
    <>
      <div role="group" aria-label="When it arrives" className="grid grid-cols-2 gap-2 lg:grid-cols-3">
        {PRESETS.map((preset) => {
          const day = addMonthsClamped(today, preset.months);
          return (
            <Chip
              key={preset.label}
              shape="tile"
              selected={!isCustom && formatDateKey(day) === selectedKey}
              onClick={() => {
                setIsCustom(false);
                onChange(day);
              }}
            >
              <preset.icon aria-hidden className="size-5 text-primary-hover" />
              In {preset.label}
              <span className="text-[11px] font-normal text-muted-foreground">{formatDate(day, "shortDate")}</span>
            </Chip>
          );
        })}
        <Chip shape="tile" selected={isCustom} onClick={pickCustom} className="col-span-2 lg:col-span-1">
          <CalendarDays aria-hidden className="size-5 text-primary-hover" />
          A special day
          <span className="text-[11px] font-normal text-muted-foreground">
            {isCustom ? formatDate(value, "shortDate") : "Pick any date"}
          </span>
        </Chip>
      </div>

      {isCustom && (
        <Field className="gap-1.5 rounded-2xl bg-muted/40 px-4 py-3">
          <FieldLabel htmlFor="delivery-day">Which day?</FieldLabel>
          <Input
            ref={dateInputRef}
            id="delivery-day"
            type="date"
            value={selectedKey}
            min={formatDateKey(earliest)}
            max={formatDateKey(latest)}
            onChange={(event) => {
              const day = tryParseDateKey(event.target.value);
              if (day && day >= earliest && day <= latest) onChange(day);
            }}
            className="h-10 w-full rounded-full bg-surface px-4 sm:w-56"
          />
          <FieldDescription className="text-xs">
            A birthday, an anniversary, New Year… anytime from tomorrow up to 10 years ahead.
          </FieldDescription>
        </Field>
      )}

    </>
  );
}
