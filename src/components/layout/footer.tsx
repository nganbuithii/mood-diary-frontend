import Link from "next/link";

const LINKS = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

export function Footer() {
  return (
    <footer className="border-t border-border px-4 py-6 text-sm text-muted-foreground">
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center justify-between gap-3 sm:flex-row">
        <span>
          © {new Date().getFullYear()} Mood Diary · Made with <span aria-hidden>♡</span> for your feelings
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
