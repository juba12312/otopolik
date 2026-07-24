"use client";

import { useState, useCallback, useEffect, useRef, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/cart-context";
import { formatPrice } from "@/lib/format";
import { buildWhatsAppLink, useStoreSettings } from "@/context/settings-context";
import { getShippingCost } from "@/lib/shipping";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { isConvexConfiguredClient } from "@/lib/convex-client";
import { ShieldCheckIcon, ShoppingCartIcon, TruckIcon } from "lucide-react";
import VehicleDetailsFields from "@/components/VehicleDetailsFields";
import {
  EMPTY_VEHICLE_DETAILS,
  cartItemRequiresVehicle,
  formatVehicleLabel,
  isVehicleDetailsComplete,
  type VehicleDetails,
} from "@/lib/vehicle-compatibility";
import { TURKEY_PROVINCES } from "@/lib/turkey-provinces";

// Koyu form: temel input görünümü (koyu zemin, açık metin, odak halkası)
// globals.css'teki `.premium-site input/select/textarea` genel kuralından gelir
// — sitedeki tüm koyu formlarla aynı. Hata durumundaki kırmızı kenarlık genel
// kuralı geçmek için satır-içi `DARK_ERROR_STYLE` ile uygulanır
// (VehicleDetailsFields ile aynı desen).
// `!` (important): globals.css'teki katmansız `.premium-site input:focus` kuralı
// (beyaz odak halkası) Tailwind yardımcı sınıflarını geçer; ödeme formu için
// kırmızı odak halkasını zorlamak üzere important kullanılır (yalnız bu inputlar).
const DARK_INPUT_BASE =
  "mt-1.5 w-full rounded-xl border px-4 py-3 font-normal text-white placeholder:text-white/50 focus:outline-none focus:border-[var(--brand-red)]! focus:shadow-[0_0_0_3px_rgba(237,27,36,0.3)]!";
function darkInputClass(hasError: boolean, extra = "") {
  return `${DARK_INPUT_BASE} ${
    hasError
      ? "border-red-500/85 bg-red-950/25 focus:border-red-500"
      : "border-white/15 bg-black/40"
  }${extra ? ` ${extra}` : ""}`;
}
// Genel koyu input kuralı Tailwind sınıflarını geçer; hata kenarlığını görünür
// kılmak için satır-içi stil (en yüksek öncelik) gerekir.
const DARK_ERROR_STYLE = {
  borderColor: "rgba(239, 68, 68, 0.85)",
  boxShadow: "0 0 0 3px rgba(239, 68, 68, 0.18)",
} as const;
const DARK_PAY_CARD =
  "flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5 transition-colors has-[:checked]:border-[var(--brand-red)] has-[:checked]:bg-[var(--brand-red)]/[0.12]";
const DARK_CTA_PRIMARY =
  "btn-press flex min-h-11 w-full items-center justify-center rounded-xl bg-[var(--brand-red)] px-6 py-3.5 text-sm font-bold text-white hover:bg-[var(--brand-red-dark)] disabled:cursor-not-allowed disabled:opacity-50";
const DARK_CTA_GHOST =
  "min-h-11 flex-1 rounded-xl border border-white/15 px-4 py-2.5 text-xs font-semibold text-white/80 transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-red)]";

type CheckoutContent = {
  title: string;
  description: string;
  emptyTitle?: string;
  emptyBody?: string;
  ctaLabel?: string;
};

interface FormErrors {
  fullName?: string;
  phone?: string;
  city?: string;
  district?: string;
  address?: string;
  legal?: string;
  vehicle?: string;
}

function validatePhone(phone: string): string | undefined {
  const cleaned = phone.replace(/[\s()-]/g, "");
  if (!cleaned) return "Telefon numarası zorunludur";
  if (!/^(05\d{2})\d{7}$/.test(cleaned) && !/^(\+?90)?5\d{9}$/.test(cleaned)) {
    return "Geçerli bir telefon numarası girin (örn: 05XX XXX XX XX)";
  }
  return undefined;
}

function validateName(name: string): string | undefined {
  if (!name.trim()) return "Ad soyad zorunludur";
  if (name.trim().length < 3) return "En az 3 karakter girin";
  return undefined;
}

function validateCity(city: string): string | undefined {
  if (!city.trim()) return "Şehir seçimi zorunludur";
  return undefined;
}

function validateDistrict(district: string): string | undefined {
  if (!district.trim()) return "İlçe zorunludur";
  if (district.trim().length < 2) return "En az 2 karakter girin";
  return undefined;
}

function validateAddress(address: string): string | undefined {
  if (!address.trim()) return "Adres zorunludur";
  if (address.trim().length < 10) return "Adres en az 10 karakter olmalıdır";
  return undefined;
}

export default function CheckoutPageClient({
  content,
}: {
  content: CheckoutContent;
}) {
  const { items, totalPrice, isHydrated, clearCart } = useCart();
  const settings = useStoreSettings();
  const router = useRouter();
  const createOrder = useMutation(api.orders.create);
  const convexReady = isConvexConfiguredClient();
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    city: "",
    district: "",
    address: "",
    note: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [paymentMethod, setPaymentMethod] = useState<"kapida" | "whatsapp">("whatsapp");
  const [legalAccepted, setLegalAccepted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  // Sipariş yalnız kullanıcı "Gönderdim" teyidiyle tamamlanır (AC-B1/B2).
  // WhatsApp penceresini açmak sepeti temizlemez veya yönlendirme yapmaz.
  const [phase, setPhase] = useState<"idle" | "awaiting_confirmation">("idle");
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [notYetAck, setNotYetAck] = useState(false);
  const confirmPanelRef = useRef<HTMLDivElement>(null);
  const [fallbackVehicle, setFallbackVehicle] = useState<VehicleDetails>(
    EMPTY_VEHICLE_DETAILS
  );
  const missingVehicleItems = items.filter(
    (item) =>
      cartItemRequiresVehicle(item.slug) && !item.configuration?.vehicle?.trim()
  );
  const shippingCost = getShippingCost(totalPrice, settings);
  const orderTotal = totalPrice + shippingCost;

  const validateField = useCallback((field: keyof FormErrors, value: string) => {
    let error: string | undefined;
    switch (field) {
      case "fullName":
        error = validateName(value);
        break;
      case "phone":
        error = validatePhone(value);
        break;
      case "city":
        error = validateCity(value);
        break;
      case "district":
        error = validateDistrict(value);
        break;
      case "address":
        error = validateAddress(value);
        break;
    }
    setErrors((prev) => {
      const next = { ...prev };
      if (error) {
        next[field] = error;
      } else {
        delete next[field];
      }
      return next;
    });
  }, []);

  const handleChange = (field: keyof typeof form, value: string) => {
    setForm((f) => ({ ...f, [field]: value }));
    if (field !== "note" && errors[field]) {
      validateField(field as keyof FormErrors, value);
    }
  };

  // Teyit paneli göründüğünde odak paneline taşınır (klavye erişilebilirliği, AC-E1).
  useEffect(() => {
    if (phase === "awaiting_confirmation") {
      confirmPanelRef.current?.focus();
    }
  }, [phase]);

  const handleConfirmSent = useCallback(() => {
    // Kullanıcı mesajı gönderdiğini açıkça teyit etti → sepet ancak şimdi
    // temizlenir ve teşekkür sayfası ancak şimdi gösterilir (AC-B2).
    clearCart();
    router.push("/tesekkurler");
  }, [clearCart, router]);

  const handleNotYet = useCallback(() => {
    // Sepet ve bekleyen talep korunur; özet yeniden açılabilir (AC-B3).
    setNotYetAck(true);
  }, []);

  const handleReopenSummary = useCallback(() => {
    if (pendingHref) {
      window.open(pendingHref, "_blank", "noopener");
    }
  }, [pendingHref]);

  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-background text-foreground">
      <div
        className="mx-auto max-w-5xl px-4 pt-32 pb-10 sm:pt-40 sm:pb-14"
        role="status"
        aria-live="polite"
        aria-label="Sipariş formu yükleniyor"
      >
        <div className="h-4 w-20 animate-pulse rounded bg-white/10 motion-reduce:animate-none" />
        <div className="mt-3 h-10 w-64 animate-pulse rounded bg-white/10 motion-reduce:animate-none" />
        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_320px]">
          <div className="space-y-5">
            {["w-full", "w-full", "w-2/3", "w-full"].map((width, index) => (
              <div key={index} className="space-y-2">
                <div className="h-4 w-24 animate-pulse rounded bg-white/10 motion-reduce:animate-none" />
                <div className={`h-11 ${width} animate-pulse rounded bg-white/10 motion-reduce:animate-none`} />
              </div>
            ))}
          </div>
          <div className="h-72 animate-pulse rounded-2xl border border-white/10 bg-surface motion-reduce:animate-none" />
        </div>
        <span className="sr-only">Sipariş formunuz yükleniyor.</span>
      </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex max-w-3xl flex-col items-center px-4 pt-32 pb-20 text-center sm:pt-40">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[var(--red-hot)]/25 bg-[var(--red-hot)]/10">
          <ShoppingCartIcon className="h-7 w-7 text-[var(--red-hot)]" aria-hidden="true" />
        </span>
        <h1 className="mt-5 font-heading text-3xl font-bold text-white">
          {content.emptyTitle ?? "Sepetiniz boş"}
        </h1>
        <p className="mt-2 text-white/60">
          {content.emptyBody ??
            "Ödeme adımına geçmeden önce sepetinize ürün ekleyin."}
        </p>
        <Link
          href="/olusturucu"
          className="btn-press mt-6 inline-flex rounded-xl bg-[var(--brand-red)] px-7 py-3.5 text-sm font-bold text-white hover:bg-[var(--brand-red-dark)]"
        >
          {content.ctaLabel ?? "Hemen Tasarla"}
        </Link>
      </div>
      </div>
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const allErrors: FormErrors = {
      fullName: validateName(form.fullName),
      phone: validatePhone(form.phone),
      city: validateCity(form.city),
      district: validateDistrict(form.district),
      address: validateAddress(form.address),
      vehicle:
        missingVehicleItems.length > 0 &&
        !isVehicleDetailsComplete(fallbackVehicle)
          ? "Araç marka, model, yıl ve kasa/versiyon bilgisini tamamlayın."
          : undefined,
      legal: !legalAccepted
        ? "Devam etmek için mesafeli satış ve ön bilgilendirme sözleşmelerini onaylayın."
        : undefined,
    };

    const filteredErrors: FormErrors = {};
    for (const [key, value] of Object.entries(allErrors)) {
      if (value) filteredErrors[key as keyof FormErrors] = value;
    }
    setErrors(filteredErrors);

    if (Object.keys(filteredErrors).length > 0) {
      const firstInvalidField = Object.keys(filteredErrors)[0];
      requestAnimationFrame(() => {
        const targetId =
          firstInvalidField === "vehicle"
            ? "checkout-vehicle-brand"
            : `checkout-${firstInvalidField}`;
        document.getElementById(targetId)?.focus();
      });
      return;
    }

    const fallbackVehicleLabel = isVehicleDetailsComplete(fallbackVehicle)
      ? formatVehicleLabel(fallbackVehicle)
      : "";
    const itemsForOrder = items.map((item) =>
      cartItemRequiresVehicle(item.slug) && !item.configuration?.vehicle?.trim()
        ? {
            ...item,
            configuration: {
              ...item.configuration,
              vehicle: fallbackVehicleLabel,
            },
          }
        : item
    );

    const lines = [
      "*Yeni Sipariş Talebi*",
      "",
      `Ad Soyad: ${form.fullName}`,
      `Telefon: ${form.phone}`,
      `Şehir: ${form.city} / ${form.district}`,
      `Adres: ${form.address}`,
      form.note ? `Not: ${form.note}` : null,
      `Sipariş Tercihi: ${paymentMethod === "kapida" ? "Kapıda Ödeme (ek ücret yok)" : "WhatsApp üzerinden onay"}`,
      "",
      "*Ürünler:*",
      ...itemsForOrder.map((item) => {
        const config = item.configuration;
        const logoCount = config?.logoCount ?? 0;
        const bagSize = config?.bagSize;
        const configLine = config
          ? ` [${[
              config.vehicle,
              config.quality
                ? config.quality === "yerli"
                  ? "Yerli Kalite"
                  : "İthal Kalite"
                : null,
              config.baseColor ? `taban:${config.baseColor}` : null,
              config.edgeColor ? `kenar:${config.edgeColor}` : null,
              config.heelPad ? "topuk pedi" : null,
              config.trunkMat ? "bagaj paspası" : null,
              logoCount > 0 ? `logo:${logoCount} adet` : null,
              bagSize && bagSize !== "none" ? `çanta:${bagSize}` : null,
            ]
              .filter(Boolean)
              .join(" · ")}]`
          : "";
        // Her satır: birim × adet = satır toplamı (AC-A4); fiyatlanan tüm
        // seçenekler (kalite/logo/çanta dâhil) özet metninde yer alır (AC-A7).
        return `- ${item.name} (${item.color})${configLine} — ${item.quantity} × ${formatPrice(item.price)} = ${formatPrice(item.price * item.quantity)}`;
      }),
      "",
      `Ara Toplam: ${formatPrice(totalPrice)}`,
      `Kargo: ${shippingCost === 0 ? "Ücretsiz" : formatPrice(shippingCost)}`,
      `Genel Toplam: ${formatPrice(orderTotal)}`,
    ].filter(Boolean);

    const href = buildWhatsAppLink(settings.whatsappNumber, lines.join("\n"));
    setSubmitError(null);

    // Pencereyi kullanıcı etkileşimi sırasında aç; async kayıt sonrasında
    // açmaya çalışmak tarayıcının popup engeline takılabilir.
    const whatsappWindow = window.open("", "_blank");
    if (!whatsappWindow) {
      // Popup engellendi: net hata, yönlendirme yok, sepet dokunulmaz (AC-D4).
      setSubmitError(
        "WhatsApp penceresi açılamadı. Tarayıcınızda açılır pencerelere izin verip tekrar deneyin."
      );
      return;
    }
    whatsappWindow.opener = null;
    whatsappWindow.location.replace(href);

    // Özet hazırlandı → WhatsApp onayı bekleniyor. Sepet DOLU kalır ve
    // yönlendirme YAPILMAZ; kullanıcı "Gönderdim" diyene kadar (AC-B1/B4).
    setPendingHref(href);
    setNotYetAck(false);
    setPhase("awaiting_confirmation");

    // Convex kaydı best-effort; sipariş durumu "whatsapp_pending" olarak
    // saklanır. Reject olursa akış bloklanmaz, sepet temizlenmez, yönlendirme
    // olmaz ve hata sessizce ele alınır — console.error dâhil hata basılmaz
    // (AC-D2 / console-error yasağı).
    if (convexReady) {
      setIsSubmitting(true);
      try {
        await createOrder({
          customerName: form.fullName,
          customerPhone: form.phone,
          customerEmail: undefined,
          city: form.city,
          address: form.address,
          items: itemsForOrder.map((item) => ({
            slug: item.slug,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            color: item.color,
            image: item.image,
            configuration: item.configuration,
          })),
          paymentMethod,
          notes: form.note || undefined,
        });
      } catch {
        // Bekleyen kayıt best-effort; teyit akışı ve sepet korunur.
      } finally {
        setIsSubmitting(false);
      }
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
    <div className="mx-auto max-w-5xl px-4 pt-32 pb-10 sm:pt-40 sm:pb-14">
      <span className="inline-flex items-center gap-2.5 text-[0.6875rem] font-bold uppercase tracking-[0.22em] text-[var(--red-hot)] before:h-[2px] before:w-5 before:bg-current before:content-['']">
        Sipariş
      </span>
      <h1 className="mt-3 font-heading text-4xl font-bold text-white">
        {content.title}
      </h1>
      <p id="checkout-description" className="mt-2 text-white/60">
        {content.description}
      </p>

      <form
        name="checkout"
        noValidate
        aria-describedby="checkout-description"
        onSubmit={handleSubmit}
        className="mt-8 grid gap-10 lg:grid-cols-[1fr_320px]"
      >
        <div className="space-y-5">
          {missingVehicleItems.length > 0 ? (
            <section
              aria-labelledby="checkout-vehicle-title"
              className="rounded-2xl border border-[var(--red-hot)]/25 bg-[var(--red-hot)]/10 p-5"
            >
              <p className="spec-value text-[10px] font-bold uppercase tracking-[0.16em] text-white">
                Üretim bilgisi gerekli
              </p>
              <h2
                id="checkout-vehicle-title"
                className="mt-1 font-heading text-xl font-bold text-white"
              >
                Aracınızı tamamlayın
              </h2>
              <p className="mt-2 text-sm leading-6 text-white/60">
                Sepetinizde araç bilgisi eksik {missingVehicleItems.length} ürün var.
                Aşağıdaki bilgiler bu ürünlerin doğru kalıpla hazırlanması için kullanılacak.
              </p>
              <VehicleDetailsFields
                value={fallbackVehicle}
                onChange={(next) => {
                  setFallbackVehicle(next);
                  if (isVehicleDetailsComplete(next)) {
                    setErrors((current) => {
                      const copy = { ...current };
                      delete copy.vehicle;
                      return copy;
                    });
                  }
                }}
                idPrefix="checkout-vehicle"
                showError={Boolean(errors.vehicle)}
                tone="dark"
                className="mt-5"
              />
            </section>
          ) : null}

          <div className="grid gap-5 sm:grid-cols-2">
            <label htmlFor="checkout-fullName" className="block text-sm font-semibold text-white">
              Ad Soyad
              <input
                id="checkout-fullName"
                name="name"
                required
                type="text"
                autoComplete="name"
                minLength={3}
                value={form.fullName}
                onChange={(e) => handleChange("fullName", e.target.value)}
                onBlur={(e) => validateField("fullName", e.target.value)}
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={errors.fullName ? "checkout-fullName-error" : undefined}
                style={errors.fullName ? DARK_ERROR_STYLE : undefined}
                className={darkInputClass(Boolean(errors.fullName))}
              />
              {errors.fullName && (
                <p id="checkout-fullName-error" role="alert" className="mt-1 text-xs font-medium text-red-400">
                  {errors.fullName}
                </p>
              )}
            </label>
            <label htmlFor="checkout-phone" className="block text-sm font-semibold text-white">
              Telefon
              <input
                id="checkout-phone"
                name="tel"
                required
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                pattern="[+0-9() -]{10,18}"
                value={form.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                onBlur={(e) => validateField("phone", e.target.value)}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? "checkout-phone-error" : undefined}
                placeholder="05XX XXX XX XX"
                style={errors.phone ? DARK_ERROR_STYLE : undefined}
                className={darkInputClass(Boolean(errors.phone))}
              />
              {errors.phone && (
                <p id="checkout-phone-error" role="alert" className="mt-1 text-xs font-medium text-red-400">
                  {errors.phone}
                </p>
              )}
            </label>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <label htmlFor="checkout-city" className="block text-sm font-semibold text-white">
              Şehir (İl)
              <div className="relative">
                <select
                  id="checkout-city"
                  name="address-level1"
                  required
                  value={form.city}
                  onChange={(e) => handleChange("city", e.target.value)}
                  onBlur={(e) => validateField("city", e.target.value)}
                  aria-invalid={Boolean(errors.city)}
                  aria-describedby={errors.city ? "checkout-city-error" : undefined}
                  style={errors.city ? DARK_ERROR_STYLE : undefined}
                  className={darkInputClass(
                    Boolean(errors.city),
                    `appearance-none ${!form.city ? "text-white/40" : "text-white"}`
                  )}
                >
                  <option value="" disabled hidden>İl seçin</option>
                  {TURKEY_PROVINCES.map(p => <option key={p} value={p} className="text-white">{p}</option>)}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-4 flex items-center pt-1.5 text-white/40">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
              {errors.city && (
                <p id="checkout-city-error" role="alert" className="mt-1 text-xs font-medium text-red-400">
                  {errors.city}
                </p>
              )}
            </label>

            <label htmlFor="checkout-district" className="block text-sm font-semibold text-white">
              İlçe
              <input
                id="checkout-district"
                name="address-level2"
                required
                type="text"
                autoComplete="address-level2"
                value={form.district}
                onChange={(e) => handleChange("district", e.target.value)}
                onBlur={(e) => validateField("district", e.target.value)}
                aria-invalid={Boolean(errors.district)}
                aria-describedby={errors.district ? "checkout-district-error" : undefined}
                placeholder="Örn: Kadıköy"
                style={errors.district ? DARK_ERROR_STYLE : undefined}
                className={darkInputClass(Boolean(errors.district))}
              />
              {errors.district && (
                <p id="checkout-district-error" role="alert" className="mt-1 text-xs font-medium text-red-400">
                  {errors.district}
                </p>
              )}
            </label>
          </div>

          <label htmlFor="checkout-address" className="block text-sm font-semibold text-white">
            Adres
            <textarea
              id="checkout-address"
              name="street-address"
              required
              rows={3}
              autoComplete="street-address"
              minLength={10}
              value={form.address}
              onChange={(e) => handleChange("address", e.target.value)}
              onBlur={(e) => validateField("address", e.target.value)}
              aria-invalid={Boolean(errors.address)}
              aria-describedby={errors.address ? "checkout-address-error" : undefined}
              style={errors.address ? DARK_ERROR_STYLE : undefined}
              className={darkInputClass(Boolean(errors.address))}
            />
            {errors.address && (
              <p id="checkout-address-error" role="alert" className="mt-1 text-xs font-medium text-red-400">
                {errors.address}
              </p>
            )}
          </label>

          <label htmlFor="checkout-note" className="block text-sm font-semibold text-white">
            Sipariş Notu (opsiyonel)
            <textarea
              id="checkout-note"
              name="note"
              rows={2}
              autoComplete="off"
              value={form.note}
              onChange={(e) => handleChange("note", e.target.value)}
              className={darkInputClass(false)}
            />
          </label>

          <fieldset>
            <legend className="spec-value mb-2 text-[11px] font-medium uppercase tracking-[0.18em] text-white/55">
              Sipariş ve ödeme tercihi
            </legend>
            <div className="space-y-2">
              <label className={DARK_PAY_CARD}>
                <input
                  type="radio"
                  name="payment"
                  value="whatsapp"
                  checked={paymentMethod === "whatsapp"}
                  onChange={() => setPaymentMethod("whatsapp")}
                  className="accent-[var(--brand-red)]"
                />
                <span className="text-sm font-medium text-white">
                  WhatsApp ile teklif ve sipariş onayı
                </span>
              </label>
              <label className={DARK_PAY_CARD}>
                <input
                  type="radio"
                  name="payment"
                  value="kapida"
                  checked={paymentMethod === "kapida"}
                  onChange={() => setPaymentMethod("kapida")}
                  className="accent-[var(--brand-red)]"
                />
                <span className="text-sm font-medium text-white">
                  WhatsApp onayından sonra kapıda ödeme
                </span>
              </label>
            </div>
          </fieldset>

          <label className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3.5">
            <input
              id="checkout-legal"
              type="checkbox"
              checked={legalAccepted}
              onChange={(e) => {
                setLegalAccepted(e.target.checked);
                if (e.target.checked) {
                  setErrors((prev) => {
                    const next = { ...prev };
                    delete next.legal;
                    return next;
                  });
                }
              }}
              className="mt-1 accent-[var(--brand-red)]"
              aria-invalid={Boolean(errors.legal)}
              aria-describedby={errors.legal ? "checkout-legal-error" : undefined}
            />
            <span className="text-sm leading-6 text-white/70">
             {" "}WhatsApp üzerinden sağlanacak ön bilgilendirme ve mesafeli satış koşullarını okudum, kabul ediyorum.
            </span>
          </label>
          {errors.legal ? (
            <p id="checkout-legal-error" role="alert" className="text-xs font-medium text-red-400">
              {errors.legal}
            </p>
          ) : null}
        </div>

        <aside className="premium-card h-fit p-6">
          <h2 className="font-heading text-xl font-bold text-white">Sipariş Özeti</h2>
          <ul className="mt-4 space-y-2 text-sm text-white/60">
            {items.map((item) => (
              <li key={`${item.slug}-${item.color}`} className="flex items-start justify-between gap-2">
                <span className="min-w-0">
                  <span className="block line-clamp-1">
                    {item.name} ({item.color}) × {item.quantity}
                  </span>
                  {item.configuration?.vehicle ? (
                    <span className="mt-0.5 block line-clamp-2 text-[11px] leading-4 text-white/55">
                      {item.configuration.vehicle}
                    </span>
                  ) : null}
                </span>
                <span className="spec-value shrink-0 font-medium text-white">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
            <span className="text-sm text-white/60">Kargo</span>
            <span
              className="spec-value text-sm font-medium text-white"
              data-testid="checkout-shipping-value"
            >
              {shippingCost === 0 ? "Ücretsiz" : formatPrice(shippingCost)}
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <span className="font-heading text-lg font-bold uppercase text-white">Toplam</span>
            <span
              className="spec-value text-xl font-semibold text-white"
              data-testid="checkout-order-total"
            >
              {formatPrice(orderTotal)}
            </span>
          </div>
          {submitError ? (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300"
            >
              {submitError}
            </p>
          ) : null}
          {phase === "awaiting_confirmation" ? (
            <div
              ref={confirmPanelRef}
              tabIndex={-1}
              role="group"
              aria-label="WhatsApp gönderim teyidi"
              data-testid="whatsapp-confirm-panel"
              className="mt-6 rounded-2xl border border-[var(--red-hot)]/35 bg-[var(--red-hot)]/10 p-4 focus:outline-none"
            >
              <p className="font-heading text-base font-bold text-white">
                Özet WhatsApp&apos;ta hazırlandı
              </p>
              <p className="mt-1 text-xs leading-5 text-white/60">
                WhatsApp&apos;ta açılan mesajı <strong className="text-white">gönderdikten sonra</strong>{" "}
                siparişinizi tamamlayın. Henüz göndermediyseniz sepetiniz korunur;
                sipariş yalnızca WhatsApp onayı bekliyor.
              </p>
              <button
                type="button"
                onClick={handleConfirmSent}
                data-testid="confirm-sent"
                className={`${DARK_CTA_PRIMARY} mt-4 py-3`}
              >
                Gönderdim, siparişi tamamla
              </button>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={handleNotYet}
                  data-testid="not-yet"
                  className={DARK_CTA_GHOST}
                >
                  Henüz göndermedim
                </button>
                <button
                  type="button"
                  onClick={handleReopenSummary}
                  data-testid="reopen-summary"
                  className={DARK_CTA_GHOST}
                >
                  Özeti WhatsApp&apos;ta yeniden aç
                </button>
              </div>
              {notYetAck ? (
                <p
                  role="status"
                  data-testid="not-yet-ack"
                  className="mt-3 text-xs leading-5 text-white/60"
                >
                  Sepetiniz korundu. Hazır olduğunuzda özeti yeniden açıp mesajı
                  gönderebilir, sonra siparişinizi tamamlayabilirsiniz.
                </p>
              ) : null}
            </div>
          ) : (
            <>
              <p className="mt-4 rounded-xl border border-dashed border-white/15 bg-white/[0.03] px-3 py-2 text-xs leading-5 text-white/60">
                WhatsApp penceresinde hazırlanan özeti göndermeden sipariş
                kesinleşmez. Mesajı gönderdikten sonra{" "}
                <strong className="text-white">&quot;Gönderdim&quot;</strong> ile
                siparişinizi tamamlayın; sepetiniz yalnızca o zaman temizlenir.
              </p>
              <button
                type="submit"
                disabled={isSubmitting}
                data-testid="prepare-summary"
                className={`${DARK_CTA_PRIMARY} mt-6`}
              >
                {isSubmitting ? "Hazırlanıyor…" : "WhatsApp'ta Sipariş Özetini Aç"}
              </button>
            </>
          )}

          <ul className="mt-5 space-y-2 border-t border-white/10 pt-5 text-[11px] text-white/55">
            <li className="flex items-center gap-2">
              <ShieldCheckIcon className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
              <span>Uyumluluk siparişten önce teyit edilir</span>
            </li>
            <li className="flex items-center gap-2">
              <TruckIcon className="h-3.5 w-3.5 shrink-0 text-white" aria-hidden="true" />
              <span>{settings.estimatedDispatch} içinde kargoda</span>
            </li>
          </ul>

          <div className="mt-5 flex items-center justify-center gap-3 rounded-xl bg-white/[0.04] px-4 py-3.5">
            <ShieldCheckIcon className="h-5 w-5 shrink-0 text-emerald-400" strokeWidth={1.5} aria-hidden="true" />
            <span className="text-[11px] leading-4 text-white/55">
              Ödeme, WhatsApp onayından sonra kapıda alınır; bu sayfada kart
              bilgisi istenmez.
            </span>
          </div>
        </aside>
      </form>
    </div>
    </div>
  );
}
