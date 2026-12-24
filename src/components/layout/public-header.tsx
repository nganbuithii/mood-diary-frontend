import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Logo } from "@/components/layout/logo";

export function PublicHeader() {
  return (
    <header>
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-4">
        <Link
          href="/"
          aria-label="Mood Diary home"
          className="group shrink-0 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <Logo />
        </Link>

        <Button variant="link" size="xl" className="px-1 text-muted-foreground" render={<Link href="/login">Log in</Link>} />
      </div>
    </header>
  );
}
