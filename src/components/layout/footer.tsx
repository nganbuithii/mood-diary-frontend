import Link from "next/link";

const LINKS = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

export function Footer() {
  return (
    <footer className="border-t border-border px-5 py-6 text-sm text-muted-foreground">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 sm:flex-row">
        <span>
          Mood Diary · No followers, no likes. Only you can read your pages.
        </span>
        <nav aria-label="Legal" className="flex gap-4">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="rounded-sm hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
