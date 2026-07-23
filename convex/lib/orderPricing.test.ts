// =============================================================
// OTO POLİK — Sunucu sipariş oluşturucu birim testleri
// =============================================================
// AC-A5/A6 (offline persistence-proxy), AC-A8 (server-ayna eşitliği),
// AC-A9 (q=10 → 9 normalize) ve AC-D5 (kargo S1–S3 + drift) kapsanır.
// Canlı Convex olmadan, mutation'ın insert'e verdiği birebir belgeyi
// üreten saf builder doğrulanır.
// =============================================================

import { describe, it, expect } from "vitest";
import {
  buildOrderDocument,
  buildOrderItem,
  serverCalculateMatPrice,
  getServerShippingFee,
  clampQuantity,
  MAX_ORDER_QTY,
  SERVER_MAT_PRICING,
  SERVER_BAG_PRICES,
  type OrderItemConfiguration,
  type PreparedOrderItem,
} from "./orderPricing";
import { calculateMatPrice, MAT_PRICING, BAG_PRICES } from "@/lib/mat-pricing";
import { siteConfig } from "@/lib/site-config";
import { getShippingCost } from "@/lib/shipping";
import { siteSettingsDefaults } from "../defaults";

const CANONICAL_SHIPPING = { freeShippingThreshold: 3500, shippingFee: 99 };

type MatrixRow = {
  id: string;
  config: OrderItemConfiguration;
  quantity: number;
  expectedUnit: number;
};

// M-matris (özel tasarım paspaslar). Beklenen birim fiyat tek kaynaktan
// (`calculateMatPrice`) türetilir; builder çıktısı buna eşit olmalıdır.
const MATRIX: MatrixRow[] = [
  {
    id: "M1",
    config: { vehicle: "BMW 3 · 2020 · F30", baseColor: "Gece Siyahı", edgeColor: "Kırmızı", quality: "ithal", logoCount: 0, bagSize: "none" },
    quantity: 1,
    expectedUnit: MAT_PRICING.basePrice,
  },
  {
    id: "M2",
    config: { vehicle: "BMW 3 · 2020 · F30", baseColor: "Gece Siyahı", edgeColor: "Gri", quality: "yerli", logoCount: 0, bagSize: "none" },
    quantity: 1,
    expectedUnit: MAT_PRICING.yerliBasePrice,
  },
  {
    id: "M3",
    config: { vehicle: "Audi A4 · 2019 · B9", baseColor: "Bej", edgeColor: "Kahve", quality: "yerli", heelPad: true, trunkMat: true, logoCount: 2, bagSize: "90cm" },
    quantity: 2,
    expectedUnit:
      MAT_PRICING.yerliBasePrice +
      MAT_PRICING.heelPadPrice +
      MAT_PRICING.yerliTrunkMatPrice +
      2 * MAT_PRICING.logoPrice +
      BAG_PRICES["90cm"],
  },
  {
    id: "M4",
    config: { vehicle: "VW Golf · 2021 · MK8", baseColor: "Gece Siyahı", edgeColor: "Mavi", quality: "ithal", trunkMat: true, logoCount: 0, bagSize: "40cm" },
    quantity: 10, // taşma → 9
    expectedUnit:
      MAT_PRICING.basePrice + MAT_PRICING.trunkMatPrice + BAG_PRICES["40cm"],
  },
];

function customItem(row: MatrixRow): PreparedOrderItem {
  return {
    slug: `ozel-tasarim-${row.id.toLowerCase()}`,
    name: `Özel Tasarım EVA Paspas — ${row.id}`,
    quantity: row.quantity,
    color: "özet",
    configuration: row.config,
  };
}

describe("serverCalculateMatPrice — src/lib/mat-pricing.ts aynası (AC-A8)", () => {
  it("sabitler mat-pricing ile birebir eşittir", () => {
    expect(SERVER_MAT_PRICING.basePrice).toBe(MAT_PRICING.basePrice);
    expect(SERVER_MAT_PRICING.heelPadPrice).toBe(MAT_PRICING.heelPadPrice);
    expect(SERVER_MAT_PRICING.trunkMatPrice).toBe(MAT_PRICING.trunkMatPrice);
    expect(SERVER_MAT_PRICING.yerliBasePrice).toBe(MAT_PRICING.yerliBasePrice);
    expect(SERVER_MAT_PRICING.yerliTrunkMatPrice).toBe(MAT_PRICING.yerliTrunkMatPrice);
    expect(SERVER_MAT_PRICING.logoPrice).toBe(MAT_PRICING.logoPrice);
    for (const size of Object.keys(BAG_PRICES) as (keyof typeof BAG_PRICES)[]) {
      expect(SERVER_BAG_PRICES[size]).toBe(BAG_PRICES[size]);
    }
  });

  it("her M konfigi için client tek-kaynağı ile aynı birim fiyatı üretir", () => {
    for (const row of MATRIX) {
      const client = calculateMatPrice({
        heelPad: row.config.heelPad,
        trunkMat: row.config.trunkMat,
        quality: row.config.quality === "yerli" ? "yerli" : "ithal",
        logoCount: row.config.logoCount,
        bagSize: (row.config.bagSize ?? "none") as never,
      });
      const server = serverCalculateMatPrice(row.config);
      expect(server).toBe(client);
      expect(server).toBe(row.expectedUnit);
    }
  });
});

