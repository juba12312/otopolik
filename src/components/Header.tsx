"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useCart } from "@/context/cart-context";
import { useStoreSettings } from "@/context/settings-context";
import {
  MenuIcon,
  XIcon,
  ShoppingBagIcon,
  PhoneIcon,
  SearchIcon,
} from "lucide-react";
import SearchModal from "@/components/SearchModal";
import Logo from "@/components/Logo";

/** Condensed Mac-pro nav — primary conversion path includes full configurator. */
const NAV_LINKS = [
  { href: "/#ozellikler", label: "Özellikler" },
  { href: "/galeri", label: "Galeri" },
  { href: "/olusturucu", label: "Tasarla" },
  { href: "/#sss", label: "S.S.S." },
  { href: "/destek", label: "Destek" },
];

function isNavLinkActive(pathname: string, href: string): boolean {
  if (href.includes("#")) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuDialogRef = useRef<HTMLDivElement>(null);
  const { totalItems, openDrawer } = useCart();
  const settings = useStoreSettings();
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isLight =
    isHome ||
    pathname === "/olusturucu" ||
    pathname === "/odeme" ||
    pathname === "/tesekkurler";

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setMenuOpen(false);
      setSearchOpen(false);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    const closeMenuOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false);
    };

    desktopQuery.addEventListener("change", closeMenuOnDesktop);
    return () => desktopQuery.removeEventListener("change", closeMenuOnDesktop);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const menuButton = menuButtonRef.current;
    const previousBodyOverflow = document.body.style.overflow;
    const frame = requestAnimationFrame(() => {
      menuDialogRef.current
        ?.querySelector<HTMLElement>("button, a[href]")
        ?.focus();
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMenuOpen(false);
        return;
      }

      if (event.key !== "Tab" || !menuDialogRef.current) return;
      const dialog = menuDialogRef.current;
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const activeElement = document.activeElement;

      if (!first || !last) return;

      if (
        event.shiftKey &&
        (activeElement === first || !dialog.contains(activeElement))
      ) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (activeElement === last || !dialog.contains(activeElement))
      ) {
        event.preventDefault();
        first.focus();
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousBodyOverflow;
      if (previouslyFocused === menuButton) {
        menuButton?.focus();
      }
    };
  }, [menuOpen]);

  return (
    <header className="site-header sticky top-0 z-50">
      <div
        className={`border-b transition-[background,border-color,box-shadow] duration-500 ${
          isLight
            ? scrolled
              ? "border-black/10 bg-[#f5f4ef]/96 shadow-sm backdrop-blur-xl"
              : "border-black/8 bg-[#f5f4ef]/94 backdrop-blur-xl"
            : scrolled
            ? "bg-black/85 backdrop-blur-2xl border-white/[0.08]"
            : "bg-gradient-to-b from-black/60 to-transparent border-transparent"
        }`}
      >
        {/* Top banner removed as per user request */}

        <div className="mx-auto max-w-[1488px] px-5 sm:px-8 lg:px-12">
          <div className="flex h-16 items-center justify-between gap-3 sm:h-20 lg:h-20">
            <Logo
              variant="header"
              ariaLabel="OTO POLİK ana sayfa"
              className={isLight ? "text-[#111214]" : "text-white"}
            />

            <nav
              className="hidden items-center gap-6 lg:flex xl:gap-10"
              aria-label="Ana menü"
            >
              {NAV_LINKS.map((link) => {
                const active = isNavLinkActive(pathname, link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative inline-flex min-h-9 items-center text-sm font-semibold tracking-wide transition-colors ${
                      active
                        ? isLight
                          ? "text-[#111214]"
                          : "text-white"
                        : isLight
                          ? "text-black/58 hover:text-black"
                          : "text-white/60 hover:text-white"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Araç veya ürün ara"
                className={`hidden h-10 w-10 items-center justify-center rounded-full border border-transparent transition-all sm:inline-flex ${
                  isLight
                    ? "text-black/65 hover:border-black/10 hover:bg-black/[0.04] hover:text-black"
                    : "text-white/65 hover:border-white/10 hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                <SearchIcon className="h-[18px] w-[18px]" aria-hidden="true" />
              </button>
              <a
                href={`tel:${settings.phoneDisplay.replace(/\s/g, "")}`}
                className={`spec-value hidden min-h-10 items-center gap-2 rounded-full px-3 py-2 text-xs font-medium transition-colors lg:flex ${
                  isLight
                    ? "text-black/65 hover:text-black"
                    : "text-white/70 hover:text-white"
                }`}
              >
                <PhoneIcon className="h-4 w-4" aria-hidden="true" />
                <span className="hidden xl:inline">{settings.phoneDisplay}</span>
              </a>
              <button
                type="button"
                onClick={openDrawer}
                aria-label={totalItems > 0 ? `Sepetim, ${totalItems} ürün` : "Sepetim"}
                className={`btn-press relative flex h-10 items-center justify-center gap-2 rounded-xl px-3 text-[11px] font-bold uppercase tracking-[0.12em] sm:px-4 ${
                  isLight
                    ? "bg-[#e3262e] text-white hover:bg-[#c91f28]"
                    : "btn-light-rich text-background"
                }`}
              >
                <ShoppingBagIcon className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Sepet</span>
                {totalItems > 0 && (
                  <span className="spec-value flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-red px-1.5 text-[10px] font-bold text-white shadow-[0_0_12px_rgba(237,27,36,0.5)]">
                    {totalItems}
                  </span>
                )}
              </button>
              <button
                ref={menuButtonRef}
                type="button"
                className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors lg:hidden ${
                  isLight
                    ? "text-black hover:bg-black/[0.05]"
                    : "text-white hover:bg-white/[0.06]"
                }`}
                onClick={() => setMenuOpen((open) => !open)}
                aria-label={menuOpen ? "Menüyü kapat" : "Menüyü aç"}
                aria-expanded={menuOpen}
                aria-controls="mobile-navigation-dialog"
                aria-haspopup="dialog"
              >
                {menuOpen ? (
                  <XIcon className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <MenuIcon className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {menuOpen ? (
        <div
          id="mobile-navigation-dialog"
          ref={menuDialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-menu-title"
          className={`absolute inset-x-0 top-full px-4 py-4 shadow-2xl backdrop-blur-2xl lg:hidden ${
            isLight
              ? "border-t border-black/8 bg-[#f5f4ef]/98"
              : "border-t border-white/[0.06] bg-background/96"
          }`}
        >
          <div
            className={`mx-auto max-h-[calc(100vh-8rem)] max-w-screen-2xl overflow-y-auto overscroll-contain rounded-2xl border p-2 2xl:px-8 ${
              isLight
                ? "border-black/10 bg-white shadow-[0_18px_50px_rgba(20,18,15,0.12)]"
                : "mac-glass border-white/[0.08] bg-[#0b0b0b]/95"
            }`}
          >
            <div
              className={`flex min-h-12 items-center justify-between border-b px-3 ${
                isLight ? "border-black/8" : "border-white/[0.06]"
              }`}
            >
              <h2
                id="mobile-menu-title"
                className={`font-heading text-sm font-semibold uppercase tracking-[0.14em] ${
                  isLight ? "text-[#111214]" : "text-white"
                }`}
              >
                Menü
              </h2>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Mobil menüyü kapat"
                className={`inline-flex h-11 w-11 items-center justify-center rounded-full ${
                  isLight
                    ? "text-black/60 hover:bg-black/[0.05] hover:text-black"
                    : "text-white/70 hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                <XIcon className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setSearchOpen(true);
              }}
              className={`flex min-h-12 w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold ${
                isLight
                  ? "text-[#111214] hover:bg-black/[0.04]"
                  : "text-white hover:bg-white/[0.05]"
              }`}
            >
              <SearchIcon
                className={`h-4 w-4 ${
                  isLight ? "text-black/60" : "text-white/80"
                }`}
                aria-hidden="true"
              />
              Araç veya ürün ara
            </button>
            <nav id="mobile-navigation" aria-label="Mobil ana menü">
              {NAV_LINKS.map((link) => {
                const active = isNavLinkActive(pathname, link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-12 items-center rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                      active
                        ? isLight
                          ? "bg-black/[0.06] text-[#111214]"
                          : "bg-white/[0.08] text-white"
                        : isLight
                          ? "text-black/65 hover:bg-black/[0.04] hover:text-black"
                          : "text-white/75 hover:bg-white/[0.04] hover:text-white"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
            <a
              href={`tel:${settings.phoneDisplay.replace(/\s/g, "")}`}
              className={`mt-1 flex min-h-12 items-center gap-3 border-t px-4 py-3 text-sm ${
                isLight
                  ? "border-black/8 text-black/60"
                  : "border-white/8 text-white/60"
              }`}
            >
              <PhoneIcon
                className={`h-4 w-4 ${
                  isLight ? "text-black/60" : "text-white/80"
                }`}
                aria-hidden="true"
              />
              {settings.phoneDisplay}
            </a>
          </div>
        </div>
      ) : null}

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}
