// AC-A9 (client tarafı): sepet deposu adet taşmasını 9'a normalize eder.
import { describe, it, expect, beforeEach } from "vitest";
import * as cartStore from "@/lib/cart-store";
import type { CartItem } from "@/lib/types";

const base: CartItem = {
  slug: "ozel-tasarim-test",
  name: "Test Paspas",
  image: "",
  price: 3500,
  color: "özet",
  quantity: 1,
};

beforeEach(() => {
  window.localStorage.clear();
  cartStore.clearCart();
});

describe("cart-store adet normalizasyonu (AC-A9)", () => {
  it("addItem q=10 → 9", () => {
    cartStore.addItem({ ...base, quantity: 10 });
    expect(cartStore.getSnapshot()[0].quantity).toBe(9);
  });

  it("updateQuantity q=10 → 9", () => {
    cartStore.addItem({ ...base, quantity: 1 });
    cartStore.updateQuantity(base.slug, base.color, 10);
    expect(cartStore.getSnapshot()[0].quantity).toBe(9);
  });

  it("tekrarlı ekleme toplamı 9'da sınırlar", () => {
    cartStore.addItem({ ...base, quantity: 5 });
    cartStore.addItem({ ...base, quantity: 8 });
    expect(cartStore.getSnapshot()[0].quantity).toBe(9);
  });
});
