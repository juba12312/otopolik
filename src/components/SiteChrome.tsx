"use client";

import type { MouseEvent } from "react";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import RevealInitializer from "@/components/RevealInitializer";
import ScrollToTop from "@/components/ScrollToTop";
import SmoothScroll from "@/components/SmoothScroll";
import { CartProvider } from "@/context/cart-context";

const CartDrawer = dynamic(() => import("@/components/CartDrawer"), { ssr: false });
const CookieConsent = dynamic(() => import("@/components/CookieConsent"), { ssr: false });
const ConsentAnalytics = dynamic(() => import("@/components/ConsentAnalytics"), { ssr: false });
const WhatsappFloat = dynamic(() => import("@/components/WhatsappFloat"), { ssr: false });

export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/admin");

  const focusMainContent = (event: MouseEvent<HTMLAnchorElement>) => {
    const mainContent = document.getElementById("main-content");
    if (!mainContent) return;

    event.preventDefault();
    mainContent.focus();
    mainContent.scrollIntoView({ block: "start" });
  };

  const isHome = pathname === "/";
  const usesLightChrome =
    isHome ||
    pathname === "/olusturucu" ||
    pathname === "/odeme" ||
    pathname === "/tesekkurler";

  if (isAdminRoute) {
    return children;
  }

  return (
    <CartProvider>
      <SmoothScroll />
      <div
        className={`premium-site flex min-h-screen flex-col ${
          usesLightChrome ? "light-storefront" : ""
        } ${isHome ? "showroom-home" : ""}`}
      >
        <a
          href="#main-content"
          onClick={focusMainContent}
          className="fixed left-4 top-4 z-[200] inline-flex min-h-11 -translate-y-24 items-center rounded-lg bg-white px-4 py-2 text-sm font-bold text-background opacity-0 shadow-2xl transition focus:translate-y-0 focus:opacity-100"
        >
          Ana içeriğe geç
        </a>
        <Header />
        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 scroll-mt-32"
        >
          {children}
        </main>
        <Footer />
        <CartDrawer />
        {!isHome ? <WhatsappFloat /> : null}
        <ScrollToTop />
        <CookieConsent />
        <ConsentAnalytics />
        <RevealInitializer />
      </div>
    </CartProvider>
  );
}
