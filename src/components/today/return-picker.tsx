import { RETURN_CHOICES, returnDay, type ReturnChoice } from "@/features/diary/utils/page-return";
import { formatDate } from "@/lib/date";

const LABELS: Record<ReturnChoice, string> = {
  keep: "No need",
  month: "In a month",
  year: "In a year",
  hard: "On a hard day",
};

export function returnNote(choice: ReturnChoice, writtenOn: Date) {
  if (choice === "hard") return "On a day you mark Terrible or Blue, we'll ask if you want to read it.";
  const day = returnDay(choice, writtenOn);
  return day ? `It will be waiting for you here on ${formatDate(day, "longDate")}.` : "You can always find it in your diary.";
}

interface ReturnPickerProps {
  value: ReturnChoice;
  day: Date;
  disabled: boolean;
  onChange: (choice: ReturnChoice) => void;
}

export function ReturnPicker({ value, day, disabled, onChange }: ReturnPickerProps) {
  return (
    <fieldset disabled={disabled} className="min-w-0">
      <legend className="mb-3.5 font-semibold text-foreground">Want to read this page again later?</legend>
      <div className="flex flex-wrap gap-2">
        {RETURN_CHOICES.map((choice) => (
          <label
            key={choice}
            className="flex min-h-11 cursor-pointer items-center rounded-full border border-border bg-surface px-4 text-sm font-semibold text-foreground outline-offset-2 outline-primary has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-3 has-disabled:cursor-default"
          >
            <input
              type="radio"
              name="return"
              value={choice}
              checked={value === choice}
              onChange={() => onChange(choice)}
              className="sr-only"
            />
            {LABELS[choice]}
          </label>
        ))}
      </div>
      <p aria-live="polite" className="mt-3 text-sm text-muted-foreground">
        {returnNote(value, day)}
      </p>
    </fieldset>
  );
}
