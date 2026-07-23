// =============================================================
// OTO POLİK — Sunucu Sipariş Fiyatlandırma & Belge Oluşturucu
// =============================================================
// Bu modül SAF ve izoledir: `convex/values` veya `_generated` import
// ETMEZ; bu yüzden vitest'ten doğrudan çağrılabilir (AC-A5 persistence
// proxy standardı). Convex mutation'ı (`convex/orders.ts`) burada üretilen
// `buildOrderDocument` çıktısını `ctx.db.insert`'e DEĞİŞTİRMEDEN geçirir.
//
// Fiyat sabitleri `src/lib/mat-pricing.ts` ile birebir aynadır; AC-A8
// eşitlik birim testi (`orderPricing.test.ts`) iki taraf arasındaki sapmayı
// kırmızıya çevirir. Özel tasarım fiyatı server'da configuration'dan yeniden
// hesaplanır; kalite/logo/çanta katkıları burada KAYBOLMAZ (D1).
// =============================================================

/** `src/lib/mat-pricing.ts` MAT_PRICING aynası. */
export const SERVER_MAT_PRICING = {
  basePrice: 3500,
  heelPadPrice: 500,
  trunkMatPrice: 1750,
  yerliBasePrice: 2350,
  yerliTrunkMatPrice: 1350,
  logoPrice: 150,
} as const;

/** `src/lib/mat-pricing.ts` BAG_PRICES aynası. */
export const SERVER_BAG_PRICES: Record<string, number> = {
  "40cm": 1850,
  "50cm": 2000,
  "70cm": 2250,
  "90cm": 2500,
};

/** İstemci `cart-store` ile aynı üst sınır (AC-A9). */
export const MAX_ORDER_QTY = 9;

const CUSTOM_SLUG_PREFIX = "ozel-tasarim-";

export type OrderItemConfiguration = {
  vehicle?: string;
  baseColor?: string;
  edgeColor?: string;
  heelPad?: boolean;
  trunkMat?: boolean;
  quality?: string;
  logoCount?: number;
  bagSize?: string;
};

export function isCustomMatSlug(slug: string): boolean {
  return slug.startsWith(CUSTOM_SLUG_PREFIX);
}

/** Adet normalizasyonu: geçersiz/aşan değerler 1..MAX_ORDER_QTY aralığına çekilir. */
export function clampQuantity(quantity: number): number {
  if (!Number.isFinite(quantity)) return 1;
  return Math.min(MAX_ORDER_QTY, Math.max(1, Math.floor(quantity)));
}

/**
 * Özel tasarım paspas birim fiyatı — `calculateMatPrice` (mat-pricing.ts)
 * varsayılan davranışının server aynası. Doğrulanmamış indirim uygulanmaz.
 */
export function serverCalculateMatPrice(
  configuration: OrderItemConfiguration | undefined
): number {
  const quality = configuration?.quality === "yerli" ? "yerli" : "ithal";
  const heelPad = configuration?.heelPad === true;
  const trunkMat = configuration?.trunkMat === true;
  const logoCount = Math.max(0, Math.floor(configuration?.logoCount ?? 0));
  const bagSize = configuration?.bagSize ?? "none";

  const base =
    quality === "yerli"
      ? SERVER_MAT_PRICING.yerliBasePrice
      : SERVER_MAT_PRICING.basePrice;
  const trunk =
    quality === "yerli"
      ? SERVER_MAT_PRICING.yerliTrunkMatPrice
      : SERVER_MAT_PRICING.trunkMatPrice;
  const bagPrice =
    bagSize && bagSize !== "none" ? SERVER_BAG_PRICES[bagSize] ?? 0 : 0;

  return (
    base +
    (heelPad ? SERVER_MAT_PRICING.heelPadPrice : 0) +
    (trunkMat ? trunk : 0) +
    logoCount * SERVER_MAT_PRICING.logoPrice +
    bagPrice
  );
}

/** Kargo ücreti: ara toplam eşiği aşarsa ücretsiz, aksi halde sabit ücret. */
export function getServerShippingFee(
  subtotal: number,
  shipping: { freeShippingThreshold: number; shippingFee: number }
): number {
  return subtotal >= shipping.freeShippingThreshold ? 0 : shipping.shippingFee;
}

export type PreparedOrderItem = {
  slug: string;
  name: string;
  quantity: number;
  color?: string;
  image?: string;
  configuration?: OrderItemConfiguration;
  /**
   * Katalog ürünü için sabit birim fiyat (product.price). Özel tasarımda
   * yok sayılır; fiyat configuration'dan server'da yeniden hesaplanır (D1).
   */
  catalogPrice?: number;
};

export type OrderDocumentItem = {
  slug: string;
  name: string;
  price: number;
  quantity: number;
  color?: string;
  image?: string;
  configuration?: OrderItemConfiguration;
};

export type BuildOrderInput = {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  city?: string;
  address?: string;
  items: PreparedOrderItem[];
  paymentMethod?: "whatsapp" | "kapida";
  notes?: string;
  shipping: { freeShippingThreshold: number; shippingFee: number };
  now: number;
};

export type OrderDocument = {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  city?: string;
  address?: string;
  items: OrderDocumentItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod?: "whatsapp" | "kapida";
  status: "whatsapp_pending";
  notes?: string;
  createdAt: number;
  updatedAt: number;
};

/** Tek kalemi çözer: adet normalize edilir, özel tasarım fiyatı yeniden hesaplanır. */
export function buildOrderItem(item: PreparedOrderItem): OrderDocumentItem {
  const quantity = clampQuantity(item.quantity);
  const price = isCustomMatSlug(item.slug)
    ? serverCalculateMatPrice(item.configuration)
    : item.catalogPrice ?? 0;
  return {
    slug: item.slug,
    name: item.name,
    price,
    quantity,
    color: item.color,
    image: item.image,
    configuration: item.configuration,
  };
}

/**
 * `ctx.db.insert("orders", ...)`'e verilen birebir belge. Mutation bu çıktıyı
 * değiştirmeden insert eder; alanlar (özellikle items[].configuration ve
 * fiyat/kargo/toplam) bu fonksiyonun sözleşmesidir.
 */
export function buildOrderDocument(input: BuildOrderInput): OrderDocument {
  const items = input.items.map(buildOrderItem);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingFee = getServerShippingFee(subtotal, input.shipping);
  const total = subtotal + shippingFee;

  return {
    customerName: input.customerName,
    customerPhone: input.customerPhone,
    customerEmail: input.customerEmail,
    city: input.city,
    address: input.address,
    items,
    subtotal,
    shippingFee,
    total,
    paymentMethod: input.paymentMethod,
    status: "whatsapp_pending",
    notes: input.notes,
    createdAt: input.now,
    updatedAt: input.now,
  };
}
