import { useEffect, useRef, useState } from "react";

import { Chip } from "@/components/ui/chip";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { addMonthsClamped, earliestDeliveryDay, latestDeliveryDay } from "@/features/letters/utils/letter-dates";
import { formatDate, formatDateKey, tryParseDateKey } from "@/lib/date";
import { useToday } from "@/lib/hooks/use-today";

const PRESETS = [
  { label: "1 month", months: 1 },
  { label: "6 months", months: 6 },
  { label: "1 year", months: 12 },
  { label: "5 years", months: 60 },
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
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((preset) => {
          const day = addMonthsClamped(today, preset.months);
          return (
            <Chip
              key={preset.label}
              selected={!isCustom && formatDateKey(day) === selectedKey}
              onClick={() => {
                setIsCustom(false);
                onChange(day);
              }}
              className="h-10"
            >
              {preset.label}
            </Chip>
          );
        })}
        <Chip selected={isCustom} onClick={pickCustom} className="h-10">
          Pick a date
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

      <p aria-live="polite" className="text-sm font-medium text-foreground">
        {formatDate(value, "fullDate")}
      </p>
    </>
  );
}
