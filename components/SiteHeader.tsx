import Link from "next/link";
import { PaletteButton } from "@/components/PaletteButton";
import { ThemeToggle } from "@/components/ThemeToggle";

const navLink =
  "font-pixel text-sm text-muted-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [@media(hover:hover)]:hover:text-foreground";

interface HeaderProps {
  logo: string;
  /** Sections from the site document, in page order. */
  nav: { label: string; href: string }[];
}

export const SiteHeader = ({ logo, nav }: HeaderProps) => {
  const items = [{ href: "/whoami", label: "whoami" }, ...nav, { href: "/#contact", label: "contact" }];

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-2xl items-center justify-between gap-4 px-5">
        <Link
          href="/"
          aria-label="Home"
          className="font-pixel text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {logo}<span className="text-primary">.</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-5 sm:flex">
          {items.map((n) => (
            <Link key={n.href} href={n.href} className={navLink}>
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex gap-2">
          <ThemeToggle />
          <PaletteButton />
        </div>
      </div>
    </header>
  );
};
