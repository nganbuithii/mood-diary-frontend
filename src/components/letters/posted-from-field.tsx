import { PROVINCES, type Province } from "@/features/letters/constants/provinces";

interface PostedFromFieldProps {
  value: Province | null;
  onChange: (value: Province | null) => void;
  disabled?: boolean;
  isForSomeone?: boolean;
}

export function PostedFromField({ value, onChange, disabled, isForSomeone = false }: PostedFromFieldProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col">
        <label htmlFor="posted-from" className="text-sm font-semibold text-foreground">
          Where is it posted from?
        </label>
        <p id="posted-from-hint" className="text-xs text-muted-foreground">
          Optional. Where you are, or the place you call home. It goes on the postmark
          {isForSomeone && ", so they'll see it"}.
        </p>
      </div>
      <select
        id="posted-from"
        aria-describedby="posted-from-hint"
        value={value ?? ""}
        disabled={disabled}
        onChange={(event) => onChange(PROVINCES.find((province) => province === event.target.value) ?? null)}
        className="h-11 w-full max-w-xs rounded-lg border border-input bg-surface px-3 text-base text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-50 sm:text-sm"
      >
        <option value="">Just Mood Diary</option>
        {PROVINCES.map((province) => (
          <option key={province} value={province}>
            {province}
          </option>
        ))}
      </select>
    </div>
  );
}
