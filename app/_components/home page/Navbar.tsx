"use client";

import Link from "next/link";
import { Menu } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";

const navItems = [
  { label: "Markets", href: "/markets" },
  { label: "Corporations", href: "/corporations" },
  { label: "Assets", href: "/assets" },
  { label: "Leaderboard", href: "/leaderboard" },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[rgba(10,15,13,0.8)] backdrop-blur-xl">
      <div className="container-custom flex h-16 items-center justify-between">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-3"
        >
          <div className="h-2 w-2 rounded-full bg-[var(--accent)] shadow-[0_0_12px_var(--accent)]" />

          <span
            className="font-bold tracking-tight"
            style={{
              fontFamily: "var(--font-heading)",
            }}
          >
            <span className="text-gradient">Banana Trading and Co</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="
                text-sm
                text-[var(--muted)]
                transition-colors
                hover:text-[var(--primary)]
              "
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-3">
          <Button
            variant="ghost"
            className="
              border border-transparent
              text-[var(--muted)]
              hover:text-[var(--foreground)]
            "
          >
            Sign In
          </Button>

          <Button
            className="
              bg-[var(--primary)]
              text-black
              hover:bg-[var(--primary-hover)]
              shadow-[0_0_20px_rgba(46,204,113,0.15)]
            "
          >
            Enter Market
          </Button>
        </div>

        {/* Mobile */}
        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
            >
              <Menu size={18} />
            </Button>
          </SheetTrigger>

          <SheetContent
            side="right"
            className="
              bg-[var(--surface)]
              border-l
              border-[var(--border)]
            "
          >
            <div className="mt-10 flex flex-col gap-6">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="
                    text-lg
                    text-[var(--foreground)]
                    hover:text-[var(--primary)]
                  "
                >
                  {item.label}
                </Link>
              ))}

              <div className="mt-6 flex flex-col gap-3">
                <Button variant="outline">
                  Sign In
                </Button>

                <Button
                  className="
                    bg-[var(--primary)]
                    text-black
                    hover:bg-[var(--primary-hover)]
                  "
                >
                  Enter Market
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}