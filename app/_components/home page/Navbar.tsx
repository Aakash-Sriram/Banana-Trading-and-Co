"use client";

import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { UserButton, useAuth } from "@clerk/nextjs";

const navItems = [
  { label: "Markets", href: "/markets" },
  { label: "Corporations", href: "/corporations" },
  { label: "Assets", href: "/assets" },
  { label: "Leaderboard", href: "/leaderboard" },
];

export function Navbar() {
  const { isSignedIn } = useAuth();

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[rgba(10,15,13,0.8)] backdrop-blur-xl">
  <div className="container-custom flex h-16 items-center justify-between">

    {/* LEFT SIDE */}
    <Link href="/" className="flex items-center gap-3">
    <Image
      src="/logo.png"
      alt="Logo"
      width={850}
      height={850}
      className="w-[clamp(80px,4vw,72px)] h-auto"
      priority
    />

      {/* <div className="h-2 w-2 rounded-full bg-[var(--accent)] shadow-[0_0_12px_var(--accent)]" /> */}

      <span className="text-gradient whitespace-nowrap">
        Banana Trading and Co
      </span>
    </Link>

    {/* RIGHT SIDE */}
    <div className="hidden md:flex items-center gap-12">

      <nav className="flex items-center gap-8">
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

      <div className="flex items-center gap-3">
        {!isSignedIn ? (
          <>
            <Link href="/sign-in">
              <Button
                variant="ghost"
                className="
                  text-[var(--muted)]
                  hover:text-[var(--foreground)]
                "
              >
                Sign In
              </Button>
            </Link>

            <Link href="/sign-up">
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
            </Link>
          </>
        ) : (
          <>
            <Link href="/dashboard">
              <Button
                className="
                  bg-[var(--primary)]
                  text-black
                  hover:bg-[var(--primary-hover)]
                  shadow-[0_0_20px_rgba(46,204,113,0.15)]
                "
              >
                Dashboard
              </Button>
            </Link>
            <UserButton
              appearance={{
                elements: {
                  avatarBox: "w-8 h-8",
                },
              }}
            />
          </>
        )}
      </div>

    </div>

    {/* Mobile menu stays unchanged */}
  </div>
</header>
  );
}