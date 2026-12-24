import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const chipVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border px-3 py-1 text-sm transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring/60 disabled:pointer-events-none disabled:opacity-50 aria-pressed:border-primary/70 aria-pressed:bg-primary/15 aria-pressed:font-medium aria-pressed:text-foreground aria-pressed:shadow-sm",
  {
    variants: {
      variant: {
        default: "border-border bg-surface text-muted-foreground hover:text-foreground",
        dashed: "border-dashed border-primary/50 bg-primary/5 text-foreground hover:border-primary hover:bg-primary/15",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

interface ChipProps extends React.ComponentProps<"button">, VariantProps<typeof chipVariants> {
  selected?: boolean;
}

function Chip({ className, variant, selected, type = "button", ...props }: ChipProps) {
  return (
    <button
      type={type}
      data-slot="chip"
      aria-pressed={selected}
      className={cn(chipVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Chip, chipVariants };