describe("adet normalizasyonu (AC-A9)", () => {
  it("clampQuantity taşmayı MAX_ORDER_QTY'ye çeker", () => {
    expect(MAX_ORDER_QTY).toBe(9);
    expect(clampQuantity(10)).toBe(9);
    expect(clampQuantity(100)).toBe(9);
    expect(clampQuantity(0)).toBe(1);
    expect(clampQuantity(-3)).toBe(1);
    expect(clampQuantity(2)).toBe(2);
    expect(clampQuantity(2.9)).toBe(2);
  });

  it("buildOrderItem q=10 → 9 normalize eder", () => {
    const item = buildOrderItem(customItem(MATRIX[3])); // M4, quantity 10
    expect(item.quantity).toBe(9);
  });
});

describe("buildOrderDocument — offline persistence proxy (AC-A5/A6)", () => {
  it("M1–M4 için configuration sadakati + fiyat/kargo/toplam eşitliği", () => {
    for (const row of MATRIX) {
      const doc = buildOrderDocument({
        customerName: "Test Müşteri",
        customerPhone: "05551234567",
        items: [customItem(row)],
        paymentMethod: "whatsapp",
        shipping: CANONICAL_SHIPPING,
        now: 1_700_000_000_000,
      });

      const persisted = doc.items[0];
      const qty = clampQuantity(row.quantity);

      // Configuration alanları (kalite/logo/çanta dâhil) server'da düşmez.
      expect(persisted.configuration).toEqual(row.config);
      expect(persisted.configuration?.quality).toBe(row.config.quality);
      expect(persisted.configuration?.logoCount).toBe(row.config.logoCount);
      expect(persisted.configuration?.bagSize).toBe(row.config.bagSize);
      expect(persisted.configuration?.vehicle).toBe(row.config.vehicle);
      expect(persisted.configuration?.baseColor).toBe(row.config.baseColor);
      expect(persisted.configuration?.edgeColor).toBe(row.config.edgeColor);

      // Fiyat/adet/satır katkısı.
      expect(persisted.price).toBe(row.expectedUnit);
      expect(persisted.quantity).toBe(qty);

      const subtotal = row.expectedUnit * qty;
      const shippingFee = subtotal >= 3500 ? 0 : 99;
      expect(doc.subtotal).toBe(subtotal);
      expect(doc.shippingFee).toBe(shippingFee);
      expect(doc.total).toBe(subtotal + shippingFee);
      expect(doc.status).toBe("whatsapp_pending");
    }
  });

  it("M5 — iki satırlı sepet ara toplamı doğru toplanır", () => {
    const m1 = customItem(MATRIX[0]); // İthal sade, qty1
    const m3 = customItem(MATRIX[2]); // zengin config, qty2
    const doc = buildOrderDocument({
      customerName: "Test Müşteri",
      customerPhone: "05551234567",
      items: [m1, m3],
      paymentMethod: "whatsapp",
      shipping: CANONICAL_SHIPPING,
      now: 1_700_000_000_000,
    });

    const expectedSubtotal =
      MATRIX[0].expectedUnit * 1 + MATRIX[2].expectedUnit * 2;
    expect(doc.items).toHaveLength(2);
    expect(doc.subtotal).toBe(expectedSubtotal);
    expect(doc.shippingFee).toBe(0); // eşiğin üstü
    expect(doc.total).toBe(expectedSubtotal);
  });

  it("katalog ürünü sabit fiyat taşır; configuration'dan yeniden hesaplanmaz", () => {
    const doc = buildOrderDocument({
      customerName: "Test",
      customerPhone: "05551234567",
      items: [
        { slug: "eva-oto-paspas-seti", name: "EVA Set", quantity: 1, catalogPrice: 1234 },
      ],
      shipping: CANONICAL_SHIPPING,
      now: 1,
    });
    expect(doc.items[0].price).toBe(1234);
  });
});

describe("kargo S-matris + kaynak drift (AC-D5)", () => {
  it("S1 canonical {3500,99}: eşik altı 99, tam eşik 0, üstü 0", () => {
    expect(getServerShippingFee(2350, CANONICAL_SHIPPING)).toBe(99); // M2
    expect(getServerShippingFee(3500, CANONICAL_SHIPPING)).toBe(0); // M1 tam eşik
    expect(getServerShippingFee(7000, CANONICAL_SHIPPING)).toBe(0); // M3 üstü
  });

  it("S3 karma arıza: client site-config fallback ile server builder kargosu AYNI", () => {
    // Client tarafı: Convex-yok → getShippingCost site-config fallback kullanır.
    // Server tarafı: builder convex/defaults girdisiyle çalışır.
    const serverShipping = {
      freeShippingThreshold: siteSettingsDefaults().freeShippingThreshold,
      shippingFee: siteSettingsDefaults().shippingFee,
    };
    for (const subtotal of [0, 2350, 3499, 3500, 7000]) {
      const clientFee = getShippingCost(subtotal); // site-config fallback
      const serverFee = getServerShippingFee(subtotal, serverShipping);
      expect(clientFee).toBe(serverFee);
    }
  });

  it("drift: site-config fallback == convex/defaults == kanonik değer", () => {
    const defaults = siteSettingsDefaults();
    expect(siteConfig.freeShippingThreshold).toBe(defaults.freeShippingThreshold);
    expect(siteConfig.shippingFee).toBe(defaults.shippingFee);
    expect(defaults.freeShippingThreshold).toBe(CANONICAL_SHIPPING.freeShippingThreshold);
    expect(defaults.shippingFee).toBe(CANONICAL_SHIPPING.shippingFee);
  });
});
