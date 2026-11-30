"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useAuth } from "@/features/auth/AuthProvider";
import { useToast } from "@/lib/context/ToastContext";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "HOME" },
  { href: "/shop", label: "SHOP" },
  { href: "/shop?category=Cookies", label: "COOKIES" },
  { href: "/shop?category=Biscuits", label: "BISCUITS" },
  { href: "/shop?category=Pastries", label: "BAKERY" },
  { href: "/about", label: "OUR STORY" },
] as const;

const LINK_BASE =
  "text-xs font-semibold tracking-[0.16em] uppercase transition-colors hover:text-gold py-1 select-none";

function ActiveNavLinks(): React.ReactElement {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentCategory = searchParams.get("category");
  const { isAuthenticated, isAdmin, isLoading, logout } = useAuth();
  const { info } = useToast();

  async function handleSignOut(): Promise<void> {
    await logout();
    info("You have signed out of CRUMÉA.");
  }

  return (
    <nav
      className="hidden lg:flex items-center space-x-6"
      aria-label="Main Navigation"
    >
      {NAV_ITEMS.map((link) => {
        const isShopRoot =
          link.href === "/shop" && pathname === "/shop" && !currentCategory;
        const isCategory =
          link.href.includes("category=") &&
          pathname === "/shop" &&
          link.href.includes(`category=${currentCategory ?? ""}`);
        const isExact = link.href === pathname;
        const isActive =
          isShopRoot ||
          isCategory ||
          (link.href !== "/shop" &&
            !link.href.includes("category=") &&
            isExact);

        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(LINK_BASE, isActive ? "text-gold" : "text-cream/80")}
          >
            {link.label}
          </Link>
        );
      })}

      {!isLoading && !isAuthenticated && (
        <Link
          href="/login"
          className={cn(
            LINK_BASE,
            pathname === "/login" ? "text-gold" : "text-cream/80"
          )}
        >
          SIGN IN
        </Link>
      )}

      {!isLoading && isAuthenticated && (
        <>
          {isAdmin && (
            <Link
              href="/admin"
              className={cn(
                LINK_BASE,
                pathname === "/admin" ? "text-gold" : "text-cream/80"
              )}
            >
              ADMIN
            </Link>
          )}
          <Link
            href="/orders"
            className={cn(
              LINK_BASE,
              pathname === "/orders" ? "text-gold" : "text-cream/80"
            )}
          >
            ORDERS
          </Link>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className={cn(LINK_BASE, "text-cream/80")}
          >
            SIGN OUT
          </button>
        </>
      )}
    </nav>
  );
}

function NavFallback(): React.ReactElement {
  return (
    <nav
      className="hidden lg:flex items-center space-x-6"
      aria-label="Main Navigation"
    >
      {NAV_ITEMS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={cn(LINK_BASE, "text-cream/80")}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}

export function HeaderNav(): React.ReactElement {
  return (
    <Suspense fallback={<NavFallback />}>
      <ActiveNavLinks />
    </Suspense>
  );
}
