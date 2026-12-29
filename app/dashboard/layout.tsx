import { UserButton } from "@clerk/nextjs";
import { Link2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { Toaster } from "@/components/ui/toast";

export const metadata: Metadata = {
  title: "Dashboard — linkshort",
};

export default function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/70">
        <nav
          aria-label="Main navigation"
          className="mx-auto flex h-18 max-w-5xl items-center justify-between px-5 sm:px-8"
        >
          <Link
            aria-label="linkshort home"
            className="flex items-center gap-2.5"
            href="/"
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Link2 aria-hidden="true" className="size-5" />
            </span>
            <span className="text-lg font-semibold tracking-tight">
              linkshort
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <UserButton />
          </div>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8">{children}</main>
      <Toaster />
    </div>
  );
}
