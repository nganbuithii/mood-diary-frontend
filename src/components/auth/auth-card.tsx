import type { ReactNode } from "react";
import { cn } from "cn";

import { Card, CardDescription, CardTitle } from "@/components/ui/card";

const PANEL_CLASS = "mx-auto w-full max-w-sm gap-0 rounded-2xl px-6 py-8 sm:px-8";

interface AuthCardProps {
  title: ReactNode;
  className?: string;
  description: ReactNode;
  children: ReactNode;
}

export function AuthCard({ title, description, className, children }: AuthCardProps) {
  return (
    <Card className={cn(PANEL_CLASS, className)}>
      <div className="mb-6 flex flex-col gap-1 text-center">
        <CardTitle className="font-heading text-3xl font-semibold">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </div>
      {children}
    </Card>
  );
}

interface AuthResultPanelProps {
  icon?: ReactNode;
  title: ReactNode;
  description: ReactNode;
  children: ReactNode;
}

export function AuthResultPanel({ icon, title, description, children }: AuthResultPanelProps) {
  return (
    <Card className={PANEL_CLASS}>
      <div className="flex flex-col items-center gap-4 text-center">
        {icon && (
          <span aria-hidden className="flex size-12 items-center justify-center rounded-full bg-primary/20 text-primary-hover [&_svg]:size-5">
            {icon}
          </span>
        )}
        <CardTitle className="font-heading text-3xl font-semibold">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
        {children}
      </div>
    </Card>
  );
}
