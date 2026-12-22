import type { Metadata } from "next";
import type { ReactNode } from "react";

import { PublicHeader } from "@/components/layout/public-header";
import { ServerWakeUpGate } from "@/components/layout/server-wake-up-gate";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function SharedLetterLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col">
      <PublicHeader />
      <div className="flex flex-1 flex-col">
        <ServerWakeUpGate>{children}</ServerWakeUpGate>
      </div>
    </div>
  );
}
