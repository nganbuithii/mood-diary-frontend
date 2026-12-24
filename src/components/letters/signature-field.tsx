import { cn } from "cn";

const OPTIONS = [
  { isAnonymous: false, label: "Sign with my name", hint: "They'll know it's from you." },
  { isAnonymous: true, label: "Stay anonymous", hint: "They'll see “someone who's thinking of you”." },
] as const;

interface SignatureFieldProps {
  isAnonymous: boolean;
  onChange: (isAnonymous: boolean) => void;
  disabled?: boolean;
}

export function SignatureField({ isAnonymous, onChange, disabled }: SignatureFieldProps) {
  return (
    <fieldset disabled={disabled} className="flex flex-col gap-3">
      <legend className="mb-3 text-sm font-semibold text-foreground">How do you want to sign it?</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {OPTIONS.map((option) => (
          <label
            key={option.label}
            className={cn(
              "flex cursor-pointer items-start gap-2.5 rounded-lg border border-input bg-surface px-3 py-2.5 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring/50",
              option.isAnonymous === isAnonymous && "border-primary-hover ring-1 ring-primary-hover",
            )}
          >
            <input
              type="radio"
              name="signature"
              checked={option.isAnonymous === isAnonymous}
              onChange={() => onChange(option.isAnonymous)}
              className="mt-1 accent-primary-hover outline-none"
            />
            <span className="flex flex-col">
              <span className="text-sm font-medium text-foreground">{option.label}</span>
              <span className="text-xs text-muted-foreground">{option.hint}</span>
            </span>
          </label>
        ))}
      </div>
      {isAnonymous && (
        <p className="text-xs text-muted-foreground">
          Your name stays off the envelope, the letter and our emails. Your words or a postmark can still give you away.
          Mood Diary keeps a private record of who sent it, in case a letter is used to hurt someone.
        </p>
      )}
    </fieldset>
  );
}
