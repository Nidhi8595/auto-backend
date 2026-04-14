"use client";
// "use client" needed because usePathname is a browser hook

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { useSession, signOut, SessionProvider } from "next-auth/react";

const links = [
  { href: "/", label: "Generate" },
  { href: "/playground", label: "Playground" },
  { href: "/docs", label: "API Docs" },
];
export function Navbar() {
  const path = usePathname();
  
  const { data: session } = useSession();

  return (
    <nav className="glass border-white/[0.06 fixed top-0 right-0 left-0 z-50 h-16 border-b">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-xs font-bold text-white">
            AB
          </div>
          <span className="font-semibold tracking-tight text-white">
            AutoBackend
          </span>
        </Link>

        {/* Nav links */}
        <div className="flex items-center gap-1">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="relative rounded-md px-3 py-1.5 text-sm transition-colors"
              style={{
                color: path === href ? "#fff" : "rgba(255,255,255,0.5)",
              }}
            >
              {/* Active indicator — animates between links */}
              {path === href && (
                <motion.div
                  layoutId="nav-active"
                  className="glass-strong absolute inset-0 rounded-md"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <span className="relative z-10">{label}</span>
            </Link>
          ))}
        </div>

        {/* <div className="flex items-center gap-2 text-xs text-white/40">
          <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
          API Live
        </div> */}
        {session ? (
          <div className="flex items-center gap-3">
            <span className="text-xs text-white/50">{session.user?.email}</span>
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="glass rounded-lg px-3 py-1.5 text-xs text-white/50 hover:text-white"
            >
              Sign out
            </button>
          </div>
        ) : (
          <Link
            href="/login"
            className="rounded-lg bg-violet-600 px-3 py-1.5 text-xs text-white"
          >
            Sign in
          </Link>
        )}
      </div>
    </nav>
  );
}
