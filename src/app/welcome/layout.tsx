import { AuthGate } from "@/components/auth/auth-gate";
import { ServerWakeUpGate } from "@/components/layout/server-wake-up-gate";

export default function WelcomeLayout({ children }: LayoutProps<"/welcome">) {
  return (
    <ServerWakeUpGate>
      <AuthGate>{children}</AuthGate>
    </ServerWakeUpGate>
  );
}
