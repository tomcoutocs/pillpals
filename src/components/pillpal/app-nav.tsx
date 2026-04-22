"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Home, LineChart, LogOut, Pill } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

const links = [
  { href: "/", label: "Home", icon: Home },
  { href: "/medications", label: "Meds", icon: Pill },
  { href: "/progress", label: "Progress", icon: LineChart },
];

export function AppNav() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <header className="sticky top-0 z-40 border-b border-transparent bg-surface/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="group flex items-center gap-2">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-b from-primary to-primary/70 text-sm font-black text-primary-foreground shadow-[0_16px_50px_-28px_rgba(120,90,20,0.75)]">
            PP
          </span>
          <div className="leading-tight">
            <p className="text-sm font-bold tracking-tight text-foreground">
              PillPal
            </p>
            <p className="text-[0.65rem] font-medium text-muted-foreground">
              Playful adherence
            </p>
          </div>
        </Link>

        <nav className="flex items-center gap-1 rounded-full bg-muted/50 p-1">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
                  active
                    ? "bg-card text-foreground shadow-[0_10px_40px_-28px_rgba(24,20,10,0.45)]"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="size-3.5" aria-hidden />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            );
          })}
        </nav>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="rounded-full"
          onClick={async () => {
            const supabase = createClient();
            await supabase.auth.signOut();
            router.push("/login");
            router.refresh();
          }}
        >
          <LogOut className="size-4" aria-hidden />
          <span className="hidden sm:inline">Sign out</span>
        </Button>
      </div>
    </header>
  );
}
