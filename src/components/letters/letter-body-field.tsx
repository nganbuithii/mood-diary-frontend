"use client";

import { forwardRef, useImperativeHandle, useRef, useState, type ReactNode } from "react";
import { Sparkles } from "lucide-react";

import { SheetShadow } from "@/components/letters/sheet-shadow";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { MAX_LETTER_LENGTH } from "@/features/letters/types/letter.types";

const PROMPTS_FOR_ME = [
  "Right now, my days look like…",
  "Something I'm worried about is…",
  "I really hope that by now…",
  "A tiny thing that made me smile today:",
  "Please remember that…",
  "Dear me, I'm proud of you for…",
];

export const PROMPTS_FOR_SOMEONE = [
  "I've been meaning to tell you…",
  "Remember when we…",
  "Something I admire about you is…",
  "Thank you for…",
  "On the day you read this, I hope…",
];

interface LetterBodyFieldProps {
  value: string;
  disabled?: boolean;
  onChange: (value: string) => void;
  greeting?: ReactNode;
  signOff?: string;
  placeholder?: string;
  prompts?: string[];
}

export interface LetterBodyFieldHandle {
  focus: () => void;
}

const SHOW_COUNT_FROM = MAX_LETTER_LENGTH * 0.8;

export const LetterBodyField = forwardRef<LetterBodyFieldHandle, LetterBodyFieldProps>(function LetterBodyField(
  {
    value,
    disabled = false,
    onChange,
    greeting = "Dear future me,",
    signOff = "With love, me ♡",
    placeholder = "How are you, really? Today I…",
    prompts = PROMPTS_FOR_ME,
  },
  ref,
) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [nextPrompt, setNextPrompt] = useState(0);
  useImperativeHandle(ref, () => ({ focus: () => textareaRef.current?.focus() }), []);

  const isTooLong = value.length > MAX_LETTER_LENGTH;
  const showCount = value.length >= SHOW_COUNT_FROM;

  const insertPrompt = () => {
    const prompt = prompts[nextPrompt % prompts.length];
    setNextPrompt((index) => index + 1);
    const textarea = textareaRef.current;
    const start = textarea?.selectionStart ?? value.length;
    const end = textarea?.selectionEnd ?? value.length;
    const before = value.slice(0, start);
    const separator = before.length === 0 || before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n";
    const insert = `${separator}${prompt} `;
    onChange(before + insert + value.slice(end));
    requestAnimationFrame(() => {
      const caret = start + insert.length;
      textarea?.focus();
      textarea?.setSelectionRange(caret, caret);
    });
  };

  return (
    <div className="relative isolate mb-4">
      <SheetShadow />
      <Field
        data-invalid={isTooLong || undefined}
        className="letter-paper relative overflow-hidden rounded-[2px] px-6 py-8 sm:px-12 sm:py-10"
      >
        <div className="relative flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
          {typeof greeting === "string" ? (
            <FieldLabel htmlFor="letter-body" className="font-hand text-3xl leading-relaxed">
              {greeting}
            </FieldLabel>
          ) : (
            greeting
          )}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={disabled}
            onClick={insertPrompt}
            className="text-muted-foreground hover:text-primary-hover"
          >
            <Sparkles data-icon="inline-start" />
            Need a nudge?
          </Button>
        </div>
        <Textarea
          ref={textareaRef}
          id="letter-body"
          value={value}
          disabled={disabled}
          rows={12}
          aria-label={typeof greeting === "string" ? undefined : "Your letter"}
          aria-invalid={isTooLong || undefined}
          aria-describedby={showCount ? "letter-count" : undefined}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          className="relative field-sizing-content min-h-96 -mx-2 w-[calc(100%+1rem)] resize-none rounded-none border-0 bg-transparent px-2 py-0 font-hand text-xl leading-9 shadow-none focus-visible:ring-0 sm:text-2xl sm:leading-10 md:text-2xl dark:bg-transparent"
        />
        <div className="relative flex items-center justify-between gap-3">
          <span aria-hidden className="font-hand text-xl leading-8 text-muted-foreground sm:text-2xl">
            {signOff}
          </span>
          {showCount && (
            <FieldDescription
              id="letter-count"
              className={isTooLong ? "font-medium text-destructive" : "text-xs tabular-nums"}
            >
              {isTooLong && "Too long · "}
              {value.length.toLocaleString()} / {MAX_LETTER_LENGTH.toLocaleString()}
            </FieldDescription>
          )}
        </div>
      </Field>
    </div>
  );
});
