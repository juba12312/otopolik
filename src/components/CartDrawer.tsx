"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useCart } from "@/context/cart-context";
import { useStoreSettings } from "@/context/settings-context";
import CartItemLine from "@/components/CartItemLine";
import { formatPrice } from "@/lib/format";
import { getRemainingForFreeShipping, getShippingCost } from "@/lib/shipping";
import { XIcon, ShoppingCartIcon, TruckIcon } from "lucide-react";

export default function CartDrawer() {
  const { items, isDrawerOpen, closeDrawer, updateQuantity, removeItem, totalPrice } = useCart();
  const settings = useStoreSettings();
  const drawerRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isDrawerOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const frame = requestAnimationFrame(() => closeButtonRef.current?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
      if (e.key === "Tab" && drawerRef.current) {
        const focusable = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      previouslyFocused?.focus();
    };
  }, [isDrawerOpen, closeDrawer]);

  const remaining = getRemainingForFreeShipping(totalPrice, settings);
  const shippingCost = getShippingCost(totalPrice, settings);
  const orderTotal = totalPrice + shippingCost;
  const progress = Math.min(100, (totalPrice / settings.freeShippingThreshold) * 100);

  return (
    <div
      className={`fixed inset-0 z-[60] transition-[visibility] ${
        isDrawerOpen ? "visible" : "invisible delay-300"
      }`}
      aria-hidden={!isDrawerOpen}
    >
      <div
        onClick={closeDrawer}
        className={`absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${
          isDrawerOpen ? "opacity-100" : "opacity-0"
        }`}
      />
      <aside
        ref={drawerRef}
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col overflow-hidden border-l border-white/10 bg-surface shadow-2xl shadow-black/40 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:rounded-l-[1.5rem] ${
          isDrawerOpen ? "translate-x-0" : "translate-x-full"
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Sepet"
      >
        <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-5 py-4">
          <h2 className="font-heading text-2xl font-bold text-white">
            Sepetim {items.length > 0 && <span className="text-white/60">({items.length})</span>}
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeDrawer}
            aria-label="Sepeti kapat"
            className="flex h-11 w-11 items-center justify-center rounded-full text-white/45 transition-all duration-300 hover:scale-105 hover:bg-white/5 hover:text-white"
          >
            <XIcon className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--red-hot)]/25 bg-[var(--red-hot)]/10">
              <ShoppingCartIcon className="h-7 w-7 text-[var(--red-hot)]" aria-hidden="true" />
            </span>
            <p className="font-heading text-xl font-bold uppercase text-white">Sepetiniz boş</p>
            <p className="text-sm text-white/55">
              Aracınıza özel EVA paspas setini keşfedin.
            </p>
            <Link
              href="/olusturucu"
              onClick={closeDrawer}
              className="btn-press mt-2 rounded-xl bg-[var(--brand-red)] px-6 py-3 text-sm font-bold text-white hover:bg-[var(--brand-red-dark)]"
            >
              Hemen Tasarla
            </Link>
          </div>
        ) : (
          <>
            <div className="border-b border-dashed border-white/10 bg-white/[0.03] px-5 py-3">
              {remaining > 0 ? (
                <div>
                  <p className="text-xs text-white/55">
                    Ücretsiz kargoya{" "}
                    <strong className="font-semibold text-white">{formatPrice(remaining)}</strong>{" "}
                    kaldı
                  </p>
                  <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-[var(--brand-red)] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                    <TruckIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    Ücretsiz kargo kazandınız!
                  </p>
                  <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full w-full rounded-full bg-[#25D366] transition-all duration-500" />
                  </div>
                </div>
              )}
            </div>

            <ul data-lenis-prevent className="flex-1 divide-y divide-white/10 overflow-y-auto px-5">
              {items.map((item) => (
                <CartItemLine
                  key={`${item.slug}-${item.color}`}
                  item={item}
                  onUpdateQuantity={updateQuantity}
                  onRemove={removeItem}
                  compact
                  tone="dark"
                />
              ))}
            </ul>

            <div className="border-t border-white/10 bg-white/[0.03] px-5 py-4">
              <div className="mb-2 flex items-center justify-between text-sm text-white/55">
                <span>Kargo</span>
                <span className="font-medium text-white" data-testid="cart-shipping-value">
                  {shippingCost === 0 ? "Ücretsiz" : formatPrice(shippingCost)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-heading text-lg font-bold uppercase text-white">Toplam</span>
                <span
                  className="text-xl font-semibold text-white"
                  data-testid="cart-order-total"
                >
                  {formatPrice(orderTotal)}
                </span>
              </div>
              <Link
                href="/odeme"
                onClick={closeDrawer}
                className="btn-press mt-4 flex w-full items-center justify-center rounded-xl bg-[var(--brand-red)] px-6 py-3.5 text-sm font-bold text-white hover:bg-[var(--brand-red-dark)]"
              >
                Sipariş Talebine Geç
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
